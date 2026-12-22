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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label={`${profile.name}, home`}>
          <Image className="brand-photo" src="/dolgion-avatar.webp" alt="" width={36} height={36} priority />
          <span className="brand-name">{profile.name}</span>
        </Link>

        <nav className="nav" aria-label="Main">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link className="btn btn-sm btn-ghost header-cta" href="/resume" aria-current={isActive("/resume") ? "page" : undefined}>
          Resume
        </Link>

        <button
          ref={buttonRef}
          type="button"
          className="menu-btn"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <nav id="mobile-menu" className="mobile-menu" hidden={!open} aria-label="Mobile">
        <ul className="shell">
          {nav.map((item) => (
            <li key={item.href}>
              <Link onClick={close} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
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
        <p className="shell mobile-meta">
          {profile.location} · {profile.availability}
        </p>
      </nav>
    </header>
  );
}
