import { useState } from 'react';
import budsHeroImg from './assets/images/buds_hero_t500.png';
import {
  ArrowLeft,
  BellOff,
  ChevronRight,
  Ear,
  Gamepad2,
  Headphones,
  Palette,
  PhoneCall,
  Radio,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Wind,
} from 'lucide-react';

type ThemeStyle = 'expressive' | 'pixel';
type SurfaceTone = 'oled' | 'dark' | 'light';
type AncMode = 'anc' | 'off' | 'trans';
type AncDepth = 'Smart' | 'High' | 'Medium' | 'Low';
type Screen = 'home' | 'theme' | 'eq' | 'tray';
type EqPreset = 'Balanced' | 'Bass' | 'Clear' | 'Warm';

const EQ_CURVES: Record<EqPreset, number[]> = {
  Balanced: [50, 50, 50, 50, 50, 50],
  Bass: [84, 72, 54, 46, 52, 56],
  Clear: [40, 44, 56, 70, 80, 74],
  Warm: [68, 64, 54, 48, 42, 38],
};

function BatteryRing({
  level,
  label,
  sublabel,
  kind,
  pixel,
  accent,
  track,
  text,
  textSecondary,
}: {
  level: number;
  label: string;
  sublabel: string;
  kind: 'left' | 'case' | 'right';
  pixel: boolean;
  accent: string;
  track: string;
  text: string;
  textSecondary: string;
}) {
  const size = 96;
  const stroke = 6.5;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, level)) / 100);
  const dotCount = 28;
  const activeDots = Math.round((Math.max(0, Math.min(100, level)) / 100) * dotCount);

  return (
    <div className="flex flex-col items-center gap-2 min-w-0">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {pixel ? (
            Array.from({ length: dotCount }, (_, i) => {
              const angle = ((i / dotCount) * 360 - 90) * (Math.PI / 180);
              const cx = size / 2 + radius * Math.cos(angle);
              const cy = size / 2 + radius * Math.sin(angle);
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={2.6}
                  fill={i < activeDots ? accent : track}
                  className="transition-colors duration-300"
                />
              );
            })
          ) : (
            <g className="origin-center -rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={track}
                strokeWidth={stroke}
                strokeLinecap="round"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={accent}
                strokeWidth={stroke}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-500 ease-out"
              />
            </g>
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {kind === 'case' ? (
            <div
              className={`w-10 h-7.5 rounded-lg border-2 flex items-start justify-center pt-1 ${
                pixel ? 'border-dashed' : ''
              }`}
              style={{ borderColor: text }}
            >
              <span className="w-4 h-0.5 rounded-full" style={{ backgroundColor: textSecondary }} />
            </div>
          ) : (
            <Headphones
              className={`w-8 h-8 ${kind === 'left' ? '-scale-x-100' : ''}`}
              style={{ color: text }}
              strokeWidth={pixel ? 1.5 : 2}
            />
          )}
        </div>
      </div>
      <div
        className={`text-lg font-bold leading-none tabular-nums ${pixel ? 'font-pixel text-xl' : ''}`}
        style={{ color: text }}
      >
        {level}%
      </div>
      <div className="text-[11px] leading-tight text-center" style={{ color: textSecondary }}>
        {label} · {sublabel}
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  pixel,
  accent,
  track,
  onAccent,
  thumbOff,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  pixel: boolean;
  accent: string;
  track: string;
  onAccent: string;
  thumbOff: string;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-[52px] h-8 rounded-full transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
        pixel ? 'border border-dashed' : ''
      }`}
      style={{
        backgroundColor: pixel ? 'transparent' : checked ? accent : track,
        borderColor: pixel ? (checked ? accent : track) : undefined,
        outlineColor: accent,
      }}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked ? 'left-[calc(100%-26px)] w-[22px] h-[22px]' : 'left-1.5 w-[18px] h-[18px]'
        }`}
        style={{
          backgroundColor: checked ? (pixel ? accent : onAccent) : thumbOff,
        }}
      />
    </button>
  );
}

export default function App() {
  const [style, setStyle] = useState<ThemeStyle>('expressive');
  const [tone, setTone] = useState<SurfaceTone>('oled');
  const [screen, setScreen] = useState<Screen>('home');

  const [connected, setConnected] = useState(true);
  const [budsInCase, setBudsInCase] = useState(false);
  const [capturedCase] = useState(62);
  const [ancMode, setAncMode] = useState<AncMode>('anc');
  const [ancDepth, setAncDepth] = useState<AncDepth>('High');
  const [eqPreset, setEqPreset] = useState<EqPreset>('Bass');

  const [lowLatency, setLowLatency] = useState(false);
  const [spatialAudio, setSpatialAudio] = useState(true);
  const [dualDevice, setDualDevice] = useState(true);
  const [windMode, setWindMode] = useState(false);
  const [voiceBoost, setVoiceBoost] = useState(false);
  const [autoAnswer, setAutoAnswer] = useState(false);
  const [ringing, setRinging] = useState(false);

  const [usageOpen, setUsageOpen] = useState(false);
  const [leftH, setLeftH] = useState(87);
  const [leftM, setLeftM] = useState(25);
  const [rightH, setRightH] = useState(87);
  const [rightM, setRightM] = useState(26);
  const [draftLH, setDraftLH] = useState('87');
  const [draftLM, setDraftLM] = useState('25');
  const [draftRH, setDraftRH] = useState('87');
  const [draftRM, setDraftRM] = useState('26');

  const openUsageEditor = () => {
    setDraftLH(String(leftH));
    setDraftLM(String(leftM));
    setDraftRH(String(rightH));
    setDraftRM(String(rightM));
    setUsageOpen(true);
  };

  const saveUsageBaseline = () => {
    setLeftH(Math.max(0, parseInt(draftLH, 10) || 0));
    setLeftM(Math.min(59, Math.max(0, parseInt(draftLM, 10) || 0)));
    setRightH(Math.max(0, parseInt(draftRH, 10) || 0));
    setRightM(Math.min(59, Math.max(0, parseInt(draftRM, 10) || 0)));
    setUsageOpen(false);
  };

  const pixel = style === 'pixel';

  const tokens = (() => {
    if (tone === 'light') {
      return {
        bg: '#F4F5FB',
        card: '#E7EAF6',
        tonal: '#D0DCFA',
        accent: '#2F5BCE',
        onAccent: '#FFFFFF',
        text: '#141722',
        textSecondary: '#545B70',
        track: '#C8CEDE',
        outline: '#BFC6DA',
        thumbOff: '#FFFFFF',
      };
    }
    if (tone === 'oled') {
      return {
        bg: '#000000',
        card: '#191C22',
        tonal: '#28354D',
        accent: '#A8C7FA',
        onAccent: '#0B1D3B',
        text: '#F2F4FA',
        textSecondary: '#A8AFC2',
        track: '#353945',
        outline: '#2E323C',
        thumbOff: '#DCE1EE',
      };
    }
    return {
      bg: '#111318',
      card: '#1E222B',
      tonal: '#2B3A54',
      accent: '#A8C7FA',
      onAccent: '#0B1D3B',
      text: '#E6E9F2',
      textSecondary: '#A7B0C4',
      track: '#383E4C',
      outline: '#323846',
      thumbOff: '#D7DCE8',
    };
  })();

  const cardClass = pixel
    ? 'border border-dashed rounded-[22px] bg-transparent'
    : 'rounded-[28px]';

  const listRowClass = pixel
    ? 'border border-dashed rounded-[18px] bg-transparent'
    : 'first:rounded-t-[24px] last:rounded-b-[24px] rounded-[6px]';

  const curve = EQ_CURVES[eqPreset];
  const polylinePoints = curve
    .map((v, i) => `${(i / (curve.length - 1)) * 280},${100 - v}`)
    .join(' ');

  return (
    <div
      className={`min-h-dvh w-full flex justify-center transition-colors duration-300 ${
        pixel ? 'font-pixel' : ''
      }`}
      style={{ backgroundColor: tokens.bg, color: tokens.text }}
    >
      {/* Full-screen Samsung Galaxy S25 Ultra layout (412dp logical width, edge-to-edge on device) */}
      <div className="w-full max-w-[432px] min-h-dvh flex flex-col px-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))]">
        {/* Header — top-left btnModel intentionally hidden for realme Buds T500 */}
        <header className="h-14 flex items-center justify-between gap-3 shrink-0">
          {screen === 'home' ? (
            <button
              type="button"
              onClick={() => setConnected((c) => !c)}
              className={`h-11 px-4 flex items-center gap-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel ? 'transparent' : tokens.card,
                borderColor: pixel ? (connected ? tokens.accent : tokens.outline) : undefined,
                color: connected ? tokens.text : tokens.textSecondary,
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full transition-colors"
                style={{ backgroundColor: connected ? '#34D399' : tokens.textSecondary }}
              />
              {connected ? 'Connected' : 'Disconnected'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`h-11 px-3.5 flex items-center gap-2 rounded-full text-sm font-medium cursor-pointer ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel ? 'transparent' : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
                color: tokens.text,
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              {screen === 'theme' ? 'Theme' : screen === 'eq' ? 'Equalizer' : 'Notifications'}
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScreen(screen === 'tray' ? 'home' : 'tray')}
              aria-label="Notification tray"
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel
                  ? 'transparent'
                  : screen === 'tray'
                    ? tokens.tonal
                    : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
                color: screen === 'tray' ? tokens.accent : tokens.textSecondary,
              }}
            >
              <BellOff className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setScreen(screen === 'theme' ? 'home' : 'theme')}
              aria-label="Theme settings"
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel
                  ? 'transparent'
                  : screen === 'theme'
                    ? tokens.tonal
                    : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
                color: screen === 'theme' ? tokens.accent : tokens.textSecondary,
              }}
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
          </div>
        </header>

        {/* Scrollable screen content */}
        <main className="flex-1 flex flex-col gap-3.5 pt-2">
          {screen === 'home' && (
            <>
              {/* realme Buds T500 Pro hero image */}
              <div className="flex items-center justify-center pt-1 pb-2">
                <img
                  src={budsHeroImg}
                  alt="realme Buds T500 Pro"
                  className="h-[172px] w-auto object-contain select-none pointer-events-none drop-shadow-[0_12px_28px_rgba(92,120,210,0.22)]"
                />
              </div>

              {/* Battery card */}
              <section
                className={`${cardClass} p-5 transition-colors duration-300`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h1 className="text-xl font-semibold tracking-tight truncate">
                    realme Buds T500 Pro
                  </h1>
                  <button
                    type="button"
                    onClick={() => setBudsInCase((v) => !v)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium cursor-pointer shrink-0 transition-colors ${
                      pixel ? 'border border-dashed' : ''
                    }`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.bg,
                      borderColor: pixel ? tokens.outline : undefined,
                      color: tokens.accent,
                    }}
                  >
                    {budsInCase ? 'Take out' : 'Put in case'}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <BatteryRing
                    level={connected ? 96 : 0}
                    label="L"
                    sublabel={budsInCase ? 'In case' : 'In ear'}
                    kind="left"
                    pixel={pixel}
                    accent={tokens.accent}
                    track={tokens.track}
                    text={tokens.text}
                    textSecondary={tokens.textSecondary}
                  />
                  <BatteryRing
                    level={connected ? capturedCase : 0}
                    label="Case"
                    sublabel={budsInCase ? 'Live' : 'Last in case'}
                    kind="case"
                    pixel={pixel}
                    accent={tokens.accent}
                    track={tokens.track}
                    text={tokens.text}
                    textSecondary={tokens.textSecondary}
                  />
                  <BatteryRing
                    level={connected ? 94 : 0}
                    label="R"
                    sublabel={budsInCase ? 'In case' : 'In ear'}
                    kind="right"
                    pixel={pixel}
                    accent={tokens.accent}
                    track={tokens.track}
                    text={tokens.text}
                    textSecondary={tokens.textSecondary}
                  />
                </div>
                {!budsInCase && connected && (
                  <p
                    className="mt-4 pt-3 border-t text-xs leading-relaxed"
                    style={{
                      borderColor: pixel ? tokens.outline : 'rgba(128,128,128,0.16)',
                      color: tokens.textSecondary,
                    }}
                  >
                    Stale 90% report ignored — keeping last captured in-case level ({capturedCase}%).
                  </p>
                )}
              </section>

              {/* Noise control tile */}
              <section
                className={`${cardClass} p-4 transition-colors duration-300 ${
                  connected ? '' : 'opacity-45 pointer-events-none'
                }`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-sm font-medium">Noise control</span>
                  {ancMode === 'anc' && (
                    <span className="text-xs" style={{ color: tokens.accent }}>
                      {ancDepth}
                    </span>
                  )}
                </div>
                <div
                  className={`grid grid-cols-3 gap-1 p-1 rounded-full ${
                    pixel ? 'border border-dashed' : ''
                  }`}
                  style={{
                    backgroundColor: pixel ? 'transparent' : tokens.bg,
                    borderColor: pixel ? tokens.outline : undefined,
                  }}
                >
                  {(
                    [
                      ['anc', 'ANC'],
                      ['off', 'Off'],
                      ['trans', 'Ambient'],
                    ] as const
                  ).map(([id, label]) => {
                    const active = ancMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAncMode(id)}
                        className={`py-3 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          pixel && active ? 'border border-dashed' : ''
                        }`}
                        style={{
                          backgroundColor: active
                            ? pixel
                              ? 'transparent'
                              : tokens.tonal
                            : 'transparent',
                          borderColor: active && pixel ? tokens.accent : undefined,
                          color: active
                            ? pixel
                              ? tokens.accent
                              : tokens.text
                            : tokens.textSecondary,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                {ancMode === 'anc' && (
                  <div className="grid grid-cols-4 gap-1.5 mt-3">
                    {(['Smart', 'High', 'Medium', 'Low'] as const).map((d) => {
                      const active = ancDepth === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setAncDepth(d)}
                          className={`py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            pixel ? 'border border-dashed' : ''
                          }`}
                          style={{
                            backgroundColor: active
                              ? pixel
                                ? 'transparent'
                                : tokens.accent
                              : pixel
                                ? 'transparent'
                                : tokens.bg,
                            borderColor: pixel ? (active ? tokens.accent : tokens.outline) : undefined,
                            color: active
                              ? pixel
                                ? tokens.accent
                                : tokens.onAccent
                              : tokens.textSecondary,
                          }}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Quick theme strip (Expressive vs Pixel art only) */}
              <div
                className={`grid grid-cols-2 gap-1.5 p-1 rounded-full ${
                  pixel ? 'border border-dashed' : ''
                }`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                {(
                  [
                    ['expressive', 'Expressive'],
                    ['pixel', 'Pixel art'],
                  ] as const
                ).map(([id, label]) => {
                  const active = style === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setStyle(id)}
                      className={`py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        pixel && active ? 'border border-dashed' : ''
                      }`}
                      style={{
                        backgroundColor: active
                          ? pixel
                            ? 'transparent'
                            : tokens.tonal
                          : 'transparent',
                        borderColor: active && pixel ? tokens.accent : undefined,
                        color: active
                          ? pixel
                            ? tokens.accent
                            : tokens.text
                          : tokens.textSecondary,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Grouped realme Buds T500 Pro settings */}
              <section
                className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'} ${
                  connected ? '' : 'opacity-45 pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setScreen('eq')}
                  className={`${listRowClass} w-full px-4 py-4 flex items-center justify-between text-left cursor-pointer`}
                  style={{
                    backgroundColor: pixel ? 'transparent' : tokens.card,
                    borderColor: pixel ? tokens.outline : undefined,
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <SlidersHorizontal className="w-5 h-5" style={{ color: tokens.textSecondary }} />
                    <div>
                      <div className="text-sm font-medium">Equalizer</div>
                      <div className="text-xs" style={{ color: tokens.textSecondary }}>
                        {eqPreset}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" style={{ color: tokens.textSecondary }} />
                </button>

                {[
                  { icon: Gamepad2, title: 'Low latency', sub: 'Gaming mode', val: lowLatency, set: setLowLatency },
                  { icon: Sparkles, title: 'Spatial audio', sub: '3D soundstage', val: spatialAudio, set: setSpatialAudio },
                  { icon: Radio, title: 'Dual connection', sub: 'Two devices at once', val: dualDevice, set: setDualDevice },
                  { icon: Wind, title: 'Wind noise reduction', sub: 'Outdoor suppression', val: windMode, set: setWindMode },
                  { icon: Volume2, title: 'Voice boost', sub: 'Clearer vocals & calls', val: voiceBoost, set: setVoiceBoost },
                  { icon: PhoneCall, title: 'Auto answer', sub: 'Answer when inserted', val: autoAnswer, set: setAutoAnswer },
                ].map(({ icon: Icon, title, sub, val, set }) => (
                  <div
                    key={title}
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{title}</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          {sub}
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={val}
                      onChange={set}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label={title}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setRinging((r) => !r)}
                  className={`${listRowClass} w-full px-4 py-4 flex items-center justify-between text-left cursor-pointer`}
                  style={{
                    backgroundColor: pixel ? 'transparent' : tokens.card,
                    borderColor: pixel ? tokens.outline : undefined,
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <Search className="w-5 h-5" style={{ color: ringing ? tokens.accent : tokens.textSecondary }} />
                    <div>
                      <div className="text-sm font-medium">Find my earbuds</div>
                      <div className="text-xs" style={{ color: ringing ? tokens.accent : tokens.textSecondary }}>
                        {ringing ? 'Playing chime · tap to stop' : 'Play locator sound'}
                      </div>
                    </div>
                  </div>
                  <Ear className="w-4 h-4" style={{ color: ringing ? tokens.accent : tokens.textSecondary }} />
                </button>
              </section>

              {/* Total usage duration card (matching realme Link baseline + ongoing recording) */}
              <section
                className={`${cardClass} p-5 transition-colors duration-300`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-sm font-medium">Total</span>
                  <button
                    type="button"
                    onClick={openUsageEditor}
                    className="text-xs font-medium cursor-pointer"
                    style={{ color: tokens.accent }}
                  >
                    Edit start
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { badge: 'L', value: `${leftH} h ${leftM} min` },
                    { badge: 'R', value: `${rightH} h ${rightM} min` },
                  ].map(({ badge, value }) => (
                    <div key={badge} className="flex items-center gap-2.5">
                      <span
                        className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: pixel ? 'transparent' : tokens.bg,
                          color: tokens.textSecondary,
                          border: pixel ? `1px dashed ${tokens.outline}` : undefined,
                        }}
                      >
                        {badge}
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{value}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {screen === 'theme' && (
            <div className="flex flex-col gap-4">
              <section
                className={`${cardClass} p-5`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <Palette className="w-5 h-5" style={{ color: tokens.accent }} />
                  <h2 className="text-base font-semibold">Style</h2>
                </div>
                <p className="text-xs mb-4" style={{ color: tokens.textSecondary }}>
                  Two themes available: Expressive and Pixel art.
                </p>
                <div
                  className={`grid grid-cols-2 gap-1.5 p-1 rounded-full ${
                    pixel ? 'border border-dashed' : ''
                  }`}
                  style={{
                    backgroundColor: pixel ? 'transparent' : tokens.bg,
                    borderColor: pixel ? tokens.outline : undefined,
                  }}
                >
                  {(
                    [
                      ['expressive', 'Expressive'],
                      ['pixel', 'Pixel art'],
                    ] as const
                  ).map(([id, label]) => {
                    const active = style === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStyle(id)}
                        className={`py-3 rounded-full text-sm font-medium transition-all cursor-pointer ${
                          pixel && active ? 'border border-dashed' : ''
                        }`}
                        style={{
                          backgroundColor: active
                            ? pixel
                              ? 'transparent'
                              : tokens.tonal
                            : 'transparent',
                          borderColor: active && pixel ? tokens.accent : undefined,
                          color: active
                            ? pixel
                              ? tokens.accent
                              : tokens.text
                            : tokens.textSecondary,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section
                className={`${cardClass} p-5`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <h3 className="text-sm font-semibold mb-3">Surface tone</h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['oled', 'OLED'],
                      ['dark', 'Dark'],
                      ['light', 'Light'],
                    ] as const
                  ).map(([id, label]) => {
                    const active = tone === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTone(id)}
                        className={`py-2.5 rounded-full text-xs font-medium cursor-pointer ${
                          pixel ? 'border border-dashed' : ''
                        }`}
                        style={{
                          backgroundColor: active
                            ? pixel
                              ? 'transparent'
                              : tokens.accent
                            : pixel
                              ? 'transparent'
                              : tokens.bg,
                          borderColor: pixel ? (active ? tokens.accent : tokens.outline) : undefined,
                          color: active
                            ? pixel
                              ? tokens.accent
                              : tokens.onAccent
                            : tokens.textSecondary,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {screen === 'eq' && (
            <section
              className={`${cardClass} p-5`}
              style={{
                backgroundColor: pixel ? 'transparent' : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
              }}
            >
              <h2 className="text-base font-semibold mb-1">Equalizer</h2>
              <p className="text-xs mb-4" style={{ color: tokens.textSecondary }}>
                Preset curve for realme Buds T500 Pro
              </p>
              <svg viewBox="0 0 280 100" className="w-full h-36 mb-4 overflow-visible">
                {[25, 50, 75].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="280"
                    y2={y}
                    stroke={tokens.outline}
                    strokeDasharray={pixel ? '3 5' : '2 6'}
                  />
                ))}
                <polyline
                  points={polylinePoints}
                  fill="none"
                  stroke={tokens.accent}
                  strokeWidth={pixel ? 3 : 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={pixel ? '4 6' : undefined}
                />
                {curve.map((v, i) => (
                  <circle
                    key={i}
                    cx={(i / (curve.length - 1)) * 280}
                    cy={100 - v}
                    r="5"
                    fill={tokens.accent}
                  />
                ))}
              </svg>
              <div className="grid grid-cols-2 gap-2">
                {(['Balanced', 'Bass', 'Clear', 'Warm'] as const).map((p) => {
                  const active = eqPreset === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setEqPreset(p)}
                      className={`py-3 rounded-full text-xs font-semibold cursor-pointer ${
                        pixel ? 'border border-dashed' : ''
                      }`}
                      style={{
                        backgroundColor: active
                          ? pixel
                            ? 'transparent'
                            : tokens.tonal
                          : pixel
                            ? 'transparent'
                            : tokens.bg,
                        borderColor: pixel ? (active ? tokens.accent : tokens.outline) : undefined,
                        color: active ? (pixel ? tokens.accent : tokens.text) : tokens.textSecondary,
                      }}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {screen === 'tray' && (
            <section
              className={`${cardClass} p-5 flex flex-col gap-3`}
              style={{
                backgroundColor: pixel ? 'transparent' : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
              }}
            >
              <div className="flex items-center gap-2.5">
                <BellOff className="w-5 h-5" style={{ color: tokens.accent }} />
                <h2 className="text-base font-semibold">Notification tray</h2>
              </div>
              <div
                className="rounded-2xl p-4 text-xs leading-relaxed border border-dashed"
                style={{ borderColor: tokens.outline, color: tokens.textSecondary }}
              >
                No persistent &ldquo;Maintaining connection to earbuds&rdquo; notification is displayed.
              </div>
              <p className="text-xs leading-relaxed" style={{ color: tokens.textSecondary }}>
                Background auto-reconnect still works via <strong style={{ color: tokens.text }}>KeepAliveReceiver</strong> listening for Bluetooth ACL, A2DP, and headset connection broadcasts when you take your buds out of the case.
              </p>
            </section>
          )}
        </main>
      </div>

      {/* Edit starting usage dialog */}
      {usageOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/60 backdrop-blur-xs"
          onClick={() => setUsageOpen(false)}
        >
          <div
            className="w-full max-w-[360px] rounded-[28px] p-6 flex flex-col gap-4 shadow-2xl"
            style={{ backgroundColor: tokens.card, color: tokens.text }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="text-lg font-semibold">Total usage up to now</h2>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: tokens.textSecondary }}>
                Enter your starting totals from realme Link. Shobdo continues recording from here while connected.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <div className="text-xs font-medium mb-1.5" style={{ color: tokens.textSecondary }}>
                  Left (L) — hours / minutes
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={draftLH}
                    onChange={(e) => setDraftLH(e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none tabular-nums"
                    style={{ backgroundColor: tokens.bg, color: tokens.text }}
                    placeholder="Hours"
                  />
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={draftLM}
                    onChange={(e) => setDraftLM(e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none tabular-nums"
                    style={{ backgroundColor: tokens.bg, color: tokens.text }}
                    placeholder="Min"
                  />
                </div>
              </div>
              <div>
                <div className="text-xs font-medium mb-1.5" style={{ color: tokens.textSecondary }}>
                  Right (R) — hours / minutes
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={draftRH}
                    onChange={(e) => setDraftRH(e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none tabular-nums"
                    style={{ backgroundColor: tokens.bg, color: tokens.text }}
                    placeholder="Hours"
                  />
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={draftRM}
                    onChange={(e) => setDraftRM(e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none tabular-nums"
                    style={{ backgroundColor: tokens.bg, color: tokens.text }}
                    placeholder="Min"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUsageOpen(false)}
                className="px-4 py-2.5 rounded-full text-xs font-medium cursor-pointer"
                style={{ color: tokens.textSecondary }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveUsageBaseline}
                className="px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: tokens.accent, color: tokens.onAccent }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
