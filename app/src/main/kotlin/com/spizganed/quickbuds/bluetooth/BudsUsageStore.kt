package com.spizganed.quickbuds.bluetooth

import android.content.Context
import android.os.SystemClock

/**
 * Tracks cumulative lifetime usage duration (in seconds) for Left and Right earbuds separately,
 * persisted in SharedPreferences. Users can enter their existing baseline hours & minutes (for
 * example from realme Link) and the app adds elapsed active time from that point onward.
 */
object BudsUsageStore {
    private const val PREFS = "buds_usage"
    private const val KEY_LEFT_BASE_SEC = "left_base_sec"
    private const val KEY_RIGHT_BASE_SEC = "right_base_sec"
    private const val KEY_LEFT_TRACKED_SEC = "left_tracked_sec"
    private const val KEY_RIGHT_TRACKED_SEC = "right_tracked_sec"
    private const val KEY_INITIALIZED = "initialized"

    private const val MAX_DELTA_SEC = 120L

    @Volatile
    private var lastTickElapsedMs: Long = 0L

    private val listeners = mutableSetOf<() -> Unit>()

    data class Totals(
        val leftSec: Long,
        val rightSec: Long,
        val initialized: Boolean,
    )

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun read(context: Context): Totals {
        val p = prefs(context)
        val left = (p.getLong(KEY_LEFT_BASE_SEC, 0L) + p.getLong(KEY_LEFT_TRACKED_SEC, 0L)).coerceAtLeast(0L)
        val right = (p.getLong(KEY_RIGHT_BASE_SEC, 0L) + p.getLong(KEY_RIGHT_TRACKED_SEC, 0L)).coerceAtLeast(0L)
        return Totals(leftSec = left, rightSec = right, initialized = p.getBoolean(KEY_INITIALIZED, false))
    }

    /** Replaces the user-entered baseline duration and keeps recording forward from zero tracked delta. */
    fun setBaseline(context: Context, leftHours: Long, leftMinutes: Long, rightHours: Long, rightMinutes: Long) {
        val leftSec = (leftHours.coerceAtLeast(0L) * 3600L) + (leftMinutes.coerceIn(0L, 59L) * 60L)
        val rightSec = (rightHours.coerceAtLeast(0L) * 3600L) + (rightMinutes.coerceIn(0L, 59L) * 60L)
        prefs(context).edit()
            .putLong(KEY_LEFT_BASE_SEC, leftSec)
            .putLong(KEY_RIGHT_BASE_SEC, rightSec)
            .putLong(KEY_LEFT_TRACKED_SEC, 0L)
            .putLong(KEY_RIGHT_TRACKED_SEC, 0L)
            .putBoolean(KEY_INITIALIZED, true)
            .apply()
        resetSessionClock()
        notifyListeners()
    }

    /** Call when a new Bluetooth link comes up so disconnected gaps are never counted. */
    fun resetSessionClock() {
        lastTickElapsedMs = SystemClock.elapsedRealtime()
    }

    /** Call when the link drops so the last active segment is flushed once and the clock stops. */
    fun stopSession() {
        lastTickElapsedMs = 0L
    }

    /**
     * Adds elapsed seconds since the previous tick for each active bud.
     * Status 4 (docked in case) and 0 (asleep in closed case) do not count as usage.
     */
    fun recordTick(context: Context, connected: Boolean, leftStatus: Int, rightStatus: Int) {
        if (!connected) {
            lastTickElapsedMs = 0L
            return
        }
        val now = SystemClock.elapsedRealtime()
        if (lastTickElapsedMs <= 0L) {
            lastTickElapsedMs = now
            return
        }
        val deltaSec = ((now - lastTickElapsedMs) / 1000L).coerceIn(0L, MAX_DELTA_SEC)
        if (deltaSec <= 0L) return
        lastTickElapsedMs = now

        val leftActive = leftStatus != 4 && leftStatus != 0
        val rightActive = rightStatus != 4 && rightStatus != 0
        if (!leftActive && !rightActive) return

        val p = prefs(context)
        val edit = p.edit()
        if (leftActive) {
            edit.putLong(KEY_LEFT_TRACKED_SEC, p.getLong(KEY_LEFT_TRACKED_SEC, 0L) + deltaSec)
        }
        if (rightActive) {
            edit.putLong(KEY_RIGHT_TRACKED_SEC, p.getLong(KEY_RIGHT_TRACKED_SEC, 0L) + deltaSec)
        }
        edit.putBoolean(KEY_INITIALIZED, true).apply()
        notifyListeners()
    }

    fun format(totalSec: Long): String {
        val totalMin = (totalSec / 60L).coerceAtLeast(0L)
        val h = totalMin / 60L
        val m = totalMin % 60L
        return "$h h $m min"
    }

    fun addListener(listener: () -> Unit) {
        synchronized(listeners) { listeners.add(listener) }
    }

    fun removeListener(listener: () -> Unit) {
        synchronized(listeners) { listeners.remove(listener) }
    }

    private fun notifyListeners() {
        val snapshot = synchronized(listeners) { listeners.toList() }
        snapshot.forEach { it.invoke() }
    }
}
