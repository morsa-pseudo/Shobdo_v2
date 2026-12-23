package com.spizganed.quickbuds.ui

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Paint
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.spizganed.quickbuds.R

/**
 * Theme & colors: the style (Material / Classic / Nothing / Glass), the three built-in presets as preview tiles, then the
 * custom presets (at most 3) as rows, then "New preset". Tapping a tile or a row applies that
 * preset at once; the pencil opens [PresetEditActivity].
 */
class ThemeActivity : Activity() {

    private lateinit var root: LinearLayout

    /** The built-in accent picker is open; kept across the recreate() a commit triggers. */
    private var accentOpen = false

    /** The active built-in tile, repainted live while the accent picker drags. */
    private var activeTile: PalettePreviewView? = null

    /** The selected tile or preset row, outlined by [selection] (slides, also across the recreate() a pick triggers). */
    private lateinit var selection: SelectionSlider
    private var selTarget: View? = null
    private var shownCustom: List<Palette>? = null
    private var selRadius = SettingRowFactory.SPLIT_RADIUS

    override fun onCreate(savedInstanceState: Bundle?) {
        ThemeRes.select(this)
        super.onCreate(savedInstanceState)
        accentOpen = savedInstanceState?.getBoolean(KEY_ACCENT_OPEN) ?: false
        root = SettingRowFactory.screen(this)
        setContentView(ScrollView(this).apply {
            setBackgroundColor(ThemeRes.color(this@ThemeActivity, R.attr.appColorBg))
            addView(root)
        })
    }

    override fun onSaveInstanceState(out: Bundle) {
        super.onSaveInstanceState(out)
        out.putBoolean(KEY_ACCENT_OPEN, accentOpen)
    }

    /** Rebuilt on every resume: the editor may have renamed, added or deleted a preset. */
    override fun onResume() {
        super.onResume()
        if (!isFinishing) build()
    }

    private fun apply(id: String, v: View) {
        if (id == PaletteStore.activeId(this)) return
        Haptics.commit(v)
        PaletteStore.setActive(this, id)
        ThemeRes.recreateFaded(this)
    }

    private fun build() {
        val dp = { v: Float -> ThemeRes.dp(this, v) }
        val p = ThemeRes.palette(this)
        val activeId = PaletteStore.activeId(this)
        root.removeAllViews()
        activeTile = null
        selTarget = null
        if (!::selection.isInitialized) selection = SelectionSlider(root, "theme")
        root.addView(SettingRowFactory.title(this, R.string.theme_title))

        // --- Style: Expressive (Material Design 3 Expressive) or Pixel art (dot matrix), for the app and the widgets ---
        // Listed in that order; order maps a segment to the stored style index.
        val order = intArrayOf(2, 1)
        root.addView(SettingRowFactory.sectionLabel(this, R.string.widget_style_title))
        root.addView(AncSegmentedView(this, listOf(getString(R.string.widget_style_material),
            getString(R.string.widget_style_nothing))).apply {
            selected = order.indexOf(ThemeRes.style(this@ThemeActivity)).coerceAtLeast(0)
            // Its name, for accessibility and for adb tests that look the control up.
            contentDescription = getString(R.string.widget_style_title)
            onSegmentTapped = { i ->
                if (i != selected) {
                    // The pill slides first, then the screen is rebuilt in the new style.
                    selected = i
                    ThemeRes.setStyle(this@ThemeActivity, order[i])
                    postDelayed({ ThemeRes.recreateFaded(this@ThemeActivity) }, 260)
                }
            }
        })

        // --- Where the colours come from: the wallpaper (Android 12+) or a chosen accent colour (Palette removed) ---
        val wallpaperOk = PaletteStore.wallpaperSupported()
        val sources = if (wallpaperOk) intArrayOf(0, 1) else intArrayOf(1)
        val isWallpaper = PaletteStore.wallpaper(this)
        val mode = if (isWallpaper) 0 else 1
        if (wallpaperOk) {
            root.addView(SettingRowFactory.sectionLabel(this, R.string.theme_colors_title))
            root.addView(AncSegmentedView(this, sources.map {
                getString(if (it == 0) R.string.colors_wallpaper else R.string.colors_accent)
            }).apply {
                selected = sources.indexOf(mode)
                contentDescription = getString(R.string.theme_colors_title)
                onSegmentTapped = { i ->
                    if (i != selected) {
                        selected = i
                        Haptics.commit(this)
                        when (sources[i]) {
                            0 -> PaletteStore.setWallpaper(this@ThemeActivity, true)
                            else -> {
                                PaletteStore.setWallpaper(this@ThemeActivity, false)
                                if (!ThemeRes.palette(this@ThemeActivity).builtIn) {
                                    PaletteStore.setActive(this@ThemeActivity, PaletteStore.DARK)
                                }
                            }
                        }
                        postDelayed({ ThemeRes.recreateFaded(this@ThemeActivity) }, 260)
                    }
                }
            })
        }

        // Theme base selector (OLED Black / Classic Dark / Light)
        val ids = PaletteStore.builtInIds()
        root.addView(SettingRowFactory.sectionLabel(this, R.string.theme_builtin))
        root.addView(AncSegmentedView(this, ids.map { PaletteStore.builtIn(this, it).name }).apply {
            selected = ids.indexOf(activeId)
            contentDescription = getString(R.string.theme_builtin)
            onSegmentTapped = { i ->
                if (i != selected) {
                    selected = i
                    val id = ids[i]
                    Haptics.commit(this)
                    if (PaletteStore.auto(this@ThemeActivity)) PaletteStore.setAuto(this@ThemeActivity, false)
                    PaletteStore.setActive(this@ThemeActivity, id)
                    postDelayed({ ThemeRes.recreateFaded(this@ThemeActivity) }, 260)
                }
            }
        })

        // --- Match system: White in light mode, a dark built-in in dark mode ---
        val autoSwitch = SettingRowFactory.buildSwitch(this, PaletteStore.auto(this))
        autoSwitch.setOnCheckedChangeListener { v, on -> PaletteStore.setAuto(this, on); v.postDelayed({ ThemeRes.recreateFaded(this@ThemeActivity) }, 260) }
        val autoRow = SettingRowFactory.build(this, 0, R.string.theme_auto, 0, autoSwitch) { autoSwitch.performClick() }
        SettingRowFactory.subtitle(this, autoRow).text =
            getString(R.string.theme_auto_sub, ThemeRes.builtInName(this, PaletteStore.WHITE),
                ThemeRes.builtInName(this, PaletteStore.autoDark(this)))
        root.addView(SettingRowFactory.card(this).apply {
            (layoutParams as LinearLayout.LayoutParams).topMargin = dp(18f)
            addView(autoRow)
        })

        // --- Expressive Accent Color Swatches (12 curated options) ---
        val active = ThemeRes.palette(this)
        val presetColors = if (active.isLight) {
            listOf(
                0xFF3B67B0.toInt(), 0xFF1D62D4.toInt(), 0xFF4C5FD5.toInt(), 0xFF7048E8.toInt(),
                0xFF9C36B5.toInt(), 0xFFC2255C.toInt(), 0xFFD93848.toInt(), 0xFFD9480F.toInt(),
                0xFFC27803.toInt(), 0xFF0F8A5F.toInt(), 0xFF0C8599.toInt(), 0xFF495057.toInt()
            )
        } else {
            listOf(
                0xFFA8C7FA.toInt(), 0xFF6FA8FF.toInt(), 0xFF9AA8FF.toInt(), 0xFFC5B0FF.toInt(),
                0xFFE5A9F5.toInt(), 0xFFFFAEC0.toInt(), 0xFFFF6B74.toInt(), 0xFFFFB49A.toInt(),
                0xFFFFD180.toInt(), 0xFF8CE2B5.toInt(), 0xFF7BD8E0.toInt(), 0xFFC4C7CE.toInt()
            )
        }
        root.addView(SettingRowFactory.sectionLabel(this, R.string.theme_accent))
        val swatchCard = SettingRowFactory.card(this).apply {
            setPadding(dp(14f), dp(14f), dp(14f), dp(14f))
        }
        val rows = listOf(presetColors.subList(0, 6), presetColors.subList(6, 12))
        rows.forEachIndexed { rIdx, group ->
            val rowLayout = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { if (rIdx > 0) topMargin = dp(12f) }
            }
            group.forEach { color ->
                val isSelected = !isWallpaper && active.accent == color
                val cell = FrameLayout(this).apply {
                    layoutParams = LinearLayout.LayoutParams(0, dp(42f), 1f)
                    isClickable = true
                    isFocusable = true
                    background = ThemeRes.ripple(this@ThemeActivity)
                    setOnClickListener {
                        Haptics.commit(this)
                        if (PaletteStore.wallpaper(this@ThemeActivity)) {
                            PaletteStore.setWallpaper(this@ThemeActivity, false)
                        }
                        val targetId = if (active.builtIn) active.id else PaletteStore.DARK
                        PaletteStore.setAccentOverride(this@ThemeActivity, targetId, color)
                        postDelayed({ ThemeRes.recreateFaded(this@ThemeActivity) }, 120)
                    }
                    addView(View(this@ThemeActivity).apply {
                        val size = dp(30f)
                        layoutParams = FrameLayout.LayoutParams(size, size, Gravity.CENTER)
                        background = android.graphics.drawable.GradientDrawable().apply {
                            shape = android.graphics.drawable.GradientDrawable.OVAL
                            setColor(color)
                            if (isSelected) {
                                setStroke(dp(3f), p.text)
                            } else {
                                setStroke(dp(1f), Palette.withAlpha(p.outline, 0.55f))
                            }
                        }
                    })
                }
                rowLayout.addView(cell)
            }
            swatchCard.addView(rowLayout)
        }
        root.addView(swatchCard)

        // --- Custom accent picker accordion (when not using wallpaper colours) ---
        if (!isWallpaper && active.builtIn) {
            val accentCard = SettingRowFactory.card(this).apply {
                (layoutParams as LinearLayout.LayoutParams).topMargin = dp(14f)
            }
            val swatch = ColorPickerView.Swatch(this, active.accent, p.outline)
            val chevron = ImageView(this).apply {
                layoutParams = LinearLayout.LayoutParams(dp(22f), dp(22f))
                setImageDrawable(ThemeRes.tint(
                    this@ThemeActivity, if (accentOpen) R.drawable.ic_chevron_down else R.drawable.ic_chevron_right, p.accent
                ))
            }
            lateinit var sub: TextView
            var picker: ColorPickerView? = null
            fun newPicker() = ColorPickerView(
                this, active.accent, "accent:${active.id}",
                onChange = { c ->
                    swatch.color = c
                    sub.text = getString(R.string.theme_accent_sub, active.name, ColorPickerView.hex(c))
                    activeTile?.palette = active.copy(accent = c)
                },
                onCommit = { c, v ->
                    Haptics.commit(v)
                    PaletteStore.setAccentOverride(this, active.id, c)
                    v.post { ThemeRes.recreateFaded(this) }
                }
            ).apply { setPadding(dp(16f), dp(4f), dp(16f), dp(16f)) }
            val row = SettingRowFactory.build(
                this, 0, R.string.theme_accent, R.string.theme_accent_row_sub, chevron, leading = swatch, minHeightDp = 54f
            ) {
                accentOpen = !accentOpen
                chevron.setImageDrawable(ThemeRes.tint(
                    this@ThemeActivity, if (accentOpen) R.drawable.ic_chevron_down else R.drawable.ic_chevron_right, p.accent
                ))
                if (accentOpen) {
                    val pk = newPicker().also { picker = it }
                    accentCard.background = ThemeRes.card(this@ThemeActivity, fill = p.expanded)
                    accentCard.addView(pk)
                    Motion.slide(pk, open = true)
                } else picker?.let { pk ->
                    picker = null
                    Motion.slide(pk, open = false) {
                        accentCard.removeView(pk)
                        accentCard.background = ThemeRes.card(this@ThemeActivity)
                    }
                }
            }
            sub = SettingRowFactory.subtitle(this, row)
            sub.text = getString(R.string.theme_accent_sub, active.name, ColorPickerView.hex(active.accent))
            accentCard.addView(row)
            if (accentOpen) {
                picker = newPicker()
                accentCard.background = ThemeRes.card(this, fill = p.expanded)
                accentCard.addView(picker)
            }
            root.addView(accentCard)
        }

        selection.moveTo(selTarget, p.accent, selRadius)
    }

    /** "Starts from the current theme": a copy of the active preset's colours, then its editor. */
    private fun createPreset() {
        val used = PaletteStore.custom(this).map { it.name }.toSet()
        val name = (1..9).map { getString(R.string.theme_new_name, it) }.first { it !in used }
        val preset = ThemeRes.palette(this).copy(id = "c${System.currentTimeMillis()}", name = name, builtIn = false)
        if (PaletteStore.saveCustom(this, preset)) edit(preset.id)
    }

    private fun edit(id: String) {
        startActivity(Intent(this, PresetEditActivity::class.java).putExtra(PresetEditActivity.EXTRA_ID, id))
    }

    private companion object {
        const val KEY_ACCENT_OPEN = "accentOpen"
    }

    /**
     * 3x2 grid of a preset's six colours, 42dp wide, each dot outlined so dark dots stay visible.
     * Dot style: six 7-cell discs a cell apart ([DotArt.disc]).
     */
    private class SwatchGrid(context: Context, private val preset: Palette) : View(context) {
        private val nothing = ThemeRes.nothing(context)
        private val fill = Paint(Paint.ANTI_ALIAS_FLAG)
        private val ring = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = ThemeRes.dp(context, 1f).toFloat()
            color = ThemeRes.palette(context).outline
        }

        override fun onMeasure(w: Int, h: Int) = if (nothing) {
            val pitch = DotArt.pitchPx(context).toInt()
            setMeasuredDimension(pitch * (3 * DISC + 2), pitch * (2 * DISC + 1))
        } else setMeasuredDimension(ThemeRes.dp(context, 42f), ThemeRes.dp(context, 28f))

        override fun onDraw(c: Canvas) {
            if (nothing) {
                val bg = ThemeRes.palette(context).background
                DotArt.draw(context, c, width, height) { dc ->
                    preset.tokens.forEachIndexed { i, color ->
                        // No outline, except on a colour that would vanish into the screen.
                        val edge = if (Palette.contrast(color, bg) < 1.5) ring.color else color
                        DotArt.disc(context, dc, (i % 3) * (DISC + 1), (i / 3) * (DISC + 1), DISC, color, edge)
                    }
                }
                return
            }
            val cell = width / 3f
            val r = cell / 2 - ThemeRes.dp(context, 1.5f)
            preset.tokens.forEachIndexed { i, color ->
                val cx = cell * (i % 3) + cell / 2
                val cy = cell * (i / 3) + cell / 2
                fill.color = color
                c.drawCircle(cx, cy, r, fill)
                c.drawCircle(cx, cy, r, ring)
            }
        }

        private companion object { const val DISC = 7 }
    }
}
