import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, ChartNoAxesCombined, Menu, X, TrendingUp } from "lucide-react";
import { MoonIcon, SunIcon } from "@animateicons/react/lucide";
import Logo from "./Logo";
import { setActiveSection } from "../features/filterSlice";

const links = [
  { to: "/", label: "Top Coins", section: "all", Icon: ChartNoAxesCombined },
  { to: "/trending", label: "Trending", section: "trending", Icon: TrendingUp },
  { to: "/savedcoins", label: "Saved Coins", section: "saved", Icon: Bookmark },
];
const initialTheme = () => {
  if (typeof window === "undefined") return "dark";
  const saved = localStorage.getItem("crypto-tracker-theme");
  return saved === "light" || saved === "dark" ? saved : "dark";
};

export default function Navbar() {
  const [theme, setTheme] = useState(initialTheme);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("crypto-tracker-theme", theme);
  }, [theme]);
  const choose = (section) => { dispatch(setActiveSection(section)); setOpen(false); };
  const ThemeToggle = ({ compact = false }) => (
    <button type="button" onClick={() => setTheme((v) => v === "dark" ? "light" : "dark")}
      className={`theme-toggle inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] ${compact ? "h-10 w-10" : "h-9 px-3"}`}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
      {theme === "dark" ? <SunIcon size={17} /> : <MoonIcon size={17} />}
      {!compact && <span className="text-xs font-medium">{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
  return <header className="site-header sticky top-0 z-50 w-full border-b border-[var(--border-subtle)]">
    <nav className="mx-auto flex h-[68px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10" aria-label="Main navigation">
      <Logo />
      <div className="hidden items-center gap-1 md:flex">
        {links.map(({to,label,section,Icon}) => <NavLink key={to} to={to} end={to === "/"} onClick={() => choose(section)}
          className={({isActive}) => `nav-link inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-[13px] transition-colors ${isActive ? "nav-link-active" : ""}`}>
          <Icon size={16} strokeWidth={1.7}/>{label}
        </NavLink>)}
      </div>
      <div className="hidden md:block"><ThemeToggle /></div>
      <div className="flex items-center gap-2 md:hidden">
        <ThemeToggle compact />
        <button type="button" onClick={() => setOpen(v => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)]" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open}>
          {open ? <X size={19}/> : <Menu size={19}/>}
        </button>
      </div>
    </nav>
    <AnimatePresence>
      {open && <>
        <motion.button type="button" aria-label="Close navigation overlay" className="fixed inset-0 z-40 bg-black/40 md:hidden" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setOpen(false)}/>
        <motion.div className="mobile-nav-panel absolute left-0 right-0 top-full z-50 border-b border-[var(--border-subtle)] p-3 shadow-xl md:hidden" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.18}}>
          <div className="mx-auto grid max-w-[1440px] gap-1 px-1">
            {links.map(({to,label,section,Icon}) => <NavLink key={to} to={to} end={to === "/"} onClick={() => choose(section)} className={({isActive}) => `nav-link flex min-h-11 items-center gap-3 rounded-md px-3 text-sm ${isActive ? "nav-link-active" : ""}`}><Icon size={17}/>{label}</NavLink>)}
          </div>
        </motion.div>
      </>}
    </AnimatePresence>
  </header>;
}