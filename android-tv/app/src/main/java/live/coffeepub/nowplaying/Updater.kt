package live.coffeepub.nowplaying

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Log
import android.widget.Toast
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Self-update. CI publishes version.json next to NowPlayingTV.apk on the "android-tv" GitHub Release:
 *   {"versionCode": 57, "versionName": "1.0.57", "apk": "https://.../NowPlayingTV.apk", "commit": "abc1234"}
 * The app checks it now and then, downloads a newer APK in the background, then offers it on screen. Android always
 * asks before it installs an app, so the person presses OK on our banner and Install on Android's own prompt.
 * Same signing key every build, so the update keeps the app's settings.
 */
class Updater(private val ctx: Context, private val log: (String) -> Unit = { Log.i("MantelUpdate", it) }) {
    companion object {
        const val KEY_UPDATING = "updatingAt"
        private const val FILE = "update.apk"
    }

    /** An update that is downloaded and ready to install, or null. */
    @Volatile var ready: Ready? = null
        private set
    data class Ready(val versionCode: Int, val versionName: String, val file: File)

    private val apkFile get() = File(ctx.cacheDir, FILE)
    private fun currentCode(): Int = BuildConfig.VERSION_CODE

    /** Blocking: call off the main thread. Returns the update if one is ready (newly or from before). */
    fun check(): Ready? {
        ready?.let { if (it.file.exists()) return it }
        val infoUrl = BuildConfig.UPDATE_URL
        if (infoUrl.isBlank()) return null
        return try {
            val info = JSONObject(get(infoUrl).toString(Charsets.UTF_8))
            val code = info.optInt("versionCode", 0)
            val apk = info.optString("apk", "")
            if (code <= currentCode() || !apk.startsWith("https://")) {
                apkFile.delete(); null
            } else {
                // Reuse an earlier download if it's this version already.
                val have = archiveCode(apkFile)
                if (have != code) download(apk, apkFile)
                val got = archiveCode(apkFile)
                if (got > currentCode()) {
                    Ready(got, info.optString("versionName", "1.0.$got"), apkFile).also { ready = it; log("update ready: $got") }
                } else { apkFile.delete(); log("downloaded APK isn't newer ($got)"); null }
            }
        } catch (e: Exception) { log("update check failed: $e"); null }
    }

    /** The APK's versionCode if it's a build of this app, else -1. */
    private fun archiveCode(f: File): Int {
        if (!f.exists() || f.length() < 1024) return -1
        @Suppress("DEPRECATION")
        val pi = ctx.packageManager.getPackageArchiveInfo(f.path, 0) ?: return -1
        if (pi.packageName != ctx.packageName) return -1
        @Suppress("DEPRECATION")
        return if (Build.VERSION.SDK_INT >= 28) pi.longVersionCode.toInt() else pi.versionCode
    }

    private fun open(url: String): HttpURLConnection {
        var u = url
        // GitHub sends release downloads on to its download host; follow by hand to be safe.
        repeat(6) {
            val c = URL(u).openConnection() as HttpURLConnection
            c.instanceFollowRedirects = false
            c.connectTimeout = 15000; c.readTimeout = 30000
            c.setRequestProperty("User-Agent", "MantelTV/${BuildConfig.VERSION_NAME}")
            val code = c.responseCode
            if (code in 300..399) {
                val loc = c.getHeaderField("Location") ?: throw Exception("redirect without Location")
                c.disconnect()
                u = URL(URL(u), loc).toString()
                if (!u.startsWith("https://")) throw Exception("refusing non-https redirect")
            } else if (code != 200) { c.disconnect(); throw Exception("HTTP $code for $u") }
            else return c
        }
        throw Exception("too many redirects")
    }

    private fun get(url: String): ByteArray {
        val c = open(url)
        try { return c.inputStream.use { it.readBytes() } } finally { c.disconnect() }
    }

    private fun download(url: String, to: File) {
        val tmp = File(to.path + ".part")
        val c = open(url)
        try {
            c.inputStream.use { inp -> tmp.outputStream().use { inp.copyTo(it) } }
        } finally { c.disconnect() }
        if (!tmp.renameTo(to)) { tmp.copyTo(to, overwrite = true); tmp.delete() }
    }

    /** True if Android lets this app install updates. If not, opens the setting (once) and says why. */
    fun allowedToInstall(): Boolean {
        if (Build.VERSION.SDK_INT < 26) return true
        if (ctx.packageManager.canRequestPackageInstalls()) return true
        Toast.makeText(ctx, "Allow Mantel to install apps (one time), then press Back to return and OK again.", Toast.LENGTH_LONG).show()
        try {
            ctx.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${ctx.packageName}"))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (e: Exception) {
            // Some TV boxes have no per-app screen; Android's own installer prompt then explains what to turn on.
            log("no unknown-sources screen: $e"); return true
        }
        return false
    }

    /** Hands the APK to Android's installer; Android shows its own Install prompt. */
    fun install(r: Ready) {
        try {
            val pi = ctx.packageManager.packageInstaller
            val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
            params.setAppPackageName(ctx.packageName)
            val id = pi.createSession(params)
            pi.openSession(id).use { s ->
                s.openWrite("app.apk", 0, r.file.length()).use { out ->
                    r.file.inputStream().use { it.copyTo(out) }
                    s.fsync(out)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                val pending = PendingIntent.getBroadcast(ctx, id, Intent(ctx, InstallReceiver::class.java), flags)
                ctx.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE).edit()
                    .putLong(KEY_UPDATING, System.currentTimeMillis()).apply()
                s.commit(pending.intentSender)
            }
        } catch (e: Exception) {
            log("install failed: $e")
            Toast.makeText(ctx, "Couldn't start the update: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }
}

/** Android's installer reports back here: show its prompt, or say what went wrong. */
class InstallReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (val st = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val confirm = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
                try { context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                catch (e: Exception) { Log.w("MantelUpdate", "can't show installer: $e") }
            }
            PackageInstaller.STATUS_SUCCESS -> { }
            else -> {
                context.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE).edit().remove(Updater.KEY_UPDATING).apply()
                if (st != PackageInstaller.STATUS_FAILURE_ABORTED) {
                    val msg = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: "error $st"
                    Toast.makeText(context, "Update didn't install: $msg", Toast.LENGTH_LONG).show()
                }
            }
        }
    }
}

/** After an update we started, open the display again (Android closes the app to replace it). */
class UpdatedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val p = context.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE)
        val at = p.getLong(Updater.KEY_UPDATING, 0)
        p.edit().remove(Updater.KEY_UPDATING).apply()
        if (System.currentTimeMillis() - at > 15 * 60_000) return   // installed some other way: leave it be
        try { context.startActivity(Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
        catch (_: Exception) { }
    }
}
