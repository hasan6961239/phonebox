package net.oxog.phonebox.deskpanel

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import org.json.JSONArray

/**
 * The call to prayer with the app closed (plan v2, Feature switches › Call to prayer with the app closed): the panel hands
 * over the next prayer times, and an alarm for each one shows a notification with the alarm sound at that minute, even
 * when PhoneBox is closed or the phone is asleep. The panel sends the times again every hour while it runs, so a new day
 * (or a change of city or method) replaces them; turning the switch off clears them.
 */
object PrayerAlarms {
    private const val PREFS = "prayerAlarms"
    private const val MAX = 6
    const val CHANNEL = "prayer"

    /** Replaces the scheduled prayers: a JSON array of {"at": epoch ms, "name": "Maghrib", "text": "…"}; empty clears. */
    fun schedule(context: Context, json: String) {
        val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        for (i in 0 until MAX) am.cancel(pending(context, i, null, null))
        val list = try { JSONArray(json) } catch (_: Exception) { JSONArray() }
        val now = System.currentTimeMillis()
        var n = 0
        for (i in 0 until list.length()) {
            if (n >= MAX) break
            val o = list.optJSONObject(i) ?: continue
            val at = o.optLong("at", 0)
            if (at <= now || at > now + 36 * 3_600_000L) continue
            val p = pending(context, n, o.optString("name").take(40), o.optString("text").take(120))
            when {
                Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms() -> am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p)
                Build.VERSION.SDK_INT >= 23 -> am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p)
                else -> am.setExact(AlarmManager.RTC_WAKEUP, at, p)
            }
            n++
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putInt("count", n).apply()
    }

    private fun pending(context: Context, slot: Int, name: String?, text: String?): PendingIntent {
        val intent = Intent(context, PrayerAlarmReceiver::class.java).setAction("net.oxog.phonebox.PRAYER_$slot")
        if (name != null) intent.putExtra("name", name)
        if (text != null) intent.putExtra("text", text)
        return PendingIntent.getBroadcast(context, 900 + slot, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 23) PendingIntent.FLAG_IMMUTABLE else 0))
    }

    fun notify(context: Context, title: String, text: String) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM) ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val ch = NotificationChannel(CHANNEL, context.getString(R.string.prayer_channel), NotificationManager.IMPORTANCE_HIGH)
            ch.setSound(sound, AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build())
            nm.createNotificationChannel(ch)
        }
        val open = PendingIntent.getActivity(context, 0, Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 23) PendingIntent.FLAG_IMMUTABLE else 0))
        @Suppress("DEPRECATION")
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL) else Notification.Builder(context).setSound(sound).setPriority(Notification.PRIORITY_HIGH)
        val n = builder.setSmallIcon(R.drawable.ic_tile)
            .setContentTitle(title)
            .setContentText(text)
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        try { nm.notify(4210, n) } catch (_: SecurityException) { }
    }
}

/** Shows the prayer notification when its alarm goes off. */
class PrayerAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val name = intent.getStringExtra("name") ?: return
        PrayerAlarms.notify(context, name, intent.getStringExtra("text") ?: name)
    }
}
