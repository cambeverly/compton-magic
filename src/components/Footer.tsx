"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS, SOCIAL_LINKS } from "@/data/content";
import { TransitionLink } from "@/components/TransitionProvider";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0c0c0b]">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/brand/crest.png"
                alt="Compton Magic Crest"
                className="h-12 w-12 object-contain"
              />
              <div>
                <p className="font-display-caps text-2xl text-[#ede8dd]">
                  COMPTON MAGIC
                </p>
                <p className="meta text-[10px] text-[#efaa1f]">
                  A BROTHERHOOD THAT LASTS FOREVER
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#ede8dd]/60">
              Established in 1993. One of the premier elite youth grassroots
              basketball programs in the nation — built on a Lead By Example
              mentality, academic discipline, and lifelong brotherhood.
            </p>
            <div className="mt-6 border-l border-[#efaa1f]/50 pl-4">
              <p className="meta text-[10px] text-[#ede8dd]/45">THE MAGIC LAB</p>
              <p className="mt-1 text-sm text-[#ede8dd]/80">
                9106 Pulsar Ct, Corona, CA 92883
              </p>
            </div>
          </div>

          {/* Site Links */}
          <div className="md:col-span-4">
            <p className="meta text-[#ede8dd]/45">EXPLORE</p>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {NAV_ITEMS.map((item) => (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  className="font-mono text-xs tracking-[0.14em] text-[#ede8dd]/70 transition-colors hover:text-[#ffe082]"
                >
                  {item.label}
                </TransitionLink>
              ))}
            </div>
          </div>

          {/* Socials & Mission */}
          <div className="md:col-span-3">
            <p className="meta text-[#ede8dd]/45">CONNECT</p>
            <div className="mt-5 flex flex-col gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-between border-b border-white/8 pb-2 font-mono text-xs tracking-[0.14em] text-[#ede8dd]/75 transition-colors hover:border-[#efaa1f]/50 hover:text-white"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#efaa1f] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-8 md:flex-row md:items-center">
          <p className="meta text-[10px] text-[#ede8dd]/40">
            © 2026 COMPTON MAGIC · NONPROFIT 501(C) ORGANIZATION
          </p>
          <p className="meta text-[10px] text-[#ede8dd]/40">
            EQUALITY · PEACE · CHANGE · JUSTICE
          </p>
        </div>
      </div>
    </footer>
  );
}
