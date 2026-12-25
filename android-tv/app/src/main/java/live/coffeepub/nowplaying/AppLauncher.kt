package live.coffeepub.nowplaying

import android.content.Context
import android.content.Intent
import android.content.pm.ResolveInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.util.Base64
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

/**
 * The apps on this TV that can be opened: what the display's Apps row (and Settings > My Displays) offers.
 * Android 11+ only lets an app see others it declares an interest in, hence <queries> in the manifest.
 */
class AppLauncher(private val ctx: Context) {
    private class Entry(val id: String, val name: String, val info: ResolveInfo)

    @Volatile private var entries: Map<String, Entry> = emptyMap()

    /** [{"id":package,"name":label}] by name, or "" until the first refresh is done. */
    @Volatile var json: String = ""
        private set

    /** Reads the list again. Slow enough (it loads every app's name) to stay off the UI thread. */
    @Synchronized fun refresh() {
        try {
            val pm = ctx.packageManager
            val found = LinkedHashMap<String, Entry>()
            // TV apps first, so an app that has both a TV and a phone entry is listed by its TV one.
            for (cat in listOf(Intent.CATEGORY_LEANBACK_LAUNCHER, Intent.CATEGORY_LAUNCHER)) {
                @Suppress("DEPRECATION")
                for (r in pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(cat), 0)) {
                    val id = r.activityInfo?.packageName ?: continue
                    if (id == ctx.packageName || found.containsKey(id)) continue
                    // The app's own name, not the activity's: some TV entries are called "Main" or similar.
                    val name = pm.getApplicationLabel(r.activityInfo.applicationInfo).toString().trim().ifBlank { id }
                    found[id] = Entry(id, name, r)
                }
            }
            val out = JSONArray()
            found.values.sortedBy { it.name.lowercase() }.forEach { out.put(JSONObject().put("id", it.id).put("name", it.name)) }
            entries = found
            json = out.toString()
        } catch (e: Exception) { Log.w("Mantel", "could not list apps: $e") }
    }

    /** What opens the app, as the TV's own home screen would; null if it isn't installed (any more). */
    fun intentFor(id: String): Intent? {
        if (!entries.containsKey(id)) return null
        val pm = ctx.packageManager
        return (pm.getLeanbackLaunchIntentForPackage(id) ?: pm.getLaunchIntentForPackage(id))?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }

    /** The app's icon as a data: address, or "". */
    fun icon(id: String): String = try {
        val d = entries[id]?.info?.activityInfo?.applicationInfo?.loadIcon(ctx.packageManager)
        if (d == null) "" else {
            val bm = Bitmap.createBitmap(ICON_PX, ICON_PX, Bitmap.Config.ARGB_8888)
            d.setBounds(0, 0, ICON_PX, ICON_PX); d.draw(Canvas(bm))
            val out = ByteArrayOutputStream(); bm.compress(Bitmap.CompressFormat.PNG, 100, out)
            "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
        }
    } catch (e: Exception) { "" }

    private companion object { const val ICON_PX = 128 }
}
