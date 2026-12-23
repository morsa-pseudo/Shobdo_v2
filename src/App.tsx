import { useState } from 'react';
import budsHeroImg from './assets/images/buds_hero_t500.png';
import {
  AlertTriangle,
  ArrowLeft,
  Battery,
  Bell,
  CheckCircle2,
  ChevronRight,
  Download,
  Ear,
  FlaskConical,
  Gamepad2,
  Headphones,
  Info,
  LayoutGrid,
  MessageSquare,
  Moon,
  Palette,
  PhoneCall,
  Radio,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Vibrate,
  Volume2,
  Wind,
  Wrench,
} from 'lucide-react';

type ThemeStyle = 'expressive' | 'pixel';
type SurfaceTone = 'oled' | 'dark' | 'light';
type AncMode = 'anc' | 'off' | 'trans';
type AncDepth = 'Smart' | 'High' | 'Medium' | 'Low';
type Screen = 'home' | 'settings' | 'theme' | 'eq';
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
  const stroke = 9.5;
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
                  r={3.2}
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
            <svg
              viewBox="0 0 496 400"
              className="w-11 h-9"
              fill={text}
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M80 18H416C440 18 460 38 460 62V144H36V62C36 38 56 18 80 18ZM98 46C140 46 178 48 212 72C236 88 260 88 284 72C318 48 356 46 398 46C414 46 426 58 426 74V124H70V74C70 58 82 46 98 46ZM40 168H456C470 168 480 178 480 192V308C480 356 448 384 404 384H92C48 384 16 356 16 308V192C16 178 26 168 40 168ZM208 314H288C295.7 314 302 320.3 302 328C302 335.7 295.7 342 288 342H208C200.3 342 194 335.7 194 328C194 320.3 200.3 314 208 314Z"
              />
            </svg>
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

  const [haptics, setHaptics] = useState(true);
  const [ancPickFirst, setAncPickFirst] = useState(false);
  const [clearBattery, setClearBattery] = useState(false);
  const [connectPopup, setConnectPopup] = useState(false);
  const [devToolsBtn, setDevToolsBtn] = useState(false);
  const [customAccent, setCustomAccent] = useState<string | null>(null);
  const pixel = style === 'pixel';

  const DARK_SWATCHES = [
    '#A8C7FA', '#6FA8FF', '#9AA8FF', '#C5B0FF', '#E5A9F5', '#FFAEC0',
    '#FF6B74', '#FFB49A', '#FFD180', '#8CE2B5', '#7BD8E0', '#C4C7CE',
  ];
  const LIGHT_SWATCHES = [
    '#3B67B0', '#1D62D4', '#4C5FD5', '#7048E8', '#9C36B5', '#C2255C',
    '#D93848', '#D9480F', '#C27803', '#0F8A5F', '#0C8599', '#495057',
  ];
  const swatches = tone === 'light' ? LIGHT_SWATCHES : DARK_SWATCHES;

  const tokens = (() => {
    if (tone === 'light') {
      const accent = customAccent && LIGHT_SWATCHES.includes(customAccent) ? customAccent : '#3B67B0';
      return {
        bg: '#F3F5FA',
        card: '#FFFFFF',
        tonal: `${accent}2E`,
        accent,
        onAccent: '#FFFFFF',
        text: '#181C24',
        textSecondary: '#5E6676',
        track: '#CFD6E4',
        outline: '#D4DAE6',
        thumbOff: '#FFFFFF',
      };
    }
    if (tone === 'oled') {
      const accent = customAccent && DARK_SWATCHES.includes(customAccent) ? customAccent : '#A8C7FA';
      return {
        bg: '#000000',
        card: '#191C22',
        tonal: `${accent}3D`,
        accent,
        onAccent: '#0B1D3B',
        text: '#F1F3F9',
        textSecondary: '#9AA2B1',
        track: '#353945',
        outline: '#2A2E38',
        thumbOff: '#DCE1EE',
      };
    }
    const accent = customAccent && DARK_SWATCHES.includes(customAccent) ? customAccent : '#A8C7FA';
    return {
      bg: '#111318',
      card: '#1B1F27',
      tonal: `${accent}3D`,
      accent,
      onAccent: '#0B1D3B',
      text: '#E8ECF4',
      textSecondary: '#9AA2B1',
      track: '#383E4C',
      outline: '#303642',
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
        {/* Header — top-left SHOBDO title + live status dot, circular actions on right */}
        <header className="min-h-14 flex items-center justify-between gap-3 shrink-0 py-1">
          {screen === 'home' ? (
            <div className="min-w-0">
              <div className="text-[26px] font-bold tracking-tight leading-none">
                SHOBDO
              </div>
              <button
                type="button"
                onClick={() => setConnected((c) => !c)}
                className="flex items-center gap-1.5 mt-1.5 cursor-pointer"
                title={connected ? 'Tap to disconnect' : 'Tap to connect'}
              >
                <span
                  className="w-2 h-2 rounded-full transition-colors shrink-0"
                  style={{ backgroundColor: connected ? tokens.accent : tokens.textSecondary }}
                />
                <span className="text-[13px] leading-none" style={{ color: tokens.textSecondary }}>
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setScreen(screen === 'theme' ? 'settings' : 'home')}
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
              {screen === 'settings'
                ? 'Settings'
                : screen === 'theme'
                  ? 'Themes, colors & styles'
                  : 'Equalizer'}
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTone(tone === 'light' ? 'dark' : 'light')}
              aria-label={tone === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel ? 'transparent' : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
                color: tokens.textSecondary,
              }}
            >
              {tone === 'light' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setScreen(screen === 'settings' || screen === 'theme' ? 'home' : 'settings')}
              aria-label="Settings"
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                pixel ? 'border border-dashed' : ''
              }`}
              style={{
                backgroundColor: pixel
                  ? 'transparent'
                  : screen === 'settings' || screen === 'theme'
                    ? tokens.tonal
                    : tokens.card,
                borderColor: pixel ? tokens.outline : undefined,
                color: screen === 'settings' || screen === 'theme' ? tokens.accent : tokens.textSecondary,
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
              {/* Opening hero card inspired by qcy-qt43-v2Morsa */}
              <section
                className={`relative overflow-hidden min-h-[196px] flex items-center transition-colors duration-300 ${
                  pixel ? 'rounded-[20px] border border-dashed' : 'rounded-[28px]'
                }`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                {/* Organic wavy backdrop behind the T500 Pro hero image */}
                {!pixel && (
                  <svg
                    viewBox="0 0 200 216"
                    preserveAspectRatio="none"
                    className="absolute right-0 top-0 h-full w-[52%] pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <path
                      d="M62,0 H200 V216 H68 C58,200 66,184 52,168 C34,148 12,138 14,112 C16,86 40,76 48,54 C56,34 48,14 62,0 Z"
                      fill={tokens.accent}
                      fillOpacity={tone === 'light' ? 0.16 : 0.2}
                    />
                  </svg>
                )}

                <div className="relative z-10 flex-1 min-w-0 pl-5 pr-2 py-5 flex flex-col items-start justify-center text-left">
                  <div className="leading-tight text-left">
                    <span className="block text-[16px] font-normal text-left">Welcome to</span>
                    <span className="block text-[21px] font-bold tracking-tight mt-1 text-left">
                      SHOBDO by Swagata
                    </span>
                  </div>
                </div>

                <div className="relative z-10 w-[160px] shrink-0 flex items-center justify-center pr-2 py-3">
                  <img
                    src={budsHeroImg}
                    alt="realme Buds T500 Pro"
                    className="h-[158px] w-auto object-contain select-none pointer-events-none drop-shadow-[0_12px_22px_rgba(0,0,0,0.34)]"
                  />
                </div>
              </section>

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
                      ['trans', 'Transparency'],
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

          {screen === 'settings' && (
            <div className="flex flex-col gap-5 pb-4">
              {/* Expressive / Pixel art pill toggle at top of Settings */}
              <div
                className={`grid grid-cols-2 gap-1.5 p-1 rounded-full border ${
                  pixel ? 'border-dashed' : 'border-solid'
                }`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.bg,
                  borderColor: pixel ? tokens.outline : `${tokens.outline}B3`,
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
                      className={`py-2.5 rounded-full text-sm transition-all cursor-pointer ${
                        active ? 'font-bold' : 'font-medium'
                      } ${pixel && active ? 'border border-dashed' : ''}`}
                      style={{
                        backgroundColor: active
                          ? pixel
                            ? 'transparent'
                            : tokens.tonal
                          : 'transparent',
                        borderColor: active && pixel ? tokens.accent : undefined,
                        color: active ? (pixel ? tokens.accent : tokens.text) : tokens.textSecondary,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Appearance */}
              <section>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider px-2 mb-2"
                  style={{ color: tokens.accent }}
                >
                  Appearance
                </h2>
                <div className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'}`}>
                  <button
                    type="button"
                    onClick={() => setScreen('theme')}
                    className={`${listRowClass} w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Palette className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Themes, colors &amp; styles</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          How the app looks · {tone === 'oled' ? 'OLED Black' : tone === 'dark' ? 'Classic Dark' : 'Light'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                  </button>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <LayoutGrid className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Home layout</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Order and hide home rows
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                  </div>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Vibrate className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Haptics</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Subtle feedback on taps
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={haptics}
                      onChange={setHaptics}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label="Haptics"
                    />
                  </div>
                </div>
              </section>

              {/* Behavior */}
              <section>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider px-2 mb-2"
                  style={{ color: tokens.accent }}
                >
                  Behavior
                </h2>
                <div className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'}`}>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <SlidersHorizontal className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Pick ANC strength first</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Wait for strength choice on tap
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={ancPickFirst}
                      onChange={setAncPickFirst}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label="Pick ANC strength first"
                    />
                  </div>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Headphones className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Noise mode on connect</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Keep earbuds&apos; mode
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                  </div>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Battery className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Clear battery on disconnect</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Hide last levels after leaving case
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={clearBattery}
                      onChange={setClearBattery}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label="Clear battery on disconnect"
                    />
                  </div>
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Smartphone className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Connect popup</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Show card when buds connect
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={connectPopup}
                      onChange={setConnectPopup}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label="Connect popup"
                    />
                  </div>
                </div>
              </section>

              {/* Notifications & widgets */}
              <section>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider px-2 mb-2"
                  style={{ color: tokens.accent }}
                >
                  Notifications &amp; widgets
                </h2>
                <div className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'}`}>
                  {[
                    { icon: Bell, title: 'Notifications', sub: 'Service, battery and chip rows' },
                    { icon: LayoutGrid, title: 'Widgets', sub: 'Home widgets and quick tile' },
                  ].map(({ icon: Icon, title, sub }) => (
                    <div
                      key={title}
                      className={`${listRowClass} px-4 py-3.5 flex items-center justify-between`}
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
                      <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                    </div>
                  ))}
                </div>
              </section>

              {/* Help */}
              <section>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider px-2 mb-2"
                  style={{ color: tokens.accent }}
                >
                  Help
                </h2>
                <div className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'}`}>
                  {[
                    { icon: CheckCircle2, title: 'Setup guide', sub: 'Run the first-launch guide again' },
                    { icon: AlertTriangle, title: 'Known issues', sub: 'Model notes and workarounds' },
                    { icon: FlaskConical, title: 'Test your model', sub: 'Verify commands on your buds' },
                    { icon: MessageSquare, title: 'Report a problem', sub: 'Send diagnostics and notes' },
                  ].map(({ icon: Icon, title, sub }) => (
                    <div
                      key={title}
                      className={`${listRowClass} px-4 py-3.5 flex items-center justify-between`}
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
                      <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                    </div>
                  ))}
                </div>
              </section>

              {/* App */}
              <section>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider px-2 mb-2"
                  style={{ color: tokens.accent }}
                >
                  App
                </h2>
                <div className={`flex flex-col ${pixel ? 'gap-2' : 'gap-[3px]'}`}>
                  {[
                    { icon: Download, title: 'App update', sub: 'Check for new versions · 6.6.5' },
                    { icon: Info, title: 'About', sub: 'SHOBDO by Swagata' },
                    { icon: Shield, title: 'Privacy', sub: 'What the app stores and sends' },
                  ].map(({ icon: Icon, title, sub }) => (
                    <div
                      key={title}
                      className={`${listRowClass} px-4 py-3.5 flex items-center justify-between`}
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
                      <ChevronRight className="w-4 h-4 shrink-0" style={{ color: tokens.accent }} />
                    </div>
                  ))}
                  <div
                    className={`${listRowClass} px-4 py-3.5 flex items-center justify-between gap-3`}
                    style={{
                      backgroundColor: pixel ? 'transparent' : tokens.card,
                      borderColor: pixel ? tokens.outline : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Wrench className="w-5 h-5 shrink-0" style={{ color: tokens.textSecondary }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">Dev tools button</div>
                        <div className="text-xs truncate" style={{ color: tokens.textSecondary }}>
                          Show packet tools in header
                        </div>
                      </div>
                    </div>
                    <Toggle
                      checked={devToolsBtn}
                      onChange={setDevToolsBtn}
                      pixel={pixel}
                      accent={tokens.accent}
                      track={tokens.track}
                      onAccent={tokens.onAccent}
                      thumbOff={tokens.thumbOff}
                      label="Dev tools button"
                    />
                  </div>
                </div>
              </section>
            </div>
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
              <section
                className={`${cardClass} p-5`}
                style={{
                  backgroundColor: pixel ? 'transparent' : tokens.card,
                  borderColor: pixel ? tokens.outline : undefined,
                }}
              >
                <h3 className="text-sm font-semibold mb-3">Accent color</h3>
                <div className="grid grid-cols-6 gap-3">
                  {swatches.map((color) => {
                    const active = tokens.accent.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setCustomAccent(color)}
                        aria-label={`Select accent color ${color}`}
                        className="w-9 h-9 mx-auto rounded-full cursor-pointer transition-transform active:scale-90"
                        style={{
                          backgroundColor: color,
                          boxShadow: active ? `0 0 0 3px ${tokens.card}, 0 0 0 5px ${tokens.text}` : undefined,
                        }}
                      />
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
