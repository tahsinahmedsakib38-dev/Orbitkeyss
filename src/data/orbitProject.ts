export interface ProjectFile {
  path: string;
  originalAttachment?: string;
  status: 'verified' | 'fixed' | 'added';
  note: string;
  content: string;
}

export interface AuditItem {
  id: string;
  severity: 'critical' | 'improvement' | 'passed';
  target: string;
  summary: string;
  resolution: string;
}

export const AUDIT_ITEMS: AuditItem[] = [
  {
    id: 'missing-method-xml',
    severity: 'critical',
    target: 'app/src/main/res/xml/method.xml',
    summary: 'AndroidManifest.xml referenced @xml/method, but method.xml was missing from the uploaded files.',
    resolution: 'Created app/src/main/res/xml/method.xml declaring OrbitIME input-method metadata and settingsActivity.',
  },
  {
    id: 'null-safety-ime',
    severity: 'improvement',
    target: 'app/src/main/java/com/orbit/keyboard/OrbitIME.kt',
    summary: 'currentInputEditorInfo and lateinit kv could throw a NullPointerException or UninitializedPropertyAccessException.',
    resolution: 'Added safe null-guard on currentInputEditorInfo in enter() and ::kv.isInitialized check in onStartInputView().',
  },
  {
    id: 'null-safety-view',
    severity: 'improvement',
    target: 'app/src/main/java/com/orbit/keyboard/KeyboardView.kt',
    summary: 'Double-bang operator (!!) on SharedPreferences style lookup risked a crash on corrupted prefs.',
    resolution: 'Replaced !! with safe Elvis fallback (?: "glass").',
  },
  {
    id: 'duplicate-strings',
    severity: 'improvement',
    target: 'app/src/main/res/values/strings.xml',
    summary: 'strings_ddeb4f9d.xml was attached twice in the source upload.',
    resolution: 'Deduplicated into a single clean app/src/main/res/values/strings.xml resource file.',
  },
  {
    id: 'workflow-hardening',
    severity: 'passed',
    target: '.github/workflows/build.yml',
    summary: 'GitHub Actions workflow uses JDK 17, setup-android@v3, Gradle 8.7, and assembleDebug without requiring gradlew.',
    resolution: 'Added explicit permissions and if-no-files-found: error on artifact upload for reliable APK builds.',
  },
  {
    id: 'gradle-agp-alignment',
    severity: 'passed',
    target: 'build.gradle.kts · app/build.gradle.kts · settings.gradle.kts',
    summary: 'AGP 8.5.2, Kotlin 1.9.24, Gradle 8.7, Java 17, compileSdk 34, and minSdk 24 are mutually compatible.',
    resolution: 'Mapped all Gradle and source files into standard Android project directories.',
  },
];

export const PROJECT_FILES: ProjectFile[] = [
  {
    path: '.github/workflows/build.yml',
    originalAttachment: 'build_0a75a803.yml',
    status: 'fixed',
    note: 'Hardened permissions and artifact verification for automatic APK builds.',
    content: `name: Build APK

on:
  push:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Set up Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.7

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: OrbitKeyboard-APK
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`,
  },
  {
    path: '.gitignore',
    status: 'added',
    note: 'Standard Android/Gradle ignore rules to keep builds and local IDE files out of Git.',
    content: `.gradle/
build/
app/build/
local.properties
.idea/
*.iml
.DS_Store
captures/
`,
  },
  {
    path: 'README.md',
    originalAttachment: 'README_7a10a9de.md',
    status: 'verified',
    note: 'Placed at repository root.',
    content: `# Orbit বাংলা কিবোর্ড
1. Android Studio (Koala+) এ \`OrbitKeyboard\` ফোল্ডার Open করুন, Gradle Sync হতে দিন।
2. Build > Build APK(s) → app-debug.apk ফোনে ইন্সটল করুন (Unknown sources চালু রেখে)।
3. অ্যাপ খুলে "কিবোর্ড চালু করুন" → Orbit বাংলা অন করুন, তারপর "কিবোর্ড সিলেক্ট করুন"।
ঐচ্ছিক: Mukto/Atma ফন্ট \`app/src/main/assets/fonts/bn.ttf\` নামে রাখলে বাংলা কী-তে ব্যবহার হবে।
কিবোর্ডে 🌐 চাপলে English ⇄ জাতীয় ক্লাসিক (বাংলা) বদলাবে; ⇧ ডাবল-ট্যাপে Caps Lock।

## কম্পিউটার ছাড়া (শুধু ফোনে) APK বানানো
GitHub-এ নতুন repository খুলে এই ফোল্ডারের সব ফাইল (লুকানো \`.github\` ফোল্ডারসহ) আপলোড করুন।
Actions ট্যাবে "Build APK" শেষ হলে Artifacts থেকে OrbitKeyboard-APK নামিয়ে ইন্সটল করুন।
`,
  },
  {
    path: 'build.gradle.kts',
    originalAttachment: 'build.gradle_48f7c9d1.kts',
    status: 'verified',
    note: 'Root Gradle build configuration (AGP 8.5.2, Kotlin 1.9.24).',
    content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`,
  },
  {
    path: 'settings.gradle.kts',
    originalAttachment: 'settings.gradle_1502d312.kts',
    status: 'verified',
    note: 'Plugin and dependency repositories configured for :app module.',
    content: `pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "OrbitKeyboard"
include(":app")
`,
  },
  {
    path: 'gradle.properties',
    originalAttachment: 'gradle_67a9a28e.properties',
    status: 'verified',
    note: 'JVM heap and AndroidX settings.',
    content: `org.gradle.jvmargs=-Xmx2g
android.useAndroidX=true
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    originalAttachment: 'gradle-wrapper_efa4245a.properties',
    status: 'verified',
    note: 'Placed inside gradle/wrapper/ for Android Studio compatibility.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.7-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'app/build.gradle.kts',
    originalAttachment: 'build.gradle_5ca8b225.kts',
    status: 'verified',
    note: 'App module Gradle config (compileSdk 34, minSdk 24, JVM 17).',
    content: `plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
    namespace = "com.orbit.keyboard"
    compileSdk = 34
    defaultConfig { applicationId = "com.orbit.keyboard"; minSdk = 24; targetSdk = 34; versionCode = 1; versionName = "1.0" }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    buildTypes { release { isMinifyEnabled = false } }
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    originalAttachment: 'AndroidManifest_da741d6b.xml',
    status: 'verified',
    note: 'Declares MainActivity launcher and OrbitIME input method service.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:label="@string/app_name" android:allowBackup="true">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
        <service android:name=".OrbitIME" android:label="@string/app_name"
            android:permission="android.permission.BIND_INPUT_METHOD" android:exported="true">
            <intent-filter><action android:name="android.view.InputMethod"/></intent-filter>
            <meta-data android:name="android.view.im" android:resource="@xml/method"/>
        </service>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    originalAttachment: 'strings_ddeb4f9d.xml',
    status: 'fixed',
    note: 'Deduplicated from two identical uploaded attachments.',
    content: `<resources><string name="app_name">Orbit বাংলা</string></resources>
`,
  },
  {
    path: 'app/src/main/res/xml/method.xml',
    status: 'added',
    note: 'Added missing IME descriptor required by AndroidManifest.xml (@xml/method).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.orbit.keyboard.MainActivity" />
`,
  },
  {
    path: 'app/src/main/java/com/orbit/keyboard/MainActivity.kt',
    originalAttachment: 'MainActivity_9d3ec649.kt',
    status: 'verified',
    note: 'Settings screen and test input box.',
    content: `package com.orbit.keyboard

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.widget.*

class MainActivity : Activity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val p = getSharedPreferences("orbit", Context.MODE_PRIVATE)
        val d = resources.displayMetrics.density
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((20 * d).toInt(), (24 * d).toInt(), (20 * d).toInt(), (40 * d).toInt())
            setBackgroundColor(0xFF0B0B0D.toInt())
        }
        setContentView(ScrollView(this).apply { addView(root); setBackgroundColor(0xFF0B0B0D.toInt()) })
        fun title(t: String) = root.addView(TextView(this).apply {
            text = t; setTextColor(Color.WHITE); textSize = 17f; setPadding(0, (18 * d).toInt(), 0, (6 * d).toInt()) })
        fun btn(t: String, a: () -> Unit) = root.addView(Button(this).apply { text = t; setOnClickListener { a() } })
        fun radio(t: String, opts: List<Pair<String, String>>, key: String, def: String) {
            title(t)
            val g = RadioGroup(this)
            opts.forEach { (id, name) ->
                g.addView(RadioButton(this).apply {
                    text = name; setTextColor(Color.WHITE); tag = id
                    isChecked = p.getString(key, def) == id
                    setOnClickListener { p.edit().putString(key, id).apply() }
                })
            }
            root.addView(g)
        }
        fun toggle(t: String, key: String, def: Boolean) = root.addView(Switch(this).apply {
            text = t; setTextColor(Color.WHITE); isChecked = p.getBoolean(key, def)
            setOnCheckedChangeListener { _, v -> p.edit().putBoolean(key, v).apply() } })
        fun seek(t: String, key: String, min: Int, max: Int, def: Int) {
            val lbl = TextView(this).apply { setTextColor(Color.WHITE); setPadding(0, (12 * d).toInt(), 0, 0) }
            val cur = p.getInt(key, def)
            lbl.text = "$t: $cur"
            root.addView(lbl)
            root.addView(SeekBar(this).apply {
                this.max = max - min; progress = cur - min
                setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                    override fun onProgressChanged(s: SeekBar?, v: Int, u: Boolean) {
                        p.edit().putInt(key, v + min).apply(); lbl.text = "$t: \${v + min}" }
                    override fun onStartTrackingTouch(s: SeekBar?) {}
                    override fun onStopTrackingTouch(s: SeekBar?) {}
                })
            })
        }

        title("Orbit বাংলা কিবোর্ড")
        btn("১) কিবোর্ড চালু করুন") { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) }
        btn("২) কিবোর্ড সিলেক্ট করুন") {
            (getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager).showInputMethodPicker() }
        root.addView(EditText(this).apply {
            hint = "এখানে টাইপ করে টেস্ট করুন"; setTextColor(Color.WHITE); setHintTextColor(Color.GRAY) })
        radio("Theme", Themes.all.map { it.id to it.name }, "theme", "orbit")
        radio("Key Caps", listOf("solid" to "Solid", "glass" to "Glass", "float" to "Float"), "style", "glass")
        toggle("Key Borders", "borders", true)
        seek("Key Corner Radius (dp)", "radius", 0, 28, 15)
        seek("Key Fill Opacity (%)", "opacity", 5, 100, 28)
        toggle("Show Key Hints", "hints", true)
        seek("Key Label Scale (%)", "scale", 70, 140, 100)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/orbit/keyboard/OrbitIME.kt',
    originalAttachment: 'OrbitIME_72e5b160.kt',
    status: 'fixed',
    note: 'Added null safety for currentInputEditorInfo and lateinit KeyboardView check.',
    content: `package com.orbit.keyboard

import android.inputmethodservice.InputMethodService
import android.view.View
import android.view.inputmethod.EditorInfo

class OrbitIME : InputMethodService() {
    private lateinit var kv: KeyboardView
    override fun onCreateInputView(): View { kv = KeyboardView(this); return kv }
    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        if (::kv.isInitialized) kv.reload()
    }
    fun commit(s: String) { currentInputConnection?.commitText(s, 1) }
    fun del() {
        val ic = currentInputConnection ?: return
        val sel = ic.getSelectedText(0)
        if (!sel.isNullOrEmpty()) ic.commitText("", 1) else ic.deleteSurroundingText(1, 0)
    }
    fun enter() {
        val ei = currentInputEditorInfo ?: run { commit("\\n"); return }
        val a = ei.imeOptions and EditorInfo.IME_MASK_ACTION
        val noAction = ei.imeOptions and EditorInfo.IME_FLAG_NO_ENTER_ACTION != 0
        if (!noAction && a != EditorInfo.IME_ACTION_NONE && a != EditorInfo.IME_ACTION_UNSPECIFIED)
            currentInputConnection?.performEditorAction(a) else commit("\\n")
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/orbit/keyboard/KeyboardView.kt',
    originalAttachment: 'KeyboardView_b76ef393.kt',
    status: 'fixed',
    note: 'Replaced unsafe !! operator on style preference with safe fallback.',
    content: `package com.orbit.keyboard

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.*
import android.os.Handler
import android.os.Looper
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.inputmethod.InputMethodManager

class KeyboardView(private val ime: OrbitIME) : View(ime) {
    companion object {
        const val SHIFT = -1; const val DEL = -2; const val ENTER = -3; const val SYM = -4
        const val LANG = -5; const val SPACE = -6; const val BLANK = -7
    }
    private class Cell(val key: Key, val r: RectF, val row: Int, val col: Int)

    private val prefs = ime.getSharedPreferences("orbit", Context.MODE_PRIVATE)
    private val d = resources.displayMetrics.density
    private fun dp(v: Float) = v * d
    private val toolbarH = dp(40f)
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG)
    private val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = dp(1f) }
    private val text = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
    private val handler = Handler(Looper.getMainLooper())
    private val pressed = HashMap<Int, Int>()
    private var cells = listOf<Cell>()
    private var rows = listOf<List<Key>>()

    private var th = Themes.all[0]
    private var style = "glass"; private var borders = true; private var radius = 15f
    private var opacity = 28; private var scale = 100; private var hints = true
    private var bangla = false; private var sym = false
    private var shifted = false; private var caps = false; private var lastShift = 0L
    private var bnFace: Typeface? = null

    init {
        setLayerType(LAYER_TYPE_SOFTWARE, null)
        bnFace = try { Typeface.createFromAsset(ime.assets, "fonts/bn.ttf") } catch (e: Exception) { null }
        reload()
    }

    fun reload() {
        th = Themes.get(prefs.getString("theme", "orbit"))
        style = prefs.getString("style", "glass") ?: "glass"
        borders = prefs.getBoolean("borders", true)
        radius = prefs.getInt("radius", 15).toFloat()
        opacity = prefs.getInt("opacity", 28)
        scale = prefs.getInt("scale", 100)
        hints = prefs.getBoolean("hints", true)
        bangla = prefs.getBoolean("bangla", false)
        sym = false; shifted = false; caps = false
        rebuild()
    }

    private fun rebuild() {
        rows = Layouts.get(bangla, sym)
        if (width > 0) layout()
        invalidate()
    }

    override fun onMeasure(w: Int, h: Int) {
        setMeasuredDimension(MeasureSpec.getSize(w), (toolbarH + dp(4 * 54f + 10f)).toInt())
    }
    override fun onSizeChanged(w: Int, h: Int, ow: Int, oh: Int) { layout() }

    private fun layout() {
        val gap = dp(4f)
        val rowH = (height - toolbarH - dp(6f)) / rows.size
        val list = ArrayList<Cell>()
        rows.forEachIndexed { r, row ->
            val total = row.sumOf { it.w.toDouble() }.toFloat()
            val unit = (width - gap * (row.size + 1)) / total
            var x = gap
            row.forEachIndexed { c, k ->
                val kw = unit * k.w
                val top = toolbarH + r * rowH
                list.add(Cell(k, RectF(x, top + gap / 2, x + kw, top + rowH - gap / 2), r, c))
                x += kw + gap
            }
        }
        cells = list
    }

    private fun mix(a: Int, b: Int, t: Float): Int {
        fun m(x: Int, y: Int) = (x + (y - x) * t).toInt()
        return Color.argb(255, m(Color.red(a), Color.red(b)), m(Color.green(a), Color.green(b)), m(Color.blue(a), Color.blue(b)))
    }
    private fun lum(c: Int) = (0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)) / 255

    private fun label(k: Key): String = when (k.code) {
        SHIFT -> if (caps) "⇪" else "⇧"
        DEL -> "⌫"; ENTER -> "⏎"; LANG -> "🌐"
        SYM -> if (sym) (if (bangla) "ক খ" else "ABC") else (if (bangla) "?১২৩" else "?123")
        SPACE -> if (bangla) "◄ জাতীয় ক্লাসিক ►" else "◄ English ►"
        else -> if (shifted) k.s else k.n
    }

    override fun onDraw(c: Canvas) {
        c.drawColor(th.bg)
        text.typeface = Typeface.DEFAULT; text.color = th.text; text.textSize = dp(20f)
        val ty = toolbarH / 2 - (text.descent() + text.ascent()) / 2
        c.drawText("›", dp(24f), ty, text)
        listOf("⌨", "🎨", "📋").forEachIndexed { i, s -> c.drawText(s, width - dp(22f) - i * dp(44f), ty, text) }

        cells.forEachIndexed { idx, cell ->
            val k = cell.key
            if (k.code == BLANK && k.n.isEmpty() && k.w == 0.5f) return@forEachIndexed
            if (k.code == BLANK && k.w == 1.5f) return@forEachIndexed
            val special = k.code < 0 && k.code != BLANK
            var col = if (special) th.special else th.keys[(cell.row * 5 + cell.col * 3 + cell.row * cell.col) % th.keys.size]
            if (k.code == ENTER) col = mix(th.special, 0xFFD02419.toInt(), 0.35f)
            if (pressed.containsValue(idx)) col = mix(col, Color.WHITE, 0.3f)
            val rad = dp(radius)
            fill.clearShadowLayer(); fill.style = Paint.Style.FILL
            fill.color = col
            if (style == "glass") fill.alpha = (opacity * 255 / 100).coerceIn(30, 255)
            if (style == "float") fill.setShadowLayer(dp(4f), 0f, dp(2f), 0x77000000)
            c.drawRoundRect(cell.r, rad, rad, fill)
            fill.clearShadowLayer()
            if (borders) {
                stroke.color = if (style == "glass") 0x66FFFFFF else 0x33000000
                c.drawRoundRect(cell.r, rad, rad, stroke)
            }
            val dark = lum(col) > 0.6 && style != "glass"
            val fg = if (dark) 0xFF1A1A1A.toInt() else th.text
            val s = label(k)
            text.color = fg
            text.typeface = if (s.isNotEmpty() && s[0].code in 0x0980..0x09FF) (bnFace ?: Typeface.DEFAULT) else Typeface.DEFAULT
            text.textSize = dp(if (k.code == SPACE) 14f else if (s.length > 1) 15f else 22f) * scale / 100f
            if (k.code == LANG || k.code == DEL || k.code == ENTER || k.code == SHIFT) text.textSize = dp(22f)
            c.drawText(s, cell.r.centerX(), cell.r.centerY() - (text.descent() + text.ascent()) / 2, text)
            if (hints && k.h.isNotEmpty() && !shifted && k.code == 0) {
                text.textSize = dp(10f); text.color = if (dark) 0xFF444444.toInt() else th.hint
                text.textAlign = Paint.Align.RIGHT
                c.drawText(k.h, cell.r.right - dp(6f), cell.r.top + dp(13f), text)
                text.textAlign = Paint.Align.CENTER
            }
        }
    }

    private fun hit(x: Float, y: Float): Int {
        val g = dp(3f)
        return cells.indexOfFirst { !(it.key.code == BLANK) && x >= it.r.left - g && x <= it.r.right + g && y >= it.r.top - g && y <= it.r.bottom + g }
    }

    private val repeat = object : Runnable { override fun run() { ime.del(); handler.postDelayed(this, 50) } }

    override fun onTouchEvent(e: MotionEvent): Boolean {
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN, MotionEvent.ACTION_POINTER_DOWN -> {
                val i = e.actionIndex; val x = e.getX(i); val y = e.getY(i)
                if (y < toolbarH) { toolbar(x); return true }
                val idx = hit(x, y)
                if (idx >= 0) {
                    performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
                    pressed[e.getPointerId(i)] = idx
                    if (cells[idx].key.code == DEL) { ime.del(); handler.postDelayed(repeat, 400) }
                    invalidate()
                }
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_POINTER_UP -> {
                val idx = pressed.remove(e.getPointerId(e.actionIndex))
                handler.removeCallbacks(repeat)
                if (idx != null) { if (cells[idx].key.code != DEL) fire(cells[idx].key); invalidate() }
            }
            MotionEvent.ACTION_CANCEL -> { pressed.clear(); handler.removeCallbacks(repeat); invalidate() }
        }
        return true
    }

    private fun toolbar(x: Float) {
        if (x < dp(48f)) { ime.requestHideSelf(0); return }
        when (((width - x) / dp(44f)).toInt()) {
            0 -> (ime.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager).showInputMethodPicker()
            1 -> ime.startActivity(Intent(ime, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            2 -> {
                val cb = ime.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cb.primaryClip?.getItemAt(0)?.coerceToText(ime)?.let { ime.commit(it.toString()) }
            }
        }
    }

    private fun fire(k: Key) {
        when (k.code) {
            0 -> { ime.commit(if (shifted) k.s else k.n); if (shifted && !caps) { shifted = false } }
            SPACE -> ime.commit(" ")
            ENTER -> ime.enter()
            SHIFT -> {
                val now = System.currentTimeMillis()
                if (now - lastShift < 350) { caps = true; shifted = true }
                else if (caps) { caps = false; shifted = false } else shifted = !shifted
                lastShift = now
            }
            SYM -> { sym = !sym; rebuild() }
            LANG -> { bangla = !bangla; prefs.edit().putBoolean("bangla", bangla).apply(); shifted = false; caps = false; sym = false; rebuild() }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/orbit/keyboard/Layouts.kt',
    originalAttachment: 'Layouts_bd2f10b3.kt',
    status: 'verified',
    note: 'English QWERTY, Jatiya Classic Bangla, and Symbol layouts.',
    content: `package com.orbit.keyboard

class Key(val n: String, val s: String = n.uppercase(), val h: String = "",
          val code: Int = 0, val w: Float = 1f)

object Layouts {
    private fun en(n: String, h: String = "") = Key(n, n.uppercase(), h)
    private fun bn(n: String, s: String) = Key(n, s, s)
    private fun pad() = Key("", "", "", KeyboardView.BLANK, 0.5f)
    private fun sp(code: Int, w: Float = 1f, label: String = "") = Key(label, label, "", code, w)

    fun get(bangla: Boolean, sym: Boolean): List<List<Key>> {
        val dot = if (bangla) Key("।", "।") else Key(".", ".")
        val bottom = listOf(
            sp(KeyboardView.SYM, 1.3f), sp(KeyboardView.LANG), Key(",", ","),
            sp(KeyboardView.SPACE, 4f), dot, sp(KeyboardView.ENTER, 1.3f))
        if (sym) {
            val digits = if (bangla) "১২৩৪৫৬৭৮৯০" else "1234567890"
            return listOf(
                digits.map { Key(it.toString(), it.toString()) },
                "@#\$%&-+()".map { Key(it.toString(), it.toString()) },
                listOf(sp(KeyboardView.BLANK, 1.5f)) +
                    "*\\"':;!?".map { Key(it.toString(), it.toString()) } + sp(KeyboardView.DEL, 1.5f),
                bottom)
        }
        return if (bangla) listOf(
            listOf(bn("ঙ","ং"), bn("য","য়"), bn("ড","ঢ"), bn("প","ফ"), bn("ট","ঠ"),
                   bn("চ","ছ"), bn("জ","ঝ"), bn("হ","ঞ"), bn("গ","ঘ"), bn("ড়","ঢ়")),
            listOf(bn("ৃ","ঋ"), bn("ু","ূ"), bn("ি","ী"), bn("ব","ভ"), bn("্","।"),
                   bn("া","অ"), bn("ক","খ"), bn("ত","থ"), bn("দ","ধ")),
            listOf(sp(KeyboardView.SHIFT, 1.5f), bn("ঁ","ঃ"), bn("ো","ৌ"), bn("ে","ৈ"),
                   bn("র","ল"), bn("ন","ণ"), bn("স","ষ"), bn("ম","শ"), sp(KeyboardView.DEL, 1.5f)),
            bottom)
        else listOf(
            listOf(en("q","1"), en("w","2"), en("e","3"), en("r","4"), en("t","5"),
                   en("y","6"), en("u","7"), en("i","8"), en("o","9"), en("p","0")),
            listOf(pad(), en("a","@"), en("s","#"), en("d","&"), en("f","*"), en("g","-"),
                   en("h","!"), en("j","?"), en("k","("), en("l",")"), pad()),
            listOf(sp(KeyboardView.SHIFT, 1.5f), en("z"), en("x"), en("c"), en("v"),
                   en("b"), en("n"), en("m"), sp(KeyboardView.DEL, 1.5f)),
            bottom)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/orbit/keyboard/Theme.kt',
    originalAttachment: 'Theme_7abc949f.kt',
    status: 'verified',
    note: 'Defines Orbit, Slate, AMOLED purple, and Jatiya Light color themes.',
    content: `package com.orbit.keyboard

class Theme(val id: String, val name: String, val bg: Int, val keys: IntArray,
            val special: Int, val text: Int, val hint: Int)

object Themes {
    val all = listOf(
        Theme("orbit", "Orbit", 0xFF1A1B1E.toInt(),
            intArrayOf(0xFF6E7075.toInt(), 0xFFA3A5A9.toInt(), 0xFF4B4D52.toInt(), 0xFFD02419.toInt(), 0xFF8A8C90.toInt(), 0xFF35373B.toInt()),
            0xFF3A3C41.toInt(), 0xFFF2F2F2.toInt(), 0xFFC9CACD.toInt()),
        Theme("slate", "Slate", 0xFF0F1013.toInt(), intArrayOf(0xFF2A2C31.toInt()),
            0xFF1E2024.toInt(), 0xFFFFFFFF.toInt(), 0xFF9A9CA3.toInt()),
        Theme("amoled", "AMOLED purple", 0xFF000000.toInt(), intArrayOf(0xFF241A3D.toInt(), 0xFF2E2150.toInt()),
            0xFF150F26.toInt(), 0xFFE4D7FF.toInt(), 0xFFA18CD6.toInt()),
        Theme("light", "Jatiya Light", 0xFFA9ABA9.toInt(), intArrayOf(0xFFC4C6C4.toInt()),
            0xFFB3B5B3.toInt(), 0xFF1E1E1E.toInt(), 0xFF555555.toInt())
    )
    fun get(id: String?) = all.firstOrNull { it.id == id } ?: all[0]
}
`,
  },
];
