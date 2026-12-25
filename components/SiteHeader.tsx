"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav, profile } from "@/data/profile";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("menu-open");
    // the menu covers the page, so the keyboard stays out of what is behind it
    const behind = document.querySelectorAll<HTMLElement>("#main, .footer");
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const isActive = (href: string, also: string[] = []) =>
    href === "/" ? pathname === "/" : [href, ...also].some((h) => pathname === h || pathname.startsWith(`${h}/`));

  return (
    <header className="header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label={`${profile.name}, home`}>
          <Image className="brand-photo" src="/dolgion-avatar.webp" alt="" width={36} height={36} priority />
          <span className="brand-name">{profile.name}</span>
        </Link>

        <button
          ref={buttonRef}
          type="button"
          className="menu-btn"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
        >
          {open ? "Close" : "Menu"}
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      <nav id="site-menu" className="site-menu" hidden={!open} aria-label="Main">
        <ul className="shell">
          {nav.map((item) => (
            <li key={item.href}>
              <Link onClick={close} href={item.href} aria-current={isActive(item.href, item.also) ? "page" : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link onClick={close} href="/resume" aria-current={isActive("/resume") ? "page" : undefined}>
              Resume
            </Link>
          </li>
        </ul>
        <p className="shell site-menu-meta">
          {profile.location} · {profile.availability}
        </p>
      </nav>
    </header>
  );
}
