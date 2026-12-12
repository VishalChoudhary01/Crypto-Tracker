import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import { useIconHover } from "@animateicons/react";
import {
  MenuIcon,
  MoonIcon,
  SunIcon,
  XIcon,
} from "@animateicons/react/lucide";
import Logo from "./Logo";
import { setActiveSection } from "../features/filterSlice";

const links = [
  { to: "/", label: "Markets", section: "all" },
  { to: "/trending", label: "Trending", section: "trending" },
  { to: "/savedcoins", label: "Watchlist", section: "saved" },
];

function AnimatedNavItem({ to, label, section, onSelect }) {
  const location = useLocation();
  const isActive = to === "/" ? location.pathname === "/" : location.pathname === to;

  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={() => onSelect(section)}
      aria-current={isActive ? "page" : undefined}
      className={`header-nav-link inline-flex min-h-11 items-center justify-center text-[13px] transition-colors ${isActive ? "is-active" : ""}`}
    >
      <span>{label}</span>
      {isActive && (
        <motion.span
          layoutId="header-nav-indicator"
          className="header-nav-indicator"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          aria-hidden="true"
        />
      )}
    </NavLink>
  );
}

function ThemeToggle({ theme, setTheme, compact = false }) {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });
  const firstRender = useRef(true);
  const Icon = theme === "dark" ? SunIcon : MoonIcon;
  const nextTheme = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    ref.current?.startAnimation();
  }, [theme, ref]);

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      className={`header-theme-toggle inline-flex items-center justify-center ${compact ? "h-10 w-10" : "h-10 w-10"}`}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
    >
      <Icon ref={ref} size={19} strokeWidth={1.7} />
    </button>
  );
}

function MobileMenuToggle({ open, onClick, controlsId }) {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });
  const firstRender = useRef(true);
  const Icon = open ? XIcon : MenuIcon;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    ref.current?.startAnimation();
  }, [open, ref]);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      className="header-mobile-toggle inline-flex h-10 w-10 items-center justify-center"
      aria-label={open ? "Close navigation" : "Open navigation"}
      aria-expanded={open}
      aria-controls={controlsId}
    >
      <Icon ref={ref} size={19} strokeWidth={1.7} />
    </button>
  );
}

const initialTheme = () => {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem("crypto-tracker-theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
};

export default function Navbar() {
  const [theme, setTheme] = useState(initialTheme);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem("crypto-tracker-theme", theme);
    } catch {
      // Theme still works for the current session when storage is unavailable.
    }
  }, [theme]);

  const choose = (section) => {
    dispatch(setActiveSection(section));
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-50 w-full border-b border-[var(--border-subtle)]">
      <nav
        className="header-nav-layout mx-auto grid h-[68px] w-full max-w-[1440px] items-center px-4 sm:px-6 lg:px-10"
        aria-label="Main navigation"
      >
        <div className="header-brand min-w-0">
          <Logo variant="responsive" size="md" showTagline />
        </div>

        <div className="header-navigation hidden items-center md:flex" aria-label="Primary navigation">
          {links.map((link) => (
            <AnimatedNavItem key={link.to} {...link} onSelect={choose} />
          ))}
        </div>

        <div className="header-utilities hidden items-center justify-self-end md:flex">
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>

        <div className="header-mobile-actions flex items-center justify-self-end md:hidden">
          <ThemeToggle theme={theme} setTheme={setTheme} compact />
          <MobileMenuToggle open={open} controlsId="mobile-primary-navigation" onClick={() => setOpen((current) => !current)} />
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation overlay"
              className="mobile-nav-backdrop fixed inset-0 z-40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              id="mobile-primary-navigation"
              aria-label="Mobile navigation"
              className="mobile-nav-panel absolute z-50 md:hidden"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="mobile-nav-items grid gap-0">
                {links.map((link) => (
                  <AnimatedNavItem key={link.to} {...link} onSelect={choose} />
                ))}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
