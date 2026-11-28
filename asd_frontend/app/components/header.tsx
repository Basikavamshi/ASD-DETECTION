import { Activity, ArrowUpRight, Menu, X } from "lucide-react";

type HeaderProps = {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
};

const navigation = [
  ["Home", "#home"],
  ["About", "#about"],
  ["How it works", "#workflow"],
  ["Feedback", "#feedback"],
];

export function Header({
  mobileMenuOpen,
  onToggleMobileMenu,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e4ebe5]/90 bg-[#f8faf7]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#home" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#176b52] text-white">
            <Activity size={21} />
          </span>
          <span>
            <b className="block text-[17px] tracking-tight">NeuroLens</b>
            <small className="block text-[9px] font-bold uppercase tracking-[.2em] text-[#82918a]">
              Research platform
            </small>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map(([title, href]) => (
            <a
              key={title}
              href={href}
              className="text-[13px] font-medium text-[#607169] hover:text-[#176b52]"
            >
              {title}
            </a>
          ))}
        </nav>

        <a
          href="#analyzer"
          className="hidden items-center gap-2 rounded-full bg-[#176b52] px-5 py-3 text-xs font-semibold text-white hover:bg-[#10533f] md:flex"
        >
          Open analyzer
          <ArrowUpRight size={15} />
        </a>

        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="rounded-xl border border-[#e1e9e2] p-2 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav className="border-t border-[#e4ebe5] bg-white px-5 py-3 md:hidden">
          {navigation.map(([title, href]) => (
            <a
              key={title}
              href={href}
              onClick={onToggleMobileMenu}
              className="block rounded-xl px-3 py-3 text-sm text-[#52665c]"
            >
              {title}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
