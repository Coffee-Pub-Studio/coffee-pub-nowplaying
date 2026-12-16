package live.coffeepub.nowplaying

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.Toast

/**
 * Full-screen WebView that shows the Now Playing display.
 *  - First launch asks for the display address (or uses the one baked in at build time).
 *  - Press Back on the remote for a menu: Reload, Change address, Start on boot, Exit.
 *  - If the page can't load (network down), it retries every 15 seconds.
 */
class MainActivity : Activity() {
    companion object {
        const val PREFS = "nowplaying"
        const val KEY_URL = "url"
        const val KEY_BOOT = "boot"
    }

    private lateinit var web: WebView
    private val handler = Handler(Looper.getMainLooper())
    private var failed = false
    private val retry = Runnable { if (failed) { failed = false; loadDisplay() } }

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
            webViewClient = object : WebViewClient() {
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
        setContentView(web)
        hideSystemUi()

        if (savedUrl().isBlank()) askForUrl(firstRun = true) else loadDisplay()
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
            .setTitle("Now Playing address")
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
                    failed = false
                    loadDisplay()
                }
            }
            .apply { if (!firstRun) setNegativeButton("Cancel", null) }
            .show()
    }

    private fun showMenu() {
        val boot = prefs().getBoolean(KEY_BOOT, false)
        val items = arrayOf(
            "Reload",
            "Change address",
            if (boot) "Start on boot: ON (tap to turn off)" else "Start on boot: off (tap to turn on)",
            "Exit"
        )
        AlertDialog.Builder(this)
            .setTitle("Now Playing")
            .setItems(items) { _, which ->
                when (which) {
                    0 -> { failed = false; loadDisplay() }
                    1 -> askForUrl(firstRun = false)
                    2 -> prefs().edit().putBoolean(KEY_BOOT, !boot).apply()
                    3 -> finish()
                }
            }
            .show()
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

    override fun onResume() { super.onResume(); web.onResume(); web.resumeTimers() }
    override fun onPause() { web.onPause(); super.onPause() }
    override fun onDestroy() { handler.removeCallbacksAndMessages(null); web.destroy(); super.onDestroy() }
}
