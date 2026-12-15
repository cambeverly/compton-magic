import React from "react";
import { ArrowUpRight } from "lucide-react";
import { PARTNERS } from "@/data/content";
import { TransitionLink } from "@/components/TransitionProvider";

export default function PartnersPage() {
  return (
    <div className="min-h-screen pt-28 pb-24 md:pt-36">
      <section className="mx-auto max-w-7xl px-6 md:px-10">
        <p className="meta text-[#efaa1f]">GLOBAL BRANDS · 20+ YEAR ALLIANCES</p>
        <h1 className="font-display-caps mt-4 text-[clamp(3rem,8vw,6.8rem)] text-[#ede8dd]">
          OUR <span className="text-gold-gradient">PARTNERS</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#ede8dd]/75 md:text-lg">
          Compton Magic partners with category-defining brands who share our
          commitment to developing student-athletes, elevating culture, and
          investing in the next generation.
        </p>

        <div className="dim-gallery mt-16 grid gap-6 md:grid-cols-2">
          {PARTNERS.map((partner) => (
            <a
              key={partner.name}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="dim-item group flex flex-col justify-between rounded-3xl p-8 apple-glass transition-colors hover:bg-white/[0.07]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-6">
                  <div className="flex h-14 items-center">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-h-11 max-w-[170px] object-contain invert contrast-125"
                    />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[#efaa1f] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                <p className="meta mt-6 text-[10px] text-[#efaa1f]">
                  {partner.tier}
                </p>
                <h2 className="font-display-caps mt-2 text-2xl text-[#ede8dd] md:text-3xl">
                  {partner.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#ede8dd]/70">
                  {partner.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Partnership Inquiry CTA */}
        <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 apple-glass md:flex-row md:items-center md:p-10">
          <div>
            <p className="meta text-[#efaa1f]">WORK WITH COMPTON MAGIC</p>
            <h2 className="font-display-caps mt-2 text-3xl text-[#ede8dd]">
              INTERESTED IN PARTNERING?
            </h2>
          </div>
          <TransitionLink
            href="/contact"
            className="inline-flex items-center gap-2.5 rounded-full bg-[#efaa1f] px-7 py-4 font-mono text-xs tracking-[0.16em] text-[#0c0c0b] uppercase transition-colors hover:bg-[#ffe082]"
          >
            <span>CONNECT WITH OUR TEAM</span>
            <ArrowUpRight className="h-4 w-4" />
          </TransitionLink>
        </div>
      </section>
    </div>
  );
}
