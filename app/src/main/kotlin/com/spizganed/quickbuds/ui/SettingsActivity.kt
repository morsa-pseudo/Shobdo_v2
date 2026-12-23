package com.spizganed.quickbuds.ui

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import com.spizganed.quickbuds.R
import com.spizganed.quickbuds.bluetooth.BudsService
import com.spizganed.quickbuds.protocol.AncModes
import com.spizganed.quickbuds.widget.WidgetSettings

/**
 * Settings, a full screen reached from the header cog. Same layout pattern as Earbud settings: title, then sectioned
 * cards. The sections go from the most used to the least: appearance, behavior, notifications and widgets, help, the
 * app itself. Toggles save on change.
 */
class SettingsActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        ThemeRes.select(this)
        super.onCreate(savedInstanceState)

        val dp = { v: Float -> ThemeRes.dp(this, v) }
        val p = ThemeRes.palette(this)
        val isMat = ThemeRes.material(this)
        val root = SettingRowFactory.screen(this)

        // --- Pill header matching preview (Back + Settings pill on left, Moon/Sun toggle on right) ---
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = dp(12f) }
        }
        val backPill = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            minimumHeight = dp(44f)
            setPadding(dp(14f), 0, dp(18f), 0)
            background = ThemeRes.ripple(this@SettingsActivity, ThemeRes.iconButton(this@SettingsActivity, ThemeRes.FULL))
            isClickable = true
            isFocusable = true
            setOnClickListener { finish() }
            addView(android.widget.ImageView(this@SettingsActivity).apply {
                layoutParams = LinearLayout.LayoutParams(dp(18f), dp(18f)).apply { marginEnd = dp(8f) }
                setImageDrawable(ThemeRes.tint(this@SettingsActivity, R.drawable.ic_set_arrow_left, p.text))
                contentDescription = "Back"
            })
            addView(android.widget.TextView(this@SettingsActivity).apply {
                text = "Settings"
                textSize = 15f
                typeface = ThemeRes.medium(this@SettingsActivity)
                setTextColor(p.text)
            })
        }
        header.addView(backPill)
        header.addView(android.view.View(this).apply {
            layoutParams = LinearLayout.LayoutParams(0, 1, 1f)
        })
        header.addView(android.widget.ImageButton(this).apply {
            layoutParams = LinearLayout.LayoutParams(dp(44f), dp(44f))
            setPadding(dp(12f), dp(12f), dp(12f), dp(12f))
            scaleType = android.widget.ImageView.ScaleType.FIT_CENTER
            background = ThemeRes.ripple(this@SettingsActivity, ThemeRes.iconButton(this@SettingsActivity))
            setImageDrawable(ThemeRes.tint(
                this@SettingsActivity,
                if (p.isLight) R.drawable.ic_sun else R.drawable.ic_moon,
                if (isMat) p.textSecondary else p.accent
            ))
            contentDescription = if (p.isLight) "Switch to dark mode" else "Switch to light mode"
            setOnClickListener {
                val target = if (p.isLight) PaletteStore.autoDark(this@SettingsActivity) else PaletteStore.WHITE
                if (PaletteStore.auto(this@SettingsActivity)) PaletteStore.setAuto(this@SettingsActivity, false)
                PaletteStore.setActive(this@SettingsActivity, target)
                ThemeRes.recreateFaded(this@SettingsActivity)
            }
        })
        root.addView(header)

        // --- Expressive / Pixel art pill toggle at top of Settings ---
        val styleOrder = intArrayOf(2, 1)
        root.addView(AncSegmentedView(this, listOf(
            getString(R.string.widget_style_material),
            getString(R.string.widget_style_nothing)
        )).apply {
            selected = styleOrder.indexOf(ThemeRes.style(this@SettingsActivity)).coerceAtLeast(0)
            contentDescription = getString(R.string.widget_style_title)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(2f); bottomMargin = dp(6f) }
            onSegmentTapped = { i ->
                if (i != selected) {
                    selected = i
                    ThemeRes.setStyle(this@SettingsActivity, styleOrder[i])
                    postDelayed({ ThemeRes.recreateFaded(this@SettingsActivity) }, 260)
                }
            }
        })

        fun sectionHeader(label: String) = android.widget.TextView(this).apply {
            text = label.uppercase(java.util.Locale.ENGLISH)
            setTextColor(p.accent)
            textSize = 12f
            letterSpacing = 0.08f
            typeface = ThemeRes.bold(this@SettingsActivity)
            setPadding(dp(8f), dp(18f), 0, dp(8f))
        }

        fun section(label: String, vararg rows: android.view.View) {
            root.addView(sectionHeader(label))
            val card = SettingRowFactory.card(this)
            rows.forEach { SettingRowFactory.addRow(card, it) }
            root.addView(card)
        }

        fun link(icon: Int, title: String, sub: String, onClick: () -> Unit): LinearLayout {
            val row = SettingRowFactory.build(this, icon, 0, 0, SettingRowFactory.buildChevron(this), onClick = onClick)
            row.findViewWithTag<android.widget.TextView>(SettingRowFactory.TITLE_TAG).apply {
                text = title
                textSize = 14f
            }
            if (sub.isNotEmpty()) SettingRowFactory.subtitle(this, row).apply {
                text = sub
                textSize = 12f
            }
            return row
        }

        fun toggle(icon: Int, title: String, sub: String, key: String, default: Boolean): LinearLayout {
            val prefs = getSharedPreferences(ThemeRes.PREFS_NAME, MODE_PRIVATE)
            val sw = SettingRowFactory.buildSwitch(this, prefs.getBoolean(key, default))
            sw.setOnCheckedChangeListener { _, on -> prefs.edit().putBoolean(key, on).apply() }
            val row = SettingRowFactory.build(this, icon, 0, 0, sw) { sw.performClick() }
            row.findViewWithTag<android.widget.TextView>(SettingRowFactory.TITLE_TAG).apply {
                text = title
                textSize = 14f
            }
            SettingRowFactory.subtitle(this, row).apply {
                text = sub
                textSize = 12f
            }
            return row
        }

        val themeRow = link(R.drawable.ic_set_palette, "Themes, colors & styles", "") {
            startActivity(Intent(this, ThemeActivity::class.java))
        }
        themeSubtitle = SettingRowFactory.subtitle(this, themeRow).apply { textSize = 12f }
        section("Appearance",
            themeRow,
            link(R.drawable.ic_set_layout, "Home layout", "Order and hide home rows") {
                startActivity(Intent(this, HomeLayoutActivity::class.java))
            },
            toggle(R.drawable.ic_set_haptics, "Haptics", "Subtle feedback on taps", KEY_HAPTICS, true))

        val prefs = getSharedPreferences(ThemeRes.PREFS_NAME, MODE_PRIVATE)
        val ancConnectRow = link(R.drawable.ic_set_headphones, "Noise mode on connect", "") {
            showAncOnConnectSheet()
        }
        ancConnectSubtitle = SettingRowFactory.subtitle(this, ancConnectRow).apply { textSize = 12f }
        val connectPopupSw = SettingRowFactory.buildSwitch(
            this,
            prefs.getBoolean(KEY_CONNECT_POPUP, false) && canPopup()
        )
        connectPopupSw.setOnCheckedChangeListener { _, on ->
            if (revertingConnectPopup) return@setOnCheckedChangeListener
            if (!on) {
                prefs.edit().putBoolean(KEY_CONNECT_POPUP, false).apply()
            } else if (Settings.canDrawOverlays(this)) {
                prefs.edit().putBoolean(KEY_CONNECT_POPUP, true).apply()
            } else {
                pendingConnectPopup = true
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
            }
        }
        connectPopupSwitch = connectPopupSw
        val connectPopupRow = SettingRowFactory.build(
            this, R.drawable.ic_set_smartphone, 0, 0, connectPopupSw
        ) { connectPopupSw.performClick() }.also {
            it.findViewWithTag<android.widget.TextView>(SettingRowFactory.TITLE_TAG).apply {
                text = "Connect popup"
                textSize = 14f
            }
            SettingRowFactory.subtitle(this, it).apply {
                text = "Show card when buds connect"
                textSize = 12f
            }
        }
        section("Behavior",
            toggle(R.drawable.ic_set_sliders, "Pick ANC strength first", "Wait for strength choice on tap", KEY_ANC_PICK_FIRST, false),
            ancConnectRow,
            toggle(R.drawable.ic_set_battery, "Clear battery on disconnect", "Hide last levels after leaving case",
                BudsService.PREF_CLEAR_BATTERY, false),
            connectPopupRow)

        section("Notifications & widgets",
            link(R.drawable.ic_set_bell, "Notifications", "Service, battery and chip rows") {
                startActivity(Intent(this, NotificationSettingsActivity::class.java))
            },
            link(R.drawable.ic_set_layout, "Widgets", "Home widgets and quick tile") {
                startActivity(Intent(this, WidgetPageActivity::class.java))
            })

        section("Help",
            link(R.drawable.ic_set_check_circle, "Setup guide", "Run the first-launch guide again") {
                startActivity(Intent(this, SetupActivity::class.java).putExtra(SetupActivity.EXTRA_AGAIN, true))
            },
            link(R.drawable.ic_set_alert_triangle, "Known issues", "Model notes and workarounds") {
                startActivity(Intent(this, KnownIssuesActivity::class.java))
            },
            link(R.drawable.ic_set_flask, "Test your model", "Verify commands on your buds") {
                startActivity(Intent(this, ModelTestActivity::class.java))
            },
            link(R.drawable.ic_set_message, "Report a problem", "Send diagnostics and notes") {
                startActivity(Intent(this, ReportActivity::class.java))
            })

        val version = UpdateChecker.installed(this)
        section("App",
            link(R.drawable.ic_set_download, "App update", "Check for new versions · $version") {
                startActivity(Intent(this, UpdateActivity::class.java))
            },
            link(R.drawable.ic_set_info, "About", "SHOBDO by Swagata") {
                startActivity(Intent(this, AboutActivity::class.java))
            },
            link(R.drawable.ic_set_shield, "Privacy", "What the app stores and sends") {
                startActivity(Intent(this, PrivacyActivity::class.java))
            },
            toggle(R.drawable.ic_set_wrench, "Dev tools button", "Show packet tools in header", KEY_DEV_TOOLS_BUTTON, false))

        setContentView(ScrollView(this).apply {
            setBackgroundColor(ThemeRes.color(this@SettingsActivity, R.attr.appColorBg))
            addView(root)
        })
    }

    private var themeSubtitle: android.widget.TextView? = null
    private var ancConnectSubtitle: android.widget.TextView? = null
    private var connectPopupSwitch: Switch? = null
    private var pendingConnectPopup = false
    private var revertingConnectPopup = false

    override fun onResume() {
        super.onResume()
        val prefs = getSharedPreferences(ThemeRes.PREFS_NAME, MODE_PRIVATE)
        val toneLabel = when (PaletteStore.activeId(this)) {
            PaletteStore.WHITE -> "Light"
            PaletteStore.DARK -> "Classic Dark"
            else -> "OLED Black"
        }
        themeSubtitle?.text = "How the app looks · $toneLabel"
        paintAncOnConnect()
        val canDraw = canPopup()
        if (pendingConnectPopup) {
            pendingConnectPopup = false
            prefs.edit().putBoolean(KEY_CONNECT_POPUP, canDraw).apply()
        } else if (!canDraw && prefs.getBoolean(KEY_CONNECT_POPUP, false)) {
            prefs.edit().putBoolean(KEY_CONNECT_POPUP, false).apply()
        }
        val connectOn = prefs.getBoolean(KEY_CONNECT_POPUP, false) && canDraw
        if (connectPopupSwitch?.isChecked != connectOn) {
            revertingConnectPopup = true
            connectPopupSwitch?.isChecked = connectOn
            revertingConnectPopup = false
        }
    }

    /** The connect popup needs to draw over other apps. Without that, Android 16 shows it as a live update. */
    private fun canPopup() = Settings.canDrawOverlays(this) || BudsService.liveUpdates(this)

    private fun ancOnConnectLabel(value: String): String = when (value) {
        "" -> "Keep earbuds' mode"
        "last" -> "Restore last mode"
        else -> WidgetSettings.modes(this).firstOrNull { it.store == value }?.let { getString(it.name) }
            ?: "Keep earbuds' mode"
    }

    private fun paintAncOnConnect() {
        val current = getSharedPreferences(ThemeRes.PREFS_NAME, MODE_PRIVATE).getString(KEY_ANC_ON_CONNECT, "") ?: ""
        ancConnectSubtitle?.text = ancOnConnectLabel(current)
    }

    private fun showAncOnConnectSheet() {
        val prefs = getSharedPreferences(ThemeRes.PREFS_NAME, MODE_PRIVATE)
        val current = prefs.getString(KEY_ANC_ON_CONNECT, "") ?: ""
        val anc = AncModes.of(this)
        val modes = WidgetSettings.CYCLE_ORDER.mapNotNull { key ->
            WidgetSettings.modes(this).firstOrNull { it.key == key }?.takeIf { anc.supports(it.store) }
        }
        val options = buildList {
            add("" to getString(R.string.anc_connect_keep))
            add("last" to getString(R.string.anc_connect_last))
            modes.forEach { add(it.store to getString(it.name)) }
        }
        val sheet = BottomSheetDialog(this)
        sheet.title(getString(R.string.settings_anc_connect_title))
            .message(getString(R.string.settings_anc_connect_sub))
            .items(options.map { (value, label) ->
                BottomSheetDialog.Item(label, selected = value == current) {
                    prefs.edit().putString(KEY_ANC_ON_CONNECT, value).apply()
                    paintAncOnConnect()
                }
            })
            .cancel(getString(R.string.dialog_cancel)) { sheet.close() }
            .show()
    }

    companion object {
        const val KEY_HAPTICS = "haptics"
        /** On: the ANC segment waits for a strength pick. Off (default): it applies the last strength. */
        const val KEY_ANC_PICK_FIRST = "ancPickFirst"
        /** Noise mode on connect: "" = keep earbuds' mode, "last" = restore last mode, or a store mode name. */
        const val KEY_ANC_ON_CONNECT = "ancOnConnect"
        /** Last active ANC mode reported by the earbuds, restored when [KEY_ANC_ON_CONNECT] is "last". */
        const val KEY_LAST_ANC_MODE = "lastAncMode"
        const val KEY_CONNECT_POPUP = "connectPopup"
        const val KEY_DEV_TOOLS_BUTTON = "devToolsButton"
    }
}
