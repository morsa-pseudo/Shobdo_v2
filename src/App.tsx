import { CheckCircle2, ArrowUpRight, Layers, BellOff, BatteryCharging, Smartphone } from 'lucide-react';

const CHANGES = [
  {
    icon: Smartphone,
    title: 'Model selector hidden',
    detail: 'Top-left model list button is hidden on the home screen while keeping all realme Buds T500 / T500 Pro features intact.',
  },
  {
    icon: Layers,
    title: 'Material 3 Expressive + Pixel art',
    detail: 'Only two themes remain: Expressive (M3 Expressive extra-large corners, tonal surfaces, spring motion) and Pixel art.',
  },
  {
    icon: BellOff,
    title: 'Persistent notification removed',
    detail: 'Clears "Maintaining connection to earbuds" from the tray while keeping KeepAliveReceiver auto-reconnect intact.',
  },
  {
    icon: BatteryCharging,
    title: 'Case battery retention fix',
    detail: 'Prevents out-of-case reports and BLE adverts (e.g. 90%) from overwriting the latest level captured while buds were docked.',
  },
];

export default function App() {
  return (
    <main className="min-h-screen bg-[#111318] text-[#E2E2E9] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-[28px] bg-[#1D2026] p-8 shadow-2xl border border-white/5">
        <div className="flex items-center gap-3 mb-2">
          <CheckCircle2 className="w-6 h-6 text-[#A8C7FA]" />
          <span className="text-sm font-medium tracking-wide text-[#A8C7FA]">
            Ready for morsa-pseudo/Shobdo_v2
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight mb-3">
          Shobdo Android Build Ready
        </h1>
        <p className="text-[#C4C6D0] text-sm leading-relaxed mb-6">
          The Android and Rust JNI source files have been imported and updated in this workspace with an Android-only GitHub Actions workflow. Click <strong className="text-white">Push changes to GitHub</strong> in the GitHub panel to build and publish the release APK automatically.
        </p>

        <div className="grid gap-3 mb-6">
          {CHANGES.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="rounded-[20px] bg-[#282B33] p-4 flex gap-3.5 items-start">
              <div className="w-10 h-10 rounded-full bg-[#33415C] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#D3E3FD]" />
              </div>
              <div>
                <h2 className="font-medium text-sm text-[#E2E2E9]">{title}</h2>
                <p className="text-xs text-[#C4C6D0] mt-0.5 leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[20px] bg-[#171A21] p-4 flex items-center justify-between gap-4 text-xs text-[#C4C6D0]">
          <span>
            Workflow: <code className="text-[#A8C7FA]">.github/workflows/build.yml</code> (triggers on push to <code className="text-[#A8C7FA]">main</code>)
          </span>
          <ArrowUpRight className="w-4 h-4 text-[#A8C7FA] shrink-0" />
        </div>
      </div>
    </main>
  );
}
