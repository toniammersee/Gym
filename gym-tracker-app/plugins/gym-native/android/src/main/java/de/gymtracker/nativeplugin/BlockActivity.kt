package de.gymtracker.nativeplugin

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.CountDownTimer
import android.util.TypedValue
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/** Vollbild, das statt der gesperrten App oder der Reels erscheint. */
class BlockActivity : Activity() {

    private var timer: CountDownTimer? = null

    private fun dp(v: Int) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

    private fun text(s: String, size: Float, color: Int, bold: Boolean = false) = TextView(this).apply {
        text = s; textSize = size; setTextColor(color); gravity = Gravity.CENTER
        if (bold) typeface = Typeface.DEFAULT_BOLD
        setPadding(0, dp(6), 0, dp(6))
    }

    private fun button(s: String, primary: Boolean, onClick: () -> Unit) = Button(this).apply {
        text = s; isAllCaps = false; textSize = 16f
        setTextColor(if (primary) Color.parseColor("#1B1233") else Color.WHITE)
        background = GradientDrawable().apply {
            cornerRadius = dp(14).toFloat()
            setColor(if (primary) Color.parseColor("#B7A1F7") else Color.parseColor("#22FFFFFF"))
        }
        setOnClickListener { onClick() }
        layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52)).apply { topMargin = dp(10) }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        window.statusBarColor = Color.parseColor("#0A0913")
        window.navigationBarColor = Color.parseColor("#0A0913")
        show(intent)
    }

    override fun onNewIntent(i: Intent) {
        super.onNewIntent(i)
        setIntent(i)
        timer?.cancel()
        show(i)
    }

    private fun show(i: Intent) {
        val pkg = i.getStringExtra("pkg") ?: ""
        val reason = i.getStringExtra("reason") ?: "block"
        val kind = i.getStringExtra("kind") ?: "app"
        val cfg = Focus.cfg(this)
        val name = Focus.label(this, pkg)
        val strict = cfg?.optBoolean("strict", false) ?: false
        val unlockMin = cfg?.optInt("unlock", 5) ?: 5
        val wait = cfg?.optInt("wait", 20) ?: 20
        val max = cfg?.optInt("max", 3) ?: 3
        val left = max - Focus.unlocksToday(this)
        val blocks = Focus.statsJson(this).optJSONObject("b")?.optInt(Focus.today(), 0) ?: 0

        val title = if (kind == "reels") (if (pkg == BlockService.IG) "Reels sind gesperrt" else "Shorts sind gesperrt") else "$name ist gesperrt"
        val why = when {
            reason.startsWith("focus:") -> "Fokuszeit bis ${reason.substringAfter(':')} Uhr."
            reason.startsWith("limit:") -> "Dein Tageslimit von ${reason.substringAfter(':')} Minuten ist erreicht."
            reason == "reels" -> "Endloses Scrollen frisst deine Zeit. Der Rest der App bleibt offen."
            else -> "Du hast diese App selbst gesperrt."
        }
        val tips = listOf("Statt Scrollen: 20 Liegestütze.", "Trink ein Glas Wasser.", "Schau, was in deinen Aufgaben steht.",
            "10 Minuten lernen bringen mehr als 10 Minuten Reels.", "Geh kurz raus und atme durch.", "Plane dein nächstes Training.")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#0A0913"))
            setPadding(dp(28), dp(40), dp(28), dp(40))
        }
        root.addView(text("✋", 64f, Color.WHITE))
        root.addView(text(title, 28f, Color.WHITE, true))
        root.addView(text(why, 16f, Color.parseColor("#C8C6DA")))
        root.addView(text(tips[(System.currentTimeMillis() / 1000 % tips.size).toInt()], 16f, Color.parseColor("#B7A1F7"), true))
        root.addView(text("Heute $blocks× widerstanden. Stark.", 14f, Color.parseColor("#9C99B3")))

        root.addView(button("Gym Tracker öffnen", true) {
            packageManager.getLaunchIntentForPackage(packageName)?.let { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            finish()
        })
        root.addView(button(if (kind == "reels") "Zurück" else "Zum Startbildschirm", false) { leave(kind) })

        if (!strict && left > 0) {
            val unlock = button("", false) {
                Focus.unlock(this, if (kind == "reels") "reels" else pkg, unlockMin)
                if (kind == "app") packageManager.getLaunchIntentForPackage(pkg)?.let { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                finish()
            }
            unlock.isEnabled = false
            unlock.alpha = 0.5f
            root.addView(unlock)
            timer = object : CountDownTimer(wait * 1000L, 1000) {
                override fun onTick(ms: Long) { unlock.text = "$unlockMin Min. freigeben in ${(ms + 999) / 1000} s" }
                override fun onFinish() { unlock.isEnabled = true; unlock.alpha = 1f; unlock.text = "$unlockMin Min. freigeben (noch $left heute)" }
            }.start()
        } else if (strict) {
            root.addView(text("Strenger Modus: keine Freigabe möglich.", 13f, Color.parseColor("#9C99B3")))
        } else {
            root.addView(text("Für heute keine Freigaben mehr übrig.", 13f, Color.parseColor("#9C99B3")))
        }
        setContentView(root)
    }

    private fun leave(kind: String) {
        if (kind != "reels") startActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() { leave(intent.getStringExtra("kind") ?: "app") }

    override fun onDestroy() { timer?.cancel(); super.onDestroy() }
}
