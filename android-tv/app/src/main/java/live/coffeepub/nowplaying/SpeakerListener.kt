package live.coffeepub.nowplaying

import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.DataInputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.MulticastSocket
import java.net.SocketTimeoutException
import java.net.URL
import java.security.MessageDigest
import java.security.cert.X509Certificate
import java.util.concurrent.ConcurrentHashMap
import javax.net.ssl.SSLContext
import javax.net.ssl.SSLSocket
import javax.net.ssl.TrustManager
import javax.net.ssl.X509TrustManager

/**
 * Watches the speakers and TVs on this home's network and tells the Mantel server what they're playing, so music
 * played there (YouTube Music especially, which has no API of its own) shows on the displays.
 *  - Google Cast (Chromecast, Google TV, Nest speakers and speaker groups): found by mDNS, then read over the Cast
 *    protocol (TLS on port 8009) the same way a phone's Cast button does. Read-only: nothing is ever sent to play.
 *  - Sonos: found by SSDP, then read over its UPnP AVTransport service on port 1400.
 * Reports go to POST <server>/api/speakers/report with the display page's own device token, so the server files them
 * under the profile this display is given to. Pictures are sent up on request (POST /api/speakers/art), because a
 * Sonos speaker only serves them on the home network.
 *
 * Plain Java networking only (no Android classes), so it can be tested on a desktop JVM. [scaleArt] shrinks a picture
 * before upload (MainActivity passes one using Bitmap); [log] is for logcat.
 */
class SpeakerListener(
    private val scaleArt: (ByteArray) -> ByteArray? = { it },
    private val log: (String) -> Unit = {},
    private val castPort: Int = 8009,
    private val discoverEveryMs: Long = 60_000,
) {
    data class Speaker(
        val id: String, val kind: String, var name: String, var model: String = "",
        @Volatile var app: String = "", @Volatile var state: String = "idle",
        @Volatile var title: String = "", @Volatile var artist: String = "", @Volatile var album: String = "",
        @Volatile var duration: Double = 0.0, @Volatile var position: Double = 0.0, @Volatile var positionAt: Long = 0,
        @Volatile var artUrl: String = "", @Volatile var seenAt: Long = System.currentTimeMillis(),
    )

    @Volatile var serverBase: String = ""   // e.g. https://nowplaying.example.com
    @Volatile var token: String = ""        // the display page's np-device-token
    @Volatile private var running = false
    private val speakers = ConcurrentHashMap<String, Speaker>()
    private val castThreads = ConcurrentHashMap<String, Thread>()
    private val sonosAt = ConcurrentHashMap<String, String>()   // speaker id -> http://ip:1400
    private val threads = mutableListOf<Thread>()
    /** Extra addresses to check directly (tests, or a network where multicast is blocked): "cast:host:port", "sonos:host". */
    val extraHosts = mutableListOf<String>()

    fun start() {
        if (running) return
        running = true
        threads += thread("speakers-discover") { discoverLoop() }
        threads += thread("speakers-sonos") { sonosLoop() }
        threads += thread("speakers-report") { reportLoop() }
        log("speaker listener started")
    }

    fun stop() {
        running = false
        (threads + castThreads.values).forEach { it.interrupt() }
        threads.clear(); castThreads.clear(); speakers.clear(); sonosAt.clear()
        log("speaker listener stopped")
    }

    fun snapshot(): List<Speaker> = speakers.values.map { it.copy() }

    private fun thread(name: String, body: () -> Unit) = Thread({ try { body() } catch (_: InterruptedException) { } catch (e: Exception) { log("$name: $e") } }, name).apply { isDaemon = true; start() }
    private fun nap(ms: Long) { try { Thread.sleep(ms) } catch (_: InterruptedException) { } }

    // ---- discovery ----------------------------------------------------------------------------------------------
    private fun discoverLoop() {
        while (running) {
            try { mdnsCast().forEach { addCast(it.id, it.name, it.model, it.host, it.port) } } catch (e: Exception) { log("mdns: $e") }
            try { ssdpSonos().forEach { addSonos(it) } } catch (e: Exception) { log("ssdp: $e") }
            for (x in extraHosts.toList()) {
                val p = x.split(":")
                try {
                    if (p[0] == "cast" && p.size >= 3) addCast("manual-" + p[1].replace('.', '-') + "-" + p[2], p[1], "", p[1], p[2].toInt())
                    if (p[0] == "sonos" && p.size >= 2) addSonos("http://" + p[1] + ":" + (p.getOrNull(2) ?: "1400") + "/xml/device_description.xml")
                } catch (e: Exception) { log("manual $x: $e") }
            }
            // Forget speakers not heard of for 10 minutes (unplugged, or the TV moved house).
            val old = System.currentTimeMillis() - 10 * 60_000
            for ((id, s) in speakers) if (s.seenAt < old) { speakers.remove(id); castThreads.remove(id)?.interrupt(); sonosAt.remove(id) }
            nap(discoverEveryMs)
        }
    }

    private data class CastFound(val id: String, val name: String, val model: String, val host: String, val port: Int)

    /** One mDNS question for _googlecast._tcp.local, from a random port, so devices answer straight back to us. */
    private fun mdnsCast(): List<CastFound> {
        val q = ByteArrayOutputStream()
        q.write(byteArrayOf(0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0))
        for (label in listOf("_googlecast", "_tcp", "local")) { q.write(label.length); q.write(label.toByteArray()) }
        q.write(byteArrayOf(0, 0, 12, 0, 1))
        val pkt = q.toByteArray()
        val sock = MulticastSocket(0)
        val found = HashMap<String, CastFound>()
        sock.use {
            it.soTimeout = 400
            it.timeToLive = 255
            val group = InetAddress.getByName("224.0.0.251")
            val end = System.currentTimeMillis() + 3000
            var sent = 0
            val buf = ByteArray(9000)
            while (System.currentTimeMillis() < end) {
                if (sent < 3) { it.send(DatagramPacket(pkt, pkt.size, group, 5353)); sent++ }
                try {
                    val dp = DatagramPacket(buf, buf.size); it.receive(dp)
                    parseMdns(buf.copyOf(dp.length), dp.address.hostAddress ?: "").forEach { f -> found[f.id] = f }
                } catch (_: SocketTimeoutException) { }
            }
        }
        return found.values.toList()
    }

    private fun parseMdns(b: ByteArray, from: String): List<CastFound> {
        fun u16(o: Int) = ((b[o].toInt() and 0xff) shl 8) or (b[o + 1].toInt() and 0xff)
        fun name(start: Int): Pair<String, Int> {   // (name, offset after it), following compression pointers
            val parts = mutableListOf<String>(); var o = start; var after = -1; var hops = 0
            while (o < b.size && hops < 40) {
                val len = b[o].toInt() and 0xff
                if (len == 0) { o++; break }
                if (len and 0xc0 == 0xc0) { if (after < 0) after = o + 2; o = ((len and 0x3f) shl 8) or (b[o + 1].toInt() and 0xff); hops++; continue }
                parts += String(b, o + 1, len, Charsets.UTF_8); o += len + 1
            }
            return parts.joinToString(".") to (if (after >= 0) after else o)
        }
        if (b.size < 12) return emptyList()
        val counts = u16(4) + u16(6) + u16(8) + u16(10)
        var o = 12
        repeat(u16(4)) { o = name(o).second + 4 }
        val srv = HashMap<String, Pair<String, Int>>(); val txt = HashMap<String, Map<String, String>>(); val addr = HashMap<String, String>()
        val ptrs = mutableListOf<String>()
        repeat(counts - u16(4)) {
            if (o + 10 > b.size) return@repeat
            val (rname, p) = name(o); val type = u16(p); val rdlen = u16(p + 8); val rd = p + 10
            if (rd + rdlen > b.size) return@repeat
            when (type) {
                12 -> if (rname.lowercase().startsWith("_googlecast._tcp")) ptrs += name(rd).first
                33 -> srv[rname] = name(rd + 6).first to u16(rd + 4)
                16 -> {
                    val m = HashMap<String, String>(); var t = rd
                    while (t < rd + rdlen) { val l = b[t].toInt() and 0xff; val s = String(b, t + 1, l, Charsets.UTF_8); t += l + 1; val eq = s.indexOf('='); if (eq > 0) m[s.substring(0, eq)] = s.substring(eq + 1) }
                    txt[rname] = m
                }
                1 -> if (rdlen == 4) addr[rname] = (0 until 4).joinToString(".") { i -> (b[rd + i].toInt() and 0xff).toString() }
            }
            o = rd + rdlen
        }
        val out = mutableListOf<CastFound>()
        for (inst in (ptrs + srv.keys).toSet()) {
            val t = txt[inst] ?: emptyMap(); val s = srv[inst]
            val id = (t["id"] ?: "").replace(Regex("[^A-Za-z0-9]"), "").take(40)
            if (id.isEmpty()) continue
            val host = s?.let { addr[it.first] } ?: from
            out += CastFound(id, t["fn"] ?: inst.substringBefore("._googlecast"), t["md"] ?: "", host, s?.second ?: castPort)
        }
        return out
    }

    /** SSDP search for Sonos players; answers carry the address of each player's description. */
    private fun ssdpSonos(): List<String> {
        val msg = "M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: \"ssdp:discover\"\r\nMX: 2\r\nST: urn:schemas-upnp-org:device:ZonePlayer:1\r\n\r\n".toByteArray()
        val out = HashSet<String>()
        DatagramSocket().use { s ->
            s.soTimeout = 400
            val end = System.currentTimeMillis() + 3000; var sent = 0; val buf = ByteArray(4096)
            while (System.currentTimeMillis() < end) {
                if (sent < 2) { s.send(DatagramPacket(msg, msg.size, InetSocketAddress("239.255.255.250", 1900))); sent++ }
                try {
                    val dp = DatagramPacket(buf, buf.size); s.receive(dp)
                    val txt = String(buf, 0, dp.length)
                    Regex("(?im)^location:\\s*(http://\\S+)").find(txt)?.let { out += it.groupValues[1] }
                } catch (_: SocketTimeoutException) { }
            }
        }
        return out.toList()
    }

    private fun addCast(id: String, name: String, model: String, host: String, port: Int) {
        val sid = "cast:$id"
        val sp = speakers.getOrPut(sid) { Speaker(sid, "cast", name, model) }
        sp.name = name; sp.model = model; sp.seenAt = System.currentTimeMillis()
        val t = castThreads[sid]
        if (t == null || !t.isAlive) castThreads[sid] = thread("cast-$id") { castLoop(sp, host, port) }
    }

    private fun addSonos(location: String) {
        val base = Regex("^(http://[^/]+)").find(location)?.groupValues?.get(1) ?: return
        val xml = httpText("$base/xml/device_description.xml") ?: return
        val udn = tag(xml, "UDN").removePrefix("uuid:").replace(Regex("[^A-Za-z0-9_]"), "")
        if (!udn.startsWith("RINCON")) return
        val sid = "sonos:$udn"
        val sp = speakers.getOrPut(sid) { Speaker(sid, "sonos", "Sonos") }
        sp.name = tag(xml, "roomName").ifBlank { "Sonos" }; sp.model = tag(xml, "modelName"); sp.seenAt = System.currentTimeMillis()
        sonosAt[sid] = base
    }

    // ---- Google Cast ----------------------------------------------------------------------------------------------
    private val NS_CONN = "urn:x-cast:com.google.cast.tp.connection"
    private val NS_BEAT = "urn:x-cast:com.google.cast.tp.heartbeat"
    private val NS_RECV = "urn:x-cast:com.google.cast.receiver"
    private val NS_MEDIA = "urn:x-cast:com.google.cast.media"

    private fun castLoop(sp: Speaker, host: String, port: Int) {
        var wait = 5000L
        while (running && castThreads[sp.id] == Thread.currentThread()) {
            try { castSession(sp, host, port); wait = 5000 } catch (_: InterruptedException) { return } catch (e: Exception) { log("cast ${sp.name}: $e") }
            sp.state = "idle"; sp.title = ""
            nap(wait); wait = minOf(wait * 2, 60_000)
        }
    }

    private fun castSession(sp: Speaker, host: String, port: Int) {
        val ctx = SSLContext.getInstance("TLS")
        ctx.init(null, arrayOf<TrustManager>(object : X509TrustManager {   // Cast devices use self-signed certificates
            override fun checkClientTrusted(c: Array<X509Certificate>?, a: String?) {}
            override fun checkServerTrusted(c: Array<X509Certificate>?, a: String?) {}
            override fun getAcceptedIssuers(): Array<X509Certificate> = arrayOf()
        }), null)
        val it = ctx.socketFactory.createSocket() as SSLSocket
        try {
            it.connect(InetSocketAddress(host, port), 5000)
            it.soTimeout = 1000
            it.startHandshake()
            val out = it.outputStream; val inp = DataInputStream(it.inputStream)
            val me = "sender-mantel"
            var req = 1
            var transport = ""; var mediaInfo: JSONObject? = null
            fun send(dest: String, ns: String, body: JSONObject) = castWrite(out, me, dest, ns, body.toString())
            send("receiver-0", NS_CONN, JSONObject().put("type", "CONNECT"))
            send("receiver-0", NS_RECV, JSONObject().put("type", "GET_STATUS").put("requestId", req++))
            var lastPoll = System.currentTimeMillis(); var lastHeard = System.currentTimeMillis()
            while (running && castThreads[sp.id] == Thread.currentThread()) {
                val now = System.currentTimeMillis()
                if (now - lastHeard > 30_000) throw Exception("no answer for 30 s")
                if (now - lastPoll > 5000) {
                    lastPoll = now
                    send("receiver-0", NS_BEAT, JSONObject().put("type", "PING"))
                    send("receiver-0", NS_RECV, JSONObject().put("type", "GET_STATUS").put("requestId", req++))
                    if (transport.isNotEmpty()) send(transport, NS_MEDIA, JSONObject().put("type", "GET_STATUS").put("requestId", req++))
                }
                val msg = try { castRead(inp) } catch (_: SocketTimeoutException) { null } ?: continue
                lastHeard = System.currentTimeMillis()
                val j = try { JSONObject(msg.payload) } catch (_: Exception) { continue }
                when (j.optString("type")) {
                    "PING" -> send(msg.source, NS_BEAT, JSONObject().put("type", "PONG"))
                    "CLOSE" -> if (msg.source == transport) { transport = ""; mediaInfo = null; clearMedia(sp) }
                    "RECEIVER_STATUS" -> {
                        val apps = j.optJSONObject("status")?.optJSONArray("applications")
                        val app = apps?.optJSONObject(0)
                        val hasMedia = app?.optJSONArray("namespaces")?.let { ns -> (0 until ns.length()).any { i -> ns.optJSONObject(i)?.optString("name") == NS_MEDIA } } ?: false
                        val tid = if (app != null && hasMedia && !app.optBoolean("isIdleScreen")) app.optString("transportId") else ""
                        sp.app = app?.optString("displayName").orEmpty().take(40)
                        if (tid != transport) {
                            transport = tid; mediaInfo = null; clearMedia(sp)
                            if (tid.isNotEmpty()) {
                                send(tid, NS_CONN, JSONObject().put("type", "CONNECT"))
                                send(tid, NS_MEDIA, JSONObject().put("type", "GET_STATUS").put("requestId", req++))
                            }
                        }
                    }
                    "MEDIA_STATUS" -> {
                        val st = j.optJSONArray("status")?.optJSONObject(0)
                        if (st == null) { mediaInfo = null; clearMedia(sp); continue }
                        st.optJSONObject("media")?.let { m -> mediaInfo = m }   // only sent when it changes
                        applyCastMedia(sp, st, mediaInfo)
                    }
                }
            }
        } finally { try { it.close() } catch (_: Exception) { } }
    }

    private fun clearMedia(sp: Speaker) { sp.state = "idle"; sp.title = ""; sp.artist = ""; sp.album = ""; sp.artUrl = ""; sp.duration = 0.0; sp.position = 0.0 }

    private fun applyCastMedia(sp: Speaker, st: JSONObject, media: JSONObject?) {
        val md = media?.optJSONObject("metadata")
        val type = md?.optInt("metadataType", 0) ?: 0
        // Films, TV episodes and photos aren't music: leave them off the music displays.
        if (type == 1 || type == 2 || type == 4) { clearMedia(sp); return }
        sp.title = md?.optString("title").orEmpty()
        sp.artist = (md?.optString("artist")?.takeIf { it.isNotBlank() } ?: md?.optString("albumArtist")?.takeIf { it.isNotBlank() } ?: md?.optString("subtitle")).orEmpty()
        sp.album = md?.optString("albumName").orEmpty()
        sp.artUrl = md?.optJSONArray("images")?.optJSONObject(0)?.optString("url").orEmpty()
        sp.duration = media?.optDouble("duration", 0.0)?.takeIf { !it.isNaN() && it > 0 } ?: 0.0
        sp.position = st.optDouble("currentTime", 0.0).takeIf { !it.isNaN() } ?: 0.0
        sp.positionAt = System.currentTimeMillis()
        sp.state = when (st.optString("playerState")) { "PLAYING" -> "playing"; "BUFFERING", "LOADING" -> "buffering"; "PAUSED" -> "paused"; else -> "idle" }
    }

    private class CastMsg(val source: String, val ns: String, val payload: String)

    /** CastMessage protobuf: 1 version=0, 2 source, 3 destination, 4 namespace, 5 type=STRING, 6 payload. */
    private fun castWrite(out: OutputStream, src: String, dst: String, ns: String, payload: String) {
        val b = ByteArrayOutputStream()
        fun varint(v0: Int) { var v = v0; while (v >= 0x80) { b.write((v and 0x7f) or 0x80); v = v ushr 7 }; b.write(v) }
        fun str(field: Int, s: String) { val x = s.toByteArray(Charsets.UTF_8); b.write((field shl 3) or 2); varint(x.size); b.write(x) }
        b.write(0x08); b.write(0); str(2, src); str(3, dst); str(4, ns); b.write(0x28); b.write(0); str(6, payload)
        val body = b.toByteArray()
        val n = body.size
        synchronized(out) { out.write(byteArrayOf((n ushr 24).toByte(), (n ushr 16).toByte(), (n ushr 8).toByte(), n.toByte())); out.write(body); out.flush() }
    }

    private fun castRead(inp: DataInputStream): CastMsg? {
        val n = inp.readInt()   // a timeout here (between messages) is fine; one in the middle of a message isn't expected
        if (n <= 0 || n > 1_000_000) throw Exception("bad message size $n")
        val b = ByteArray(n); inp.readFully(b)
        var o = 0; var src = ""; var ns = ""; var payload = ""
        fun varint(): Long { var r = 0L; var sh = 0; while (true) { val x = b[o++].toInt() and 0xff; r = r or ((x and 0x7f).toLong() shl sh); if (x < 0x80) return r; sh += 7 } }
        while (o < n) {
            val key = varint().toInt(); val field = key ushr 3
            when (key and 7) {
                0 -> varint()
                2 -> { val l = varint().toInt(); val s = String(b, o, l, Charsets.UTF_8); o += l; when (field) { 2 -> src = s; 4 -> ns = s; 6 -> payload = s } }
                else -> return null
            }
        }
        return CastMsg(src, ns, payload)
    }

    // ---- Sonos ------------------------------------------------------------------------------------------------------
    private fun sonosLoop() {
        while (running) {
            for ((sid, base) in sonosAt) {
                val sp = speakers[sid] ?: continue
                try { sonosRead(sp, base) } catch (e: Exception) { sp.state = "idle"; sp.title = ""; log("sonos ${sp.name}: $e") }
            }
            nap(4000)
        }
    }

    private fun soap(base: String, action: String): String? {
        val body = "<?xml version=\"1.0\"?><s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\"><s:Body>" +
            "<u:$action xmlns:u=\"urn:schemas-upnp-org:service:AVTransport:1\"><InstanceID>0</InstanceID></u:$action></s:Body></s:Envelope>"
        val c = URL("$base/MediaRenderer/AVTransport/Control").openConnection() as HttpURLConnection
        return try {
            c.connectTimeout = 3000; c.readTimeout = 3000; c.requestMethod = "POST"; c.doOutput = true
            c.setRequestProperty("Content-Type", "text/xml; charset=\"utf-8\"")
            c.setRequestProperty("SOAPACTION", "\"urn:schemas-upnp-org:service:AVTransport:1#$action\"")
            c.outputStream.use { it.write(body.toByteArray()) }
            if (c.responseCode != 200) null else c.inputStream.use { it.readBytes().toString(Charsets.UTF_8) }
        } finally { c.disconnect() }
    }

    private fun sonosRead(sp: Speaker, base: String) {
        val ti = soap(base, "GetTransportInfo") ?: throw Exception("no transport info")
        val pi = soap(base, "GetPositionInfo") ?: throw Exception("no position info")
        val uri = unxml(tag(pi, "TrackURI"))
        // A speaker grouped with another one just repeats the group's main speaker, and TV / line-in isn't music.
        if (uri.startsWith("x-rincon:") || uri.startsWith("x-sonos-htastream:") || uri.startsWith("x-rincon-stream:") || uri.isEmpty()) { clearMedia(sp); return }
        val didl = unxml(tag(pi, "TrackMetaData"))
        var title = unxml(tag(didl, "dc:title")); var artist = unxml(tag(didl, "dc:creator")); val album = unxml(tag(didl, "upnp:album"))
        val stream = unxml(tag(didl, "r:streamContent"))
        if (stream.contains(" - ") && (title.isBlank() || uri.startsWith("x-sonosapi-stream:") || uri.startsWith("x-rincon-mp3radio:"))) { artist = stream.substringBefore(" - ").trim(); title = stream.substringAfter(" - ").trim() }
        val art = unxml(tag(didl, "upnp:albumArtURI"))
        sp.title = title; sp.artist = artist; sp.album = album
        sp.artUrl = if (art.startsWith("/")) base + art else art
        sp.duration = hms(tag(pi, "TrackDuration")); sp.position = hms(tag(pi, "RelTime")); sp.positionAt = System.currentTimeMillis()
        sp.app = sonosService(uri)
        sp.state = when (tag(ti, "CurrentTransportState")) { "PLAYING" -> "playing"; "TRANSITIONING" -> "buffering"; "PAUSED_PLAYBACK" -> "paused"; else -> "idle" }
    }

    private fun sonosService(uri: String): String {
        val sid = Regex("[?&]sid=(\\d+)").find(uri)?.groupValues?.get(1)
        return when {
            sid == "284" -> "YouTube Music"
            sid == "12" || uri.startsWith("x-sonos-spotify:") -> "Spotify"
            sid == "204" -> "Apple Music"
            sid == "201" -> "Amazon Music"
            sid == "303" -> "Plex"
            uri.startsWith("x-sonosapi-stream:") || uri.startsWith("x-sonosapi-radio:") || uri.startsWith("x-rincon-mp3radio:") -> "Radio"
            uri.startsWith("x-file-cifs:") -> "Music library"
            else -> ""
        }
    }

    private fun hms(s: String): Double {
        val p = s.trim().split(":"); if (p.size != 3) return 0.0
        return (p[0].toDoubleOrNull() ?: 0.0) * 3600 + (p[1].toDoubleOrNull() ?: 0.0) * 60 + (p[2].toDoubleOrNull() ?: 0.0)
    }

    private fun tag(xml: String, name: String): String {
        val m = Regex("<" + Regex.escape(name) + "(?:\\s[^>]*)?>(.*?)</" + Regex.escape(name) + ">", RegexOption.DOT_MATCHES_ALL).find(xml)
        return m?.groupValues?.get(1)?.trim().orEmpty()
    }

    private fun unxml(s: String) = s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'")
        .replace(Regex("&#(\\d+);")) { m -> m.groupValues[1].toIntOrNull()?.let { String(Character.toChars(it)) } ?: "" }.replace("&amp;", "&")

    // ---- reporting to the server ------------------------------------------------------------------------------------
    private fun reportLoop() {
        var lastSig = ""; var lastAt = 0L
        while (running) {
            nap(2000)
            val base = serverBase; val tok = token
            if (base.isEmpty() || tok.isEmpty()) continue
            val list = speakers.values.toList()
            val sig = list.sortedBy { it.id }.joinToString("|") { it.id + it.state + it.title + it.artist + (it.position - (it.positionAt / 1000.0)).toLong() / 3 }
            val now = System.currentTimeMillis()
            if (sig == lastSig && now - lastAt < 15_000) continue
            val arr = JSONArray()
            val artFor = HashMap<String, String>()
            for (s in list) {
                val o = JSONObject().put("id", s.id).put("kind", s.kind).put("name", s.name).put("model", s.model).put("app", s.app).put("state", s.state)
                if (s.state != "idle") {
                    val pos = s.position + if (s.state == "playing") (now - s.positionAt) / 1000.0 else 0.0
                    o.put("title", s.title).put("artist", s.artist).put("album", s.album).put("duration", s.duration).put("position", if (s.duration > 0) minOf(pos, s.duration) else pos)
                    if (s.artUrl.isNotEmpty()) { val k = sha1(s.artUrl); artFor[k] = s.artUrl; o.put("art", k) }
                }
                arr.put(o)
            }
            val body = JSONObject().put("listener", JSONObject().put("kind", "androidtv").put("version", BuildInfo.version)).put("speakers", arr).toString()
            try {
                val ans = post("$base/api/speakers/report", tok, "application/json", body.toByteArray()) ?: continue
                lastSig = sig; lastAt = now
                val want = try { JSONObject(ans).optJSONArray("want") } catch (_: Exception) { null } ?: continue
                for (i in 0 until want.length()) {
                    val k = want.optString(i); val url = artFor[k] ?: continue
                    val img = httpBytes(url, 4_000_000) ?: continue
                    val small = try { scaleArt(img) } catch (_: Exception) { null } ?: continue
                    post("$base/api/speakers/art?key=$k", tok, "image/jpeg", small)
                }
            } catch (e: Exception) { log("report: $e") }
        }
    }

    private fun post(url: String, tok: String, type: String, body: ByteArray): String? {
        val c = URL(url).openConnection() as HttpURLConnection
        return try {
            c.connectTimeout = 8000; c.readTimeout = 10000; c.requestMethod = "POST"; c.doOutput = true
            c.setRequestProperty("Content-Type", type); c.setRequestProperty("X-Device-Token", tok)
            c.outputStream.use { it.write(body) }
            if (c.responseCode !in 200..299) { log("server answered ${c.responseCode} for $url"); null } else c.inputStream.use { it.readBytes().toString(Charsets.UTF_8) }
        } finally { c.disconnect() }
    }

    private fun httpText(url: String) = httpBytes(url, 200_000)?.toString(Charsets.UTF_8)

    private fun httpBytes(url: String, max: Int): ByteArray? {
        if (!url.startsWith("http://") && !url.startsWith("https://")) return null
        val c = URL(url).openConnection() as HttpURLConnection
        return try {
            c.connectTimeout = 4000; c.readTimeout = 6000
            if (c.responseCode != 200) null else c.inputStream.use { readMax(it, max) }
        } catch (e: Exception) { null } finally { c.disconnect() }
    }

    private fun readMax(inp: InputStream, max: Int): ByteArray? {
        val b = ByteArrayOutputStream(); val buf = ByteArray(16384)
        while (true) { val n = inp.read(buf); if (n < 0) break; b.write(buf, 0, n); if (b.size() > max) return null }
        return b.toByteArray()
    }

    private fun sha1(s: String) = MessageDigest.getInstance("SHA-1").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }.take(24)
}

/** The app's version for the server's listener list (set by MainActivity from BuildConfig). */
object BuildInfo { @Volatile var version: String = "" }
