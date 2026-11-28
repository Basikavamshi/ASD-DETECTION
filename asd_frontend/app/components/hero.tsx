import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Brain,
  ShieldCheck,
} from "lucide-react";

export function Hero() {
  return (
    <section id="home" className="grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 top-10 h-[450px] w-[450px] rounded-full bg-[#dceee0]/60 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dbe8dd] bg-white/80 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.17em] text-[#4e7d61]">
            <i className="h-1.5 w-1.5 rounded-full bg-[#4e9a70]" />
            Functional connectivity research
          </span>
          <h1 className="mt-6 max-w-[650px] text-[46px] font-semibold leading-[1.05] tracking-[-.065em] sm:text-6xl lg:text-[68px]">
            Explore the brain.
            <span className="mt-1 block text-[#39805d]">
              Understand the
            </span>
            <span className="block">connections.</span>
          </h1>
          <p className="mt-7 max-w-[520px] text-[15px] leading-7 text-[#6f7e75]">
            A research workspace for analyzing preprocessed resting-state fMRI
            data through functional connectivity and machine-learning models.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#analyzer"
              className="inline-flex items-center gap-2 rounded-full bg-[#176b52] px-6 py-3.5 text-xs font-semibold text-white shadow-xl shadow-[#176b52]/15 hover:bg-[#10533f]"
            >
              Start analysis
              <ArrowUpRight size={16} />
            </a>
            <a
              href="#workflow"
              className="inline-flex items-center gap-2 rounded-full border border-[#dce6dd] bg-white/80 px-6 py-3.5 text-xs font-semibold text-[#496056]"
            >
              Explore workflow
              <ArrowRight size={15} />
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#e0e9e1] pt-6 text-[11px] font-medium text-[#7b8980]">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#4d936b]" />
              Research prototype
            </span>
            <span className="flex items-center gap-2">
              <Brain size={15} className="text-[#4d936b]" />
              Schaefer 100 atlas
            </span>
            <span className="flex items-center gap-2">
              <Activity size={15} className="text-[#4d936b]" />
              fMRI connectivity
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute -inset-5 rounded-[38px] bg-gradient-to-br from-[#dceee0] via-[#eef4e9] to-[#e5eee7] blur-xl" />
          <div className="glass relative rounded-[30px] p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#e8eee8] pb-4">
              <div>
                <b className="text-xs text-[#314a3d]">
                  Connectivity overview
                </b>
                <p className="mt-1 text-[10px] text-[#91a097]">
                  Illustrative network visualization
                </p>
              </div>
              <span className="rounded-full bg-[#edf5ef] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#4c8060]">
                100 ROIs
              </span>
            </div>
            <div className="relative flex h-[260px] items-center justify-center">
              <div className="absolute h-[210px] w-[210px] rounded-full border border-[#dbe8dd]" />
              <div className="absolute h-[165px] w-[165px] rounded-full border border-dashed border-[#cbdccf]" />
              <div className="absolute h-[115px] w-[115px] rounded-full border border-[#dbe8dd]" />
              <svg
                viewBox="0 0 400 260"
                className="h-full w-full"
                fill="none"
                aria-hidden="true"
              >
                <g stroke="#8db69a" strokeOpacity=".55" strokeWidth="1.3">
                  <path d="M200 130 110 65 68 125 125 195 200 130 285 60 337 125 280 195Z" />
                  <path d="M110 65 285 60M68 125 337 125M125 195 280 195M110 65 200 130 337 125M68 125 200 130 280 195" />
                  <path d="M145 42 200 130 255 42M145 218 200 130 255 218" />
                </g>
                <g fill="#4d946c">
                  <circle cx="200" cy="130" r="7" />
                  <circle cx="110" cy="65" r="5" />
                  <circle cx="68" cy="125" r="5" />
                  <circle cx="125" cy="195" r="5" />
                  <circle cx="285" cy="60" r="5" />
                  <circle cx="337" cy="125" r="5" />
                  <circle cx="280" cy="195" r="5" />
                  <circle cx="145" cy="42" r="4" />
                  <circle cx="255" cy="42" r="4" />
                  <circle cx="145" cy="218" r="4" />
                  <circle cx="255" cy="218" r="4" />
                </g>
              </svg>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-[#e8eee8] pt-4">
              {[
                ["Atlas", "Schaefer"],
                ["Parcels", "100"],
                ["Method", "Pearson r"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-[#f5f9f5] p-3"
                >
                  <p className="text-[9px] text-[#87958b]">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-[#345342]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
