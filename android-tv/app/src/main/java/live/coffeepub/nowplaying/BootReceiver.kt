package live.coffeepub.nowplaying

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Optional: start the display when the TV box boots (only if the user turned "Start on boot" on). */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val prefs = context.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(MainActivity.KEY_BOOT, false)) return
        // Newer Android versions may block this unless the app has "display over other apps".
        try {
            context.startActivity(Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) {}
    }
}
