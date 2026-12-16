package net.oxog.phonebox.deskpanel

import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager

/**
 * Start after the phone turns on (plan v2, Feature switches › Start after the phone turns on): the phone on a stand comes
 * back to the panel by itself after a power cut or a restart. Disabled in the manifest; the panel switches it on and off
 * with the feature switch (setBootStart), so nobody else's phone starts PhoneBox at boot.
 */
class StandBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        try {
            context.startActivity(Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) { }
    }

    companion object {
        fun setEnabled(context: Context, on: Boolean) {
            val pm = context.packageManager
            val c = ComponentName(context, StandBootReceiver::class.java)
            val current = pm.getComponentEnabledSetting(c)
            if (on && current != PackageManager.COMPONENT_ENABLED_STATE_ENABLED)
                pm.setComponentEnabledSetting(c, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP)
            else if (!on && current == PackageManager.COMPONENT_ENABLED_STATE_ENABLED)
                pm.setComponentEnabledSetting(c, PackageManager.COMPONENT_ENABLED_STATE_DEFAULT, PackageManager.DONT_KILL_APP)
        }
    }
}
