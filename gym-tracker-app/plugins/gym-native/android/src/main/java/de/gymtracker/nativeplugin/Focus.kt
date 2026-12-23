package de.gymtracker.nativeplugin

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Build
import android.os.Process
import android.provider.Settings
import org.json.JSONObject
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/**
 * Fokus: Einstellungen fürs Sperren (von der App als JSON gesetzt), Zähler und Bildschirmzeit.
 *
 * Konfiguration (JSON, von der Web-Oberfläche):
 *  { on: bool, apps: [{p: Paket, m: "block"|"limit", min: Minuten}], reels: {ig: bool, yt: bool},
 *    focus: [{d: [1..7, Mo=1], f: "22:00", t: "06:30"}], strict: bool, unlock: Minuten, wait: Sekunden, max: Freigaben pro Tag }
 */
object Focus {
    private const val PREFS = "gt_focus"
    const val SERVICE = "de.gymtracker.nativeplugin.BlockService"

    fun prefs(c: Context): SharedPreferences = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun cfg(c: Context): JSONObject? = try {
        prefs(c).getString("cfg", null)?.let { JSONObject(it) }
    } catch (e: Exception) { null }

    fun setCfg(c: Context, json: String) {
        JSONObject(json) // prüft, ob gültig
        prefs(c).edit().putString("cfg", json).apply()
    }

    fun today(): String = LocalDate.now().toString()

    private fun stats(c: Context): JSONObject = try {
        JSONObject(prefs(c).getString("stats", "{}") ?: "{}")
    } catch (e: Exception) { JSONObject() }

    fun statsJson(c: Context): JSONObject = stats(c)

    private fun bump(c: Context, key: String) {
        val s = stats(c)
        val m = s.optJSONObject(key) ?: JSONObject()
        val d = today()
        m.put(d, m.optInt(d, 0) + 1)
        // nur die letzten 60 Tage behalten
        val cut = LocalDate.now().minusDays(60).toString()
        val old = mutableListOf<String>()
        m.keys().forEach { if (it < cut) old.add(it) }
        old.forEach { m.remove(it) }
        s.put(key, m)
        prefs(c).edit().putString("stats", s.toString()).apply()
    }

    fun countBlock(c: Context) = bump(c, "b")

    fun unlocksToday(c: Context): Int = stats(c).optJSONObject("u")?.optInt(today(), 0) ?: 0

    fun isUnlocked(c: Context, key: String): Boolean = prefs(c).getLong("ul_$key", 0) > System.currentTimeMillis()

    fun unlock(c: Context, key: String, minutes: Int) {
        prefs(c).edit().putLong("ul_$key", System.currentTimeMillis() + minutes * 60_000L).apply()
        bump(c, "u")
    }

    /** Liegt jetzt eine Fokuszeit an? Zeiten über Mitternacht (22:00 bis 06:30) gehören zum Starttag. */
    fun focusUntil(cfg: JSONObject): String? {
        val arr = cfg.optJSONArray("focus") ?: return null
        val now = LocalTime.now()
        val dow = LocalDate.now().dayOfWeek.value
        val yday = if (dow == 1) 7 else dow - 1
        for (i in 0 until arr.length()) {
            val f = arr.optJSONObject(i) ?: continue
            val days = f.optJSONArray("d") ?: continue
            val set = (0 until days.length()).map { days.optInt(it) }.toSet()
            val from = parse(f.optString("f")) ?: continue
            val to = parse(f.optString("t")) ?: continue
            if (from <= to) {
                if (dow in set && now >= from && now < to) return f.optString("t")
            } else {
                if (dow in set && now >= from) return f.optString("t")
                if (yday in set && now < to) return f.optString("t")
            }
        }
        return null
    }

    private fun parse(s: String): LocalTime? = try { LocalTime.parse(if (s.length == 4) "0$s" else s) } catch (e: Exception) { null }

    /* ---------- Berechtigungen ---------- */

    fun hasUsage(c: Context): Boolean {
        val ops = c.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= 29)
            ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.packageName)
        else @Suppress("DEPRECATION") ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.packageName)
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun hasService(c: Context): Boolean {
        val s = Settings.Secure.getString(c.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false
        return s.split(':').any {
            val cn = ComponentName.unflattenFromString(it)
            cn != null && cn.packageName == c.packageName && cn.className == SERVICE
        }
    }

    /* ---------- Bildschirmzeit ---------- */

    private var homeCache: Set<String>? = null
    fun ignored(c: Context): Set<String> {
        homeCache?.let { return it }
        val pm = c.packageManager
        val home = pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)
            .map { it.activityInfo.packageName }.toMutableSet()
        home.add("com.android.systemui")
        homeCache = home
        return home
    }

    /** Vordergrundzeit je App in Millisekunden zwischen from und to (aus den Nutzungsereignissen). */
    fun foreground(c: Context, from: Long, to: Long): Map<String, Long> {
        val um = c.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val ev = um.queryEvents(from, to)
        val e = UsageEvents.Event()
        val open = HashMap<String, Long>()
        val sum = HashMap<String, Long>()
        fun close(key: String, t: Long) {
            val s = open.remove(key) ?: return
            val p = key.substringBefore('/')
            sum[p] = (sum[p] ?: 0L) + (t - s).coerceAtLeast(0)
        }
        while (ev.hasNextEvent()) {
            ev.getNextEvent(e)
            val key = e.packageName + "/" + (e.className ?: "")
            when (e.eventType) {
                UsageEvents.Event.ACTIVITY_RESUMED -> if (!open.containsKey(key)) open[key] = e.timeStamp
                UsageEvents.Event.ACTIVITY_PAUSED, 23 /* ACTIVITY_STOPPED */ -> close(key, e.timeStamp)
                UsageEvents.Event.SCREEN_NON_INTERACTIVE, UsageEvents.Event.DEVICE_SHUTDOWN -> open.keys.toList().forEach { close(it, e.timeStamp) }
            }
        }
        val end = minOf(to, System.currentTimeMillis())
        open.keys.toList().forEach { close(it, end) }
        return sum
    }

    private var todayCache: Pair<Long, Map<String, Long>>? = null
    fun todayMs(c: Context, pkg: String): Long {
        if (!hasUsage(c)) return 0
        val now = System.currentTimeMillis()
        val cached = todayCache
        val m = if (cached != null && now - cached.first < 15_000) cached.second else {
            val start = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            foreground(c, start, now).also { todayCache = now to it }
        }
        return m[pkg] ?: 0L
    }

    fun label(c: Context, pkg: String): String = try {
        val pm = c.packageManager
        pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
    } catch (e: Exception) { pkg }
}
