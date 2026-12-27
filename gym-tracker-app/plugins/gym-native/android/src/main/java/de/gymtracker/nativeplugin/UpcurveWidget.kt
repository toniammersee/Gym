package de.gymtracker.nativeplugin

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.widget.RemoteViews

/**
 * Optionales Startbildschirm-Widget: zeigt Streak, Level und was heute noch offen ist.
 * Die App schreibt die Texte über widgetUpdate() in die SharedPreferences "gn_widget".
 */
class UpcurveWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        for (id in ids) manager.updateAppWidget(id, views(context))
    }

    companion object {
        const val PREFS = "gn_widget"

        fun refresh(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, UpcurveWidget::class.java))
            for (id in ids) manager.updateAppWidget(id, views(context))
        }

        private fun views(context: Context): RemoteViews {
            val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val v = RemoteViews(context.packageName, R.layout.gn_widget)
            v.setTextViewText(R.id.gn_w_title, p.getString("title", "Upcurve"))
            v.setTextViewText(R.id.gn_w_big, p.getString("big", "Öffne die App"))
            v.setTextViewText(R.id.gn_w_line1, p.getString("line1", ""))
            v.setTextViewText(R.id.gn_w_line2, p.getString("line2", ""))
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launch != null) {
                val pi = PendingIntent.getActivity(
                    context, 0, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                v.setOnClickPendingIntent(R.id.gn_w_root, pi)
            }
            return v
        }
    }
}
