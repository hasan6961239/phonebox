package net.oxog.phonebox.deskpanel

import org.json.JSONObject
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.TimeUnit

/**
 * Plan v2 "Prompts over other apps" (Feature switches): while the panel is behind another app, the panel's own polling
 * stops (onAppPause), so this asks the computer for its open permission prompts every few seconds and brings the panel
 * back to the front when a new one appears. Only the prompt ids are read; the prompt itself is shown by the panel as
 * usual once it is in front. Android 7 to 9 let an app bring its own activity forward from the background; from
 * Android 10 that needs "Display over other apps", which the panel asks for when the switch is turned on.
 */
internal class ApprovalWatch(
    private val fetchIds: () -> Set<String>?,
    private val bringToFront: () -> Unit,
    private val periodMs: Long = 3000,
) {
    private var executor: ScheduledExecutorService? = null
    private var task: ScheduledFuture<*>? = null
    @Volatile private var known: Set<String>? = null

    /** Starts watching (the panel went behind another app). The prompts already open then do not count as new. */
    @Synchronized fun start() {
        if (task != null) return
        known = null
        val ex = executor ?: Executors.newSingleThreadScheduledExecutor { r -> Thread(r, "approval-watch").apply { isDaemon = true } }
        executor = ex
        task = ex.scheduleWithFixedDelay({ poll() }, 0, periodMs, TimeUnit.MILLISECONDS)
    }

    /** Stops watching (the panel is in front again, or the switch is off). */
    @Synchronized fun stop() {
        task?.cancel(false)
        task = null
        known = null
    }

    @Synchronized fun shutdown() {
        stop()
        executor?.shutdownNow()
        executor = null
    }

    internal fun poll() {
        val ids = try { fetchIds() } catch (_: Exception) { null } ?: return
        val before = known
        known = ids
        if (before != null && (ids - before).isNotEmpty()) bringToFront()
    }

    companion object {
        /** The ids in the agent's /api/approvals answer ({"items":[{"id":...}]}); null when it is not that shape. */
        fun idsOf(json: String): Set<String>? = try {
            val items = JSONObject(json).optJSONArray("items") ?: return null
            (0 until items.length()).mapNotNull { items.optJSONObject(it)?.optString("id")?.takeIf { s -> s.isNotEmpty() } }.toSet()
        } catch (_: Exception) { null }
    }
}
