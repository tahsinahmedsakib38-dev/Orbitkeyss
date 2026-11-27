import { useState } from 'react';
import { Delete, CornerDownLeft, Globe } from 'lucide-react';

interface KeyDef {
  n: string;
  s: string;
  h: string;
  code: number;
  w: number;
}

const SHIFT = -1;
const DEL = -2;
const ENTER = -3;
const SYM = -4;
const LANG = -5;
const SPACE = -6;
const BLANK = -7;

interface ThemeDef {
  id: string;
  name: string;
  bg: string;
  keys: string[];
  special: string;
  text: string;
  hint: string;
}

const THEMES: ThemeDef[] = [
  {
    id: 'orbit',
    name: 'Orbit',
    bg: '#1A1B1E',
    keys: ['#6E7075', '#A3A5A9', '#4B4D52', '#D02419', '#8A8C90', '#35373B'],
    special: '#3A3C41',
    text: '#F2F2F2',
    hint: '#C9CACD',
  },
  {
    id: 'slate',
    name: 'Slate',
    bg: '#0F1013',
    keys: ['#2A2C31'],
    special: '#1E2024',
    text: '#FFFFFF',
    hint: '#9A9CA3',
  },
  {
    id: 'amoled',
    name: 'AMOLED purple',
    bg: '#000000',
    keys: ['#241A3D', '#2E2150'],
    special: '#150F26',
    text: '#E4D7FF',
    hint: '#A18CD6',
  },
  {
    id: 'light',
    name: 'Jatiya Light',
    bg: '#A9ABA9',
    keys: ['#C4C6C4'],
    special: '#B3B5B3',
    text: '#1E1E1E',
    hint: '#555555',
  },
];

const en = (n: string, h = ''): KeyDef => ({ n, s: n.toUpperCase(), h, code: 0, w: 1 });
const bn = (n: string, s: string): KeyDef => ({ n, s, h: s, code: 0, w: 1 });
const pad = (): KeyDef => ({ n: '', s: '', h: '', code: BLANK, w: 0.5 });
const sp = (code: number, w = 1, label = ''): KeyDef => ({ n: label, s: label, h: '', code, w });

function getLayout(bangla: boolean, sym: boolean): KeyDef[][] {
  const dot = bangla ? { n: '।', s: '।', h: '', code: 0, w: 1 } : { n: '.', s: '.', h: '', code: 0, w: 1 };
  const bottom: KeyDef[] = [
    sp(SYM, 1.3),
    sp(LANG, 1),
    { n: ',', s: ',', h: '', code: 0, w: 1 },
    sp(SPACE, 4),
    dot,
    sp(ENTER, 1.3),
  ];

  if (sym) {
    const digits = bangla ? '১২৩৪৫৬৭৮৯০' : '1234567890';
    return [
      Array.from(digits).map((ch) => ({ n: ch, s: ch, h: '', code: 0, w: 1 })),
      Array.from('@#$%&-+()').map((ch) => ({ n: ch, s: ch, h: '', code: 0, w: 1 })),
      [
        sp(BLANK, 1.5),
        ...Array.from('*"\':;!?').map((ch) => ({ n: ch, s: ch, h: '', code: 0, w: 1 })),
        sp(DEL, 1.5),
      ],
      bottom,
    ];
  }

  if (bangla) {
    return [
      [
        bn('ঙ', 'ং'), bn('য', 'য়'), bn('ড', 'ঢ'), bn('প', 'ফ'), bn('ট', 'ঠ'),
        bn('চ', 'ছ'), bn('জ', 'ঝ'), bn('হ', 'ঞ'), bn('গ', 'ঘ'), bn('ড়', 'ঢ়'),
      ],
      [
        bn('ৃ', 'ঋ'), bn('ু', 'ূ'), bn('ি', 'ী'), bn('ব', 'ভ'), bn('্', '।'),
        bn('া', 'অ'), bn('ক', 'খ'), bn('ত', 'থ'), bn('দ', 'ধ'),
      ],
      [
        sp(SHIFT, 1.5), bn('ঁ', 'ঃ'), bn('ো', 'ৌ'), bn('ে', 'ৈ'),
        bn('র', 'ল'), bn('ন', 'ণ'), bn('স', 'ষ'), bn('ম', 'শ'), sp(DEL, 1.5),
      ],
      bottom,
    ];
  }

  return [
    [
      en('q', '1'), en('w', '2'), en('e', '3'), en('r', '4'), en('t', '5'),
      en('y', '6'), en('u', '7'), en('i', '8'), en('o', '9'), en('p', '0'),
    ],
    [
      pad(), en('a', '@'), en('s', '#'), en('d', '&'), en('f', '*'), en('g', '-'),
      en('h', '!'), en('j', '?'), en('k', '('), en('l', ')'), pad(),
    ],
    [
      sp(SHIFT, 1.5), en('z'), en('x'), en('c'), en('v'), en('b'), en('n'), en('m'), sp(DEL, 1.5),
    ],
    bottom,
  ];
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function lumHex(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function KeyboardPreview() {
  const [themeId, setThemeId] = useState('orbit');
  const [style, setStyle] = useState<'solid' | 'glass' | 'float'>('glass');
  const [borders, setBorders] = useState(true);
  const [radius, setRadius] = useState(15);
  const [opacity, setOpacity] = useState(28);
  const [hints, setHints] = useState(true);
  const [bangla, setBangla] = useState(true);
  const [sym, setSym] = useState(false);
  const [shifted, setShifted] = useState(false);
  const [caps, setCaps] = useState(false);
  const [lastShift, setLastShift] = useState(0);
  const [typedText, setTypedText] = useState('আমার সোনার বাংলা ');

  const th = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const rows = getLayout(bangla, sym);

  const handleKeyPress = (k: KeyDef) => {
    if (k.code === BLANK) return;
    if (k.code === 0) {
      setTypedText((prev) => prev + (shifted ? k.s : k.n));
      if (shifted && !caps) {
        setShifted(false);
      }
      return;
    }
    if (k.code === SPACE) {
      setTypedText((prev) => prev + ' ');
      return;
    }
    if (k.code === ENTER) {
      setTypedText((prev) => prev + '\n');
      return;
    }
    if (k.code === DEL) {
      setTypedText((prev) => {
        const chars = Array.from(prev);
        chars.pop();
        return chars.join('');
      });
      return;
    }
    if (k.code === SHIFT) {
      const now = Date.now();
      if (now - lastShift < 350) {
        setCaps(true);
        setShifted(true);
      } else if (caps) {
        setCaps(false);
        setShifted(false);
      } else {
        setShifted((s) => !s);
      }
      setLastShift(now);
      return;
    }
    if (k.code === SYM) {
      setSym((s) => !s);
      return;
    }
    if (k.code === LANG) {
      setBangla((b) => !b);
      setShifted(false);
      setCaps(false);
      setSym(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">MainActivity.kt Preferences</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live simulation of the Kotlin settings screen and Canvas keyboard renderer.
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700">Theme</span>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setThemeId(item.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap ${
                  themeId === item.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700">Key Caps Style</span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['solid', 'glass', 'float'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStyle(mode)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  style === mode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-1">
          <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <span>Key Borders</span>
            <input
              type="checkbox"
              checked={borders}
              onChange={(e) => setBorders(e.target.checked)}
              className="h-4 w-4 accent-slate-900 rounded"
            />
          </label>
          <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <span>Show Key Hints</span>
            <input
              type="checkbox"
              checked={hints}
              onChange={(e) => setHints(e.target.checked)}
              className="h-4 w-4 accent-slate-900 rounded"
            />
          </label>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Key Corner Radius (dp)</span>
              <span className="font-mono tabular-nums text-slate-900">{radius}dp</span>
            </div>
            <input
              type="range"
              min={0}
              max={28}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Key Fill Opacity (%)</span>
              <span className="font-mono tabular-nums text-slate-900">{opacity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Interactive Keyboard Output</h3>
            <p className="text-xs text-slate-500">
              Click keys below to test English ⇄ জাতীয় ক্লাসিক (Bangla) and Symbols.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTypedText('')}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Clear Text
          </button>
        </div>

        <textarea
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
          rows={2}
          placeholder="এখানে টাইপ করে টেস্ট করুন..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
        />

        <div
          className="rounded-xl p-2.5 select-none overflow-hidden border border-slate-800"
          style={{ backgroundColor: th.bg }}
        >
          <div className="flex items-center justify-between px-2 pb-2 text-sm" style={{ color: th.text }}>
            <span className="opacity-80">›</span>
            <div className="flex items-center gap-4 text-xs opacity-80">
              <span>{bangla ? 'জাতীয় ক্লাসিক' : 'English'}</span>
              <span>·</span>
              <span>{caps ? 'Caps Lock' : shifted ? 'Shift On' : 'Normal'}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {rows.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {row.map((k, cIdx) => {
                  if (k.code === BLANK) {
                    return <div key={cIdx} style={{ flex: k.w }} />;
                  }
                  const isSpecial = k.code < 0;
                  let baseColor = isSpecial
                    ? th.special
                    : th.keys[(rIdx * 5 + cIdx * 3 + rIdx * cIdx) % th.keys.length];
                  if (k.code === ENTER) {
                    baseColor = mixHex(th.special, '#D02419', 0.35);
                  }
                  const alpha = style === 'glass' ? Math.max(0.18, opacity / 100) : 1;
                  const { r, g, b } = baseColor.startsWith('rgb')
                    ? (() => {
                        const m = baseColor.match(/\d+/g) || ['58', '60', '65'];
                        return { r: Number(m[0]), g: Number(m[1]), b: Number(m[2]) };
                      })()
                    : hexToRgb(baseColor);
                  const isLightKey = !baseColor.startsWith('rgb') && lumHex(baseColor) > 0.6 && style !== 'glass';
                  const fg = isLightKey ? '#1A1A1A' : th.text;

                  let textLabel = shifted ? k.s : k.n;
                  if (k.code === SHIFT) textLabel = caps ? '⇪' : '⇧';
                  if (k.code === SYM) {
                    textLabel = sym ? (bangla ? 'ক খ' : 'ABC') : bangla ? '?১২৩' : '?123';
                  }
                  if (k.code === SPACE) {
                    textLabel = bangla ? '◄ জাতীয় ক্লাসিক ►' : '◄ English ►';
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => handleKeyPress(k)}
                      style={{
                        flex: k.w,
                        backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})`,
                        color: fg,
                        borderRadius: `${Math.min(radius, 18)}px`,
                        border: borders
                          ? `1px solid ${style === 'glass' ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.2)'}`
                          : '1px solid transparent',
                        boxShadow: style === 'float' ? '0 2px 6px rgba(0,0,0,0.45)' : 'none',
                      }}
                      className="relative h-11 flex items-center justify-center text-sm font-medium active:scale-95 transition-transform cursor-pointer"
                    >
                      {k.code === DEL ? (
                        <Delete className="w-4 h-4" />
                      ) : k.code === ENTER ? (
                        <CornerDownLeft className="w-4 h-4" />
                      ) : k.code === LANG ? (
                        <Globe className="w-4 h-4" />
                      ) : (
                        <span className={k.code === SPACE ? 'text-xs' : 'text-base'}>{textLabel}</span>
                      )}
                      {hints && k.h && !shifted && k.code === 0 && (
                        <span
                          className="absolute top-0.5 right-1.5 text-[9px] leading-none opacity-80"
                          style={{ color: isLightKey ? '#444444' : th.hint }}
                        >
                          {k.h}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
