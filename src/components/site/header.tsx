"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { PLAY_URL } from "@/lib/site";

import { Navigation } from "./navigation";

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    // The drawer stays visibility:hidden until its CSS transition starts, and hidden elements
    // can't take focus. Retry for a few frames instead of relying on transitionend, which never
    // fires with reduced motion.
    let frame = 0;
    const focusFirstLink = (attempts: number) => {
      const link = menu.current?.querySelector("a");
      link?.focus();
      if (link && document.activeElement !== link && attempts > 0) {
        frame = requestAnimationFrame(() => focusFirstLink(attempts - 1));
      }
    };
    focusFirstLink(30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    // The layout stays mounted between pages, so the browser's Back has to close the menu too.
    const close = () => setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", close);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", close);
    };
  }, [open]);

  return (
    <div className="drawer drawer-end">
      <input
        id="mobile-menu-drawer"
        type="checkbox"
        className="drawer-toggle"
        tabIndex={-1}
        aria-hidden="true"
        checked={open}
        onChange={(event) => setOpen(event.target.checked)}
      />
      <div className="drawer-content">
        <header className="navbar bg-base-200 shadow-lg relative z-50">
          <div className="navbar-start">
            <Link href="/" className="lg:mx-4">
              <Image
                src="/logo.svg"
                alt="Commander 2x2"
                width={157}
                height={32}
                unoptimized
                className="h-6 lg:h-8 w-auto"
              />
            </Link>
          </div>

          <div className="navbar-center hidden lg:flex">
            <Navigation listClass="menu menu-horizontal px-1" itemClass="hover:text-primary" />
          </div>

          <div className="navbar-end gap-2">
            <a href={PLAY_URL} className="btn btn-primary btn-sm lg:btn-md lg:mx-4">
              Jogar
            </a>
            {/* A real <button> (not a <label>) so the menu opens from the keyboard. */}
            <button
              ref={toggle}
              type="button"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-controls="mobile-menu"
              aria-expanded={open}
              className="btn btn-ghost btn-circle lg:hidden"
              onClick={() => setOpen(!open)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h8m-8 6h16"
                />
              </svg>
            </button>
          </div>
        </header>
      </div>
      <div className="drawer-side z-50 lg:hidden">
        <label htmlFor="mobile-menu-drawer" aria-label="Fechar menu" className="drawer-overlay" />
        <aside
          ref={menu}
          id="mobile-menu"
          className="menu min-h-full w-80 bg-base-200 p-4 shadow-2xl"
        >
          <div className="mb-8">
            <Image
              src="/logo.svg"
              alt="Commander 2x2"
              width={157}
              height={32}
              unoptimized
              className="h-8 w-auto"
            />
          </div>
          <Navigation
            listClass="menu-vertical gap-2"
            itemClass="btn btn-ghost justify-start"
            showIcons
            // The layout stays mounted between pages, so the menu has to be closed by hand.
            onNavigate={() => setOpen(false)}
          />
        </aside>
      </div>
    </div>
  );
}
