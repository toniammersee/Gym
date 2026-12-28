package de.gymtracker.nativeplugin

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import java.io.File

/**
 * Startbildschirm-Widget in drei Größen (klein, mittel, groß) mit dem Hamster.
 * Die App schreibt Texte über widgetUpdate() in die SharedPreferences "gn_widget",
 * das Hamster-Bild als PNG in filesDir/gn_ham.png.
 * Ab Android 12 passt sich das Layout beim Größerziehen automatisch an,
 * davor wird es aus der aktuellen Größe gewählt (onAppWidgetOptionsChanged).
 */
open class UpcurveWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        for (id in ids) update(context, manager, id)
    }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, newOptions: Bundle?) {
        update(context, manager, id)
    }

    companion object {
        const val PREFS = "gn_widget"
        const val HAM_FILE = "gn_ham.png"
        private const val S = 0
        private const val M = 1
        private const val L = 2
        private val CLASSES = listOf(UpcurveWidget::class.java, UpcurveWidgetSmall::class.java, UpcurveWidgetLarge::class.java)

        fun refresh(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            for (c in CLASSES) {
                val ids = manager.getAppWidgetIds(ComponentName(context, c))
                for (id in ids) update(context, manager, id)
            }
        }

        private fun update(context: Context, manager: AppWidgetManager, id: Int) {
            try {
                val ham = loadHam(context)
                if (Build.VERSION.SDK_INT >= 31) {
                    val map = mapOf(
                        SizeF(100f, 40f) to build(context, S, ham),
                        SizeF(170f, 100f) to build(context, M, ham),
                        SizeF(240f, 190f) to build(context, L, ham)
                    )
                    manager.updateAppWidget(id, RemoteViews(map))
                } else {
                    val o = manager.getAppWidgetOptions(id)
                    val w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180)
                    val h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110))
                    val size = if (h < 100 || w < 160) S else if (h >= 190 && w >= 240) L else M
                    manager.updateAppWidget(id, build(context, size, ham))
                }
            } catch (e: Exception) {
                // Ein kaputtes Widget soll nie die App stören
            }
        }

        private fun loadHam(context: Context): Bitmap? = try {
            val f = File(context.filesDir, HAM_FILE)
            if (f.exists()) BitmapFactory.decodeFile(f.absolutePath) else null
        } catch (e: Exception) { null }

        private fun color(s: String?, def: Int): Int = try {
            if (s.isNullOrEmpty()) def else Color.parseColor(s)
        } catch (e: Exception) { def }

        private fun build(context: Context, size: Int, ham: Bitmap?): RemoteViews {
            val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val layout = when (size) { S -> R.layout.gn_widget_s; L -> R.layout.gn_widget_l; else -> R.layout.gn_widget }
            val v = RemoteViews(context.packageName, layout)
            val acc = color(p.getString("acc", ""), Color.parseColor("#B9A8FF"))
            if (ham != null) v.setImageViewBitmap(R.id.gn_w_ham, ham) else v.setImageViewResource(R.id.gn_w_ham, R.drawable.gn_ham_default)
            v.setTextViewText(R.id.gn_w_big, p.getString("big", "🔥 0"))
            if (size == S) {
                v.setTextViewText(R.id.gn_w_sub, p.getString("sub", "Upcurve"))
            } else {
                v.setTextViewText(R.id.gn_w_title, p.getString("title", "UPCURVE"))
                v.setTextColor(R.id.gn_w_title, acc)
                v.setProgressBar(R.id.gn_w_lv, 100, p.getInt("lvPct", 0), false)
                val say = p.getString("say", "") ?: ""
                v.setTextViewText(R.id.gn_w_say, say)
                v.setViewVisibility(R.id.gn_w_say, if (say.isEmpty()) View.GONE else View.VISIBLE)
                v.setTextViewText(R.id.gn_w_goals, p.getString("goals", p.getString("line1", "")))
            }
            if (size == L) {
                v.setTextViewText(R.id.gn_w_kcal, p.getString("kcalT", ""))
                v.setProgressBar(R.id.gn_w_kcalb, 100, p.getInt("kcalPct", 0), false)
                v.setTextViewText(R.id.gn_w_prot, p.getString("protT", ""))
                v.setProgressBar(R.id.gn_w_protb, 100, p.getInt("protPct", 0), false)
                v.setTextViewText(R.id.gn_w_next, p.getString("line2", ""))
                v.setTextViewText(R.id.gn_w_week, p.getString("week", ""))
            }
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launch != null) {
                val pi = PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
                v.setOnClickPendingIntent(R.id.gn_w_root, pi)
            }
            return v
        }
    }
}

/** Gleiches Widget, andere Startgröße in der Widget-Liste */
class UpcurveWidgetSmall : UpcurveWidget()
class UpcurveWidgetLarge : UpcurveWidget()
