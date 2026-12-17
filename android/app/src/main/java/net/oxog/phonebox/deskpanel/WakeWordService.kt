package net.oxog.phonebox.deskpanel

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Build
import android.os.IBinder
import android.util.Log
import com.k2fsa.sherpa.onnx.FeatureConfig
import com.k2fsa.sherpa.onnx.KeywordSpotter
import com.k2fsa.sherpa.onnx.KeywordSpotterConfig
import com.k2fsa.sherpa.onnx.OnlineModelConfig
import com.k2fsa.sherpa.onnx.OnlineTransducerModelConfig

/**
 * Plan v2 wake word (Feature switches › "Ya Claude" wake word, off by default): listens on the phone itself, offline, for
 * "Ya Claude" or "Hey Claude" with the sherpa-onnx keyword spotter (an English model, the two phrases spelled in its
 * word pieces: assets/kws/keywords.txt). Nothing it hears leaves the phone: when a phrase is heard it lets go of the
 * microphone and brings the panel forward with [ACTION_WAKE], whose Assistant widget then listens through the phone's own
 * speech recognizer. It listens again [PAUSE_AFTER_WAKE_MS] later, and holds off while a call has the microphone.
 * A foreground service with its own notification, so Android keeps it running by the bed.
 */
class WakeWordService : Service() {
    @Volatile private var running = false
    private var worker: Thread? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) { stopSelf(); return START_NOT_STICKY }
        sensitivity = intent?.getFloatExtra(EXTRA_SENSITIVITY, sensitivity) ?: sensitivity
        startForegroundCompat()
        if (worker == null) {
            running = true
            worker = Thread({ listen() }, "wake-word").apply { isDaemon = true; start() }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        running = false
        worker?.interrupt()
        worker = null
        super.onDestroy()
    }

    private fun startForegroundCompat() {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            nm.createNotificationChannel(NotificationChannel(CHANNEL, getString(R.string.wake_channel), NotificationManager.IMPORTANCE_MIN))
        }
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 23) PendingIntent.FLAG_IMMUTABLE else 0))
        @Suppress("DEPRECATION")
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(this, CHANNEL) else Notification.Builder(this)
        val n = builder.setSmallIcon(R.drawable.ic_tile)
            .setContentTitle(getString(R.string.wake_listening))
            .setContentIntent(open)
            .setOngoing(true)
            .build()
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIFICATION_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE)
        else startForeground(NOTIFICATION_ID, n)
    }

    private fun spotter(): KeywordSpotter {
        val dir = "kws"
        val model = OnlineModelConfig(
            transducer = OnlineTransducerModelConfig(
                encoder = "$dir/$ENCODER", decoder = "$dir/$DECODER", joiner = "$dir/$JOINER",
            ),
            tokens = "$dir/tokens.txt",
            modelType = "zipformer2",
            numThreads = 1,
            provider = "cpu",
        )
        val config = KeywordSpotterConfig(
            featConfig = FeatureConfig(sampleRate = SAMPLE_RATE, featureDim = 80),
            modelConfig = model,
            keywordsFile = "$dir/keywords.txt",
            keywordsThreshold = thresholdFor(sensitivity),
            keywordsScore = 1.5f,
        )
        return KeywordSpotter(assets, config)
    }

    // the permission is checked on the first line (checkSelfPermissionCompat), and a SecurityException is caught below
    @SuppressLint("MissingPermission")
    private fun listen() {
        if (checkSelfPermissionCompat() != PackageManager.PERMISSION_GRANTED) { Log.w(TAG, "no microphone permission"); stopSelf(); return }
        val kws = try { spotter() } catch (e: Throwable) { Log.w(TAG, "keyword spotter: ${e.message}"); stopSelf(); return }
        val audio = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val chunk = SAMPLE_RATE / 10 // 100 ms
        val pcm = ShortArray(chunk)
        val samples = FloatArray(chunk)
        while (running) {
            // a call or a voice chat has the microphone: wait, then try again
            if (audio.mode != AudioManager.MODE_NORMAL) { sleepQuietly(2000); continue }
            // the panel's speech recognizer has the microphone (or is about to, just after a wake): wait for it
            if (holding()) { waitForMic(); continue }
            val min = AudioRecord.getMinBufferSize(SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
            val rec = try {
                AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT, maxOf(min, chunk * 4))
            } catch (e: SecurityException) { null } catch (e: Exception) { null }
            if (rec == null || rec.state != AudioRecord.STATE_INITIALIZED) { rec?.release(); sleepQuietly(3000); continue }
            val stream = kws.createStream()
            var heard = false
            try {
                rec.startRecording()
                while (running && !heard && audio.mode == AudioManager.MODE_NORMAL && !holding()) {
                    val n = rec.read(pcm, 0, chunk)
                    if (n <= 0) { sleepQuietly(50); continue }
                    for (i in 0 until n) samples[i] = pcm[i] / 32768f
                    stream.acceptWaveform(if (n == chunk) samples else samples.copyOf(n), SAMPLE_RATE)
                    while (kws.isReady(stream)) {
                        kws.decode(stream)
                        if (kws.getResult(stream).keyword.isNotEmpty()) { kws.reset(stream); heard = true; break }
                    }
                }
            } catch (e: Exception) {
                Log.w(TAG, "listening: ${e.message}")
            } finally {
                try { rec.stop() } catch (_: Exception) {}
                rec.release()
                stream.release()
            }
            if (heard) {
                // the panel's speech recognizer takes the microphone now. Listen again as soon as it is done
                // (micFree), not after a fixed pause: "Ya Claude" said again while Claude thinks went unheard.
                // The pause stays as the limit for a wake that opened no recognizer (no Assistant on the panel).
                holdUntil = System.currentTimeMillis() + PAUSE_AFTER_WAKE_MS
                wake()
            }
        }
        kws.release()
    }

    private fun wake() {
        try {
            startActivity(Intent(this, MainActivity::class.java).setAction(ACTION_WAKE)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP))
        } catch (e: Exception) { Log.w(TAG, "wake: ${e.message}") }
    }

    private fun checkSelfPermissionCompat(): Int =
        if (Build.VERSION.SDK_INT >= 23) checkSelfPermission(Manifest.permission.RECORD_AUDIO) else PackageManager.PERMISSION_GRANTED

    private fun sleepQuietly(ms: Long) { try { Thread.sleep(ms) } catch (_: InterruptedException) {} }

    /** A short wait before looking again: [micFree] is noticed within a tenth of a second. */
    private fun waitForMic() = sleepQuietly(100)

    companion object {
        private const val TAG = "WakeWord"
        private const val CHANNEL = "wake"
        private const val NOTIFICATION_ID = 7301
        private const val SAMPLE_RATE = 16000
        const val PAUSE_AFTER_WAKE_MS = 12_000L
        const val ACTION_WAKE = "net.oxog.phonebox.WAKE"
        const val ACTION_STOP = "net.oxog.phonebox.WAKE_STOP"
        const val EXTRA_SENSITIVITY = "sensitivity"
        // the int8 files of sherpa-onnx-kws-zipformer-gigaspeech-3.3M-2024-01-01, fetched at build time (app/build.gradle.kts)
        const val ENCODER = "encoder-epoch-12-avg-2-chunk-16-left-64.int8.onnx"
        const val DECODER = "decoder-epoch-12-avg-2-chunk-16-left-64.int8.onnx"
        const val JOINER = "joiner-epoch-12-avg-2-chunk-16-left-64.int8.onnx"
        @Volatile var sensitivity = 0.5f

        @Volatile private var dictatingSince = 0L // when the panel's speech recognizer took the microphone, 0 = it has not
        @Volatile private var holdUntil = 0L      // just after a wake: wait this long for the recognizer to start
        private const val DICTATION_MAX_MS = 70_000L // Dictation stops itself after 60 s; never wait for good

        /** The panel's speech recognizer (Dictation) is taking the microphone: stop listening for the wake word. */
        fun micBusy() { dictatingSince = System.currentTimeMillis() }

        /** The recognizer gave the microphone back: listen for the wake word again at once. */
        fun micFree() { dictatingSince = 0L; holdUntil = 0L }

        private fun holding(): Boolean {
            val now = System.currentTimeMillis()
            val since = dictatingSince
            return (since > 0 && now - since < DICTATION_MAX_MS) || now < holdUntil
        }

        /** 0 (needs a clear phrase close by) to 1 (hears from afar, wakes by mistake more often) → the spotter's threshold. */
        fun thresholdFor(sensitivity: Float): Float = (0.45f - 0.35f * sensitivity.coerceIn(0f, 1f))

        fun start(context: Context, sensitivity: Float) {
            val i = Intent(context, WakeWordService::class.java).putExtra(EXTRA_SENSITIVITY, sensitivity)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(i) else context.startService(i)
        }

        fun stop(context: Context) { context.stopService(Intent(context, WakeWordService::class.java)) }
    }
}
