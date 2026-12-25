package live.coffeepub.nowplaying

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.wifi.WifiManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.util.Log
import android.view.Gravity
import android.view.KeyEvent
import android.view.ViewGroup
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast

/**
 * Full-screen WebView that shows the Now Playing display.
 *  - First launch asks for the display address (or uses the one baked in at build time).
 *  - Press Back on the remote for a menu: Reload, Change address, Start on boot, Exit.
 *  - If the page can't load (network down), it retries every 15 seconds.
 *  - Speakers: watches Cast devices (Chromecast, Google TV, Nest speakers) and Sonos speakers on this network and
 *    reports what they play to the server, so YouTube Music and anything else cast shows up (SpeakerListener).
 *    On by default; the Back menu turns it off.
 *  - Apps: tells the display page which apps this TV has and opens one when the page asks (AppLauncher, window.MantelTV),
 *    for the Apps row in the display's menu.
 *  - Updates itself: checks for a newer app now and then (Updater), downloads it, then shows a banner; OK installs.
 */
class MainActivity : Activity() {
    companion object {
        const val PREFS = "nowplaying"
        const val KEY_URL = "url"
        const val KEY_BOOT = "boot"
        const val KEY_SPEAKERS = "speakers"
    }

    private lateinit var web: WebView
    private val handler = Handler(Looper.getMainLooper())
    private var failed = false
    private val retry = Runnable { if (failed) { failed = false; loadDisplay() } }
    private var listener: SpeakerListener? = null
    private var mcLock: WifiManager.MulticastLock? = null
    // The display page makes its own device token; the speaker reports use it, so the server knows which display
    // (and so which profile) they come from. Read it now and then, since a fresh page only makes it on its first poll.
    private val readToken = object : Runnable {
        override fun run() {
            val l = listener
            if (l != null && !failed) web.evaluateJavascript("(function(){try{return localStorage.getItem('np-device-token')||''}catch(e){return ''}})()") { v ->
                val t = v?.trim('"').orEmpty()
                if (Regex("^[A-Za-z0-9_-]{32,128}$").matches(t)) l.token = t
            }
            handler.postDelayed(this, if (l?.token.isNullOrEmpty()) 5000 else 60000)
        }
    }

    private val apps by lazy { AppLauncher(applicationContext) }
    // Only pages from the saved address may use window.MantelTV. Set on the UI thread, read on the page's own thread.
    @Volatile private var ownPage = false

    /** window.MantelTV in the display page. These run on a WebView thread, not the UI thread. */
    private inner class PageBridge {
        /** The apps on this TV as JSON, or "" while the list isn't ready. */
        @JavascriptInterface fun apps(): String = if (ownPage) apps.json else ""
        @JavascriptInterface fun icon(id: String?): String = if (ownPage && id != null) apps.icon(id) else ""
        /** Opens an app; false when it isn't on this TV. */
        @JavascriptInterface fun open(id: String?): Boolean {
            val i = (if (ownPage && id != null) apps.intentFor(id) else null) ?: return false
            runOnUiThread {
                try { startActivity(i) }
                catch (e: Exception) { Log.w("Mantel", "could not open $id: $e"); Toast.makeText(this@MainActivity, "That app didn't open.", Toast.LENGTH_LONG).show() }
            }
            return true
        }
    }

    private fun refreshApps() { Thread { apps.refresh() }.start() }

    private lateinit var banner: TextView
    private val updater by lazy { Updater(applicationContext) }
    private val hideBanner = Runnable { banner.visibility = View.GONE }
    private val checkUpdate = object : Runnable {
        override fun run() {
            Thread {
                val r = updater.check()
                if (r != null) runOnUiThread { showBanner(r) }
            }.start()
            handler.postDelayed(this, 6 * 3600_000L)
        }
    }

    private fun prefs() = getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    private fun savedUrl(): String = prefs().getString(KEY_URL, null)?.takeIf { it.isNotBlank() } ?: BuildConfig.DEFAULT_URL

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        web = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            isFocusable = true
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
                loadWithOverviewMode = true
                useWideViewPort = true
            }
            webChromeClient = WebChromeClient()
            addJavascriptInterface(PageBridge(), "MantelTV")
            webViewClient = object : WebViewClient() {
                override fun onPageStarted(v: WebView, url: String?, icon: Bitmap?) {
                    val h = host(url)
                    ownPage = h.isNotEmpty() && h == host(savedUrl())
                }
                override fun onReceivedError(v: WebView, r: WebResourceRequest, e: WebResourceError) {
                    if (r.isForMainFrame) {
                        failed = true
                        v.loadData(
                            "<body style='background:#000;color:#aaa;font:28px sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0'>" +
                                "Can't reach your music right now — trying again…</body>",
                            "text/html", "utf-8"
                        )
                        handler.removeCallbacks(retry); handler.postDelayed(retry, 15000)
                    }
                }
            }
        }
        banner = TextView(this).apply {
            setTextColor(Color.WHITE)
            textSize = 20f
            setPadding(40, 22, 40, 22)
            setBackgroundColor(Color.argb(225, 20, 20, 24))
            visibility = View.GONE
        }
        setContentView(FrameLayout(this).apply {
            addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
            addView(banner, FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL).apply { bottomMargin = 48 })
        })
        hideSystemUi()

        // Keep a baked-in address as the saved one, so a self-update to a plain build doesn't lose it.
        if (prefs().getString(KEY_URL, null).isNullOrBlank() && BuildConfig.DEFAULT_URL.isNotBlank())
            prefs().edit().putString(KEY_URL, BuildConfig.DEFAULT_URL).apply()
        if (savedUrl().isBlank()) askForUrl(firstRun = true) else loadDisplay()
        BuildInfo.version = BuildConfig.VERSION_NAME
        if (prefs().getBoolean(KEY_SPEAKERS, true)) startSpeakers()
        handler.postDelayed(checkUpdate, 20_000)
    }

    /** "Update ready" banner at the bottom; OK on the remote installs, Back hides it until the next check. */
    private fun showBanner(r: Updater.Ready) {
        banner.text = "Mantel update ready (version ${r.versionName}). Press OK to install, Back for later."
        banner.visibility = View.VISIBLE
        handler.removeCallbacks(hideBanner); handler.postDelayed(hideBanner, 60_000)
    }

    private fun startUpdate() {
        banner.visibility = View.GONE
        val r = updater.ready ?: return
        if (updater.allowedToInstall()) updater.install(r)
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (banner.visibility == View.VISIBLE) {
            when (event.keyCode) {
                KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_NUMPAD_ENTER, KeyEvent.KEYCODE_BUTTON_A -> {
                    if (event.action == KeyEvent.ACTION_UP) startUpdate()
                    return true
                }
                KeyEvent.KEYCODE_BACK -> {
                    if (event.action == KeyEvent.ACTION_UP) { handler.removeCallbacks(hideBanner); banner.visibility = View.GONE }
                    return true
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }

    private fun host(u: String?): String = try { android.net.Uri.parse(u ?: "").host.orEmpty().lowercase() } catch (_: Exception) { "" }
    private fun origin(u: String): String = Regex("^(https?://[^/?#]+)").find(u)?.groupValues?.get(1).orEmpty()

    private fun startSpeakers() {
        if (listener != null) return
        try {
            val wm = applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            mcLock = wm.createMulticastLock("mantel-speakers").apply { setReferenceCounted(false); acquire() }
        } catch (e: Exception) { Log.w("Mantel", "no multicast lock: $e") }
        listener = SpeakerListener(scaleArt = ::shrink, log = { Log.i("MantelSpeakers", it) }).also {
            it.serverBase = origin(savedUrl()); it.start()
        }
        handler.removeCallbacks(readToken); handler.postDelayed(readToken, 3000)
    }

    private fun stopSpeakers() {
        handler.removeCallbacks(readToken)
        listener?.stop(); listener = null
        try { mcLock?.release() } catch (_: Exception) { }
        mcLock = null
    }

    /** A cover picture, at most 640 px across, as JPEG (what the server keeps and the displays show). */
    private fun shrink(b: ByteArray): ByteArray? {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(b, 0, b.size, o)
        if (o.outWidth <= 0) return null
        var s = 1; while (o.outWidth / (s * 2) >= 640) s *= 2
        val bm = BitmapFactory.decodeByteArray(b, 0, b.size, BitmapFactory.Options().apply { inSampleSize = s }) ?: return null
        val w = minOf(640, bm.width); val h = (bm.height.toLong() * w / bm.width).toInt().coerceAtLeast(1)
        val sc = if (w != bm.width) Bitmap.createScaledBitmap(bm, w, h, true) else bm
        val out = java.io.ByteArrayOutputStream(); sc.compress(Bitmap.CompressFormat.JPEG, 85, out)
        return out.toByteArray()
    }

    private fun loadDisplay() {
        val u = savedUrl()
        if (u.isNotBlank()) web.loadUrl(u)
    }

    private fun normalise(raw: String): String {
        val t = raw.trim()
        return if (t.startsWith("http://") || t.startsWith("https://")) t else "https://$t"
    }

    private fun askForUrl(firstRun: Boolean) {
        val input = EditText(this).apply {
            setText(savedUrl().ifBlank { "https://" })
            inputType = InputType.TYPE_TEXT_VARIATION_URI
            setSingleLine()
            setSelection(text.length)
        }
        AlertDialog.Builder(this)
            .setTitle("Mantel address")
            .setMessage("e.g. https://nowplaying.example.com/?user=dad  (or http://192.168.1.10:8099/?user=dad)")
            .setView(input)
            .setCancelable(!firstRun)
            .setPositiveButton("Save") { _, _ ->
                val v = input.text.toString()
                if (v.isBlank() || v.trim() == "https://") {
                    Toast.makeText(this, "Enter an address", Toast.LENGTH_SHORT).show()
                    askForUrl(firstRun)
                } else {
                    prefs().edit().putString(KEY_URL, normalise(v)).apply()
                    listener?.let { it.serverBase = origin(savedUrl()); it.token = "" }
                    failed = false
                    loadDisplay()
                }
            }
            .apply { if (!firstRun) setNegativeButton("Cancel", null) }
            .show()
    }

    private fun showMenu() {
        val boot = prefs().getBoolean(KEY_BOOT, false)
        val spk = prefs().getBoolean(KEY_SPEAKERS, true)
        val heard = listener?.snapshot()?.size ?: 0
        val items = arrayOf(
            "Reload",
            "Change address",
            if (boot) "Start on boot: ON (tap to turn off)" else "Start on boot: off (tap to turn on)",
            if (spk) "Show music from speakers & TVs on this network: ON ($heard found, tap to turn off)" else "Show music from speakers & TVs on this network: off (tap to turn on)",
            updater.ready?.let { "Install update (version ${it.versionName})" } ?: "Check for updates (this is version ${BuildConfig.VERSION_NAME})",
            "Exit"
        )
        AlertDialog.Builder(this)
            .setTitle("Mantel")
            .setItems(items) { _, which ->
                when (which) {
                    0 -> { failed = false; loadDisplay() }
                    1 -> askForUrl(firstRun = false)
                    2 -> prefs().edit().putBoolean(KEY_BOOT, !boot).apply()
                    3 -> { prefs().edit().putBoolean(KEY_SPEAKERS, !spk).apply(); if (spk) stopSpeakers() else startSpeakers() }
                    4 -> if (updater.ready != null) startUpdate() else checkNow()
                    5 -> finish()
                }
            }
            .show()
    }

    private fun checkNow() {
        Toast.makeText(this, "Checking for updates…", Toast.LENGTH_SHORT).show()
        Thread {
            val r = updater.check()
            runOnUiThread {
                if (r != null) showBanner(r)
                else Toast.makeText(this, "No newer version found (this is version ${BuildConfig.VERSION_NAME}).", Toast.LENGTH_LONG).show()
            }
        }.start()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
        // Back (or Menu) opens the little menu instead of leaving the display.
        if (keyCode == KeyEvent.KEYCODE_BACK || keyCode == KeyEvent.KEYCODE_MENU) { showMenu(); return true }
        return super.onKeyDown(keyCode, event)
    }

    private fun hideSystemUi() {
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemUi()
    }

    override fun onResume() { super.onResume(); web.onResume(); web.resumeTimers(); refreshApps() }
    override fun onPause() { web.onPause(); super.onPause() }
    override fun onDestroy() { stopSpeakers(); handler.removeCallbacksAndMessages(null); web.destroy(); super.onDestroy() }
}
