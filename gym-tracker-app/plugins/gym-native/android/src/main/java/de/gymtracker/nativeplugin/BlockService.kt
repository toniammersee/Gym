package de.gymtracker.nativeplugin

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import org.json.JSONObject

/**
 * Sperrt Apps und Kurzvideo-Bereiche (Reels, Shorts) nach den Regeln aus der Gym-Tracker-App.
 * Läuft als Bedienungshilfe, weil Android nur so erkennt, welche App und welcher Bereich gerade offen ist.
 * Es wird nichts gespeichert oder gesendet außer einem Zähler, wie oft gesperrt wurde.
 */
class BlockService : AccessibilityService() {

    private val h = Handler(Looper.getMainLooper())
    private var cur = ""
    private var lastBlock = 0L
    private var lastReelCheck = 0L

    private val tick = object : Runnable {
        override fun run() {
            if (cur.isNotEmpty()) checkApp(cur)
            h.postDelayed(this, 20_000)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        h.postDelayed(tick, 20_000)
    }

    override fun onDestroy() {
        h.removeCallbacksAndMessages(null)
        super.onDestroy()
    }

    override fun onInterrupt() {}

    override fun onAccessibilityEvent(e: AccessibilityEvent?) {
        val ev = e ?: return
        val pkg = ev.packageName?.toString() ?: return
        if (pkg == packageName) { cur = pkg; return }
        if (pkg == "com.android.systemui" || pkg.contains("inputmethod") || pkg.contains("keyboard")) return
        when (ev.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                cur = pkg
                if (!checkApp(pkg)) checkReels(pkg)
            }
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> {
                if (pkg != cur || pkg !in REEL_IDS) return
                val now = System.currentTimeMillis()
                if (now - lastReelCheck < 700) return
                lastReelCheck = now
                checkReels(pkg)
            }
        }
    }

    private fun appRule(cfg: JSONObject, pkg: String): JSONObject? {
        val arr = cfg.optJSONArray("apps") ?: return null
        for (i in 0 until arr.length()) {
            val a = arr.optJSONObject(i) ?: continue
            if (a.optString("p") == pkg) return a
        }
        return null
    }

    /** Ganze App sperren, wenn eine Regel greift. Gibt true zurück, wenn gesperrt wurde. */
    private fun checkApp(pkg: String): Boolean {
        val cfg = Focus.cfg(this) ?: return false
        if (!cfg.optBoolean("on", false)) return false
        val r = appRule(cfg, pkg) ?: return false
        if (Focus.isUnlocked(this, pkg)) return false
        val until = Focus.focusUntil(cfg)
        val mode = r.optString("m", "block")
        val min = r.optInt("min", 30)
        val reason = when {
            until != null -> "focus:$until"
            mode == "block" -> "block"
            mode == "limit" && Focus.todayMs(this, pkg) >= min * 60_000L -> "limit:$min"
            else -> null
        } ?: return false
        block(pkg, reason, "app")
        return true
    }

    private fun checkReels(pkg: String) {
        val ids = REEL_IDS[pkg] ?: return
        val cfg = Focus.cfg(this) ?: return
        if (!cfg.optBoolean("on", false)) return
        val rc = cfg.optJSONObject("reels") ?: return
        val key = if (pkg == IG) "ig" else "yt"
        if (!rc.optBoolean(key, false)) return
        if (Focus.isUnlocked(this, "reels")) return
        val root = rootInActiveWindow ?: return
        if (inShorts(root, pkg, ids)) block(pkg, "reels", "reels")
    }

    private fun inShorts(root: AccessibilityNodeInfo, pkg: String, ids: List<String>): Boolean {
        for (id in ids) {
            val l = try { root.findAccessibilityNodeInfosByViewId("$pkg:id/$id") } catch (e: Exception) { emptyList() }
            if (l.any { it.isVisibleToUser }) return true
        }
        // Ersatz, falls sich die internen Namen ändern: der Reiter "Reels" bzw. "Shorts" ist ausgewählt
        val word = if (pkg == IG) "Reels" else "Shorts"
        val tabs = try { root.findAccessibilityNodeInfosByText(word) } catch (e: Exception) { emptyList() }
        return tabs.any { n ->
            val t = (n.contentDescription ?: n.text ?: "").toString()
            (n.isSelected || n.parent?.isSelected == true) && t.length <= 20 && t.contains(word, ignoreCase = true)
        }
    }

    private fun block(pkg: String, reason: String, kind: String) {
        val now = System.currentTimeMillis()
        if (now - lastBlock < 1500) return
        lastBlock = now
        if (kind == "reels") performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK) else performGlobalAction(AccessibilityService.GLOBAL_ACTION_HOME)
        Focus.countBlock(this)
        val i = Intent(this, BlockActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_NO_ANIMATION)
            .putExtra("pkg", pkg).putExtra("reason", reason).putExtra("kind", kind)
        h.postDelayed({ try { startActivity(i) } catch (e: Exception) {} }, if (kind == "reels") 150 else 250)
    }

    companion object {
        const val IG = "com.instagram.android"
        const val YT = "com.google.android.youtube"
        /** Bekannte interne Namen der Kurzvideo-Ansichten. Instagram und YouTube ändern sie gelegentlich. */
        val REEL_IDS = mapOf(
            IG to listOf("clips_viewer_view_pager", "clips_viewer_container", "clips_swipe_refresh_container", "root_clips_layout"),
            YT to listOf("reel_recycler", "reel_player_page_container", "reel_watch_player", "shorts_container")
        )
    }
}
