import { Activity } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#e3ebe4] bg-[#f9fbf8]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2 text-xs font-bold text-[#365244]">
          <Activity size={16} />
          NeuroLens
        </span>
        <p className="text-[10px] text-[#8a978f]">
          Academic research prototype · Not intended for clinical diagnosis
        </p>
        <a
          href="#home"
          className="text-[10px] font-semibold text-[#548365]"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
