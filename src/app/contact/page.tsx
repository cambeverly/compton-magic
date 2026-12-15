"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { SOCIAL_LINKS, VOLLEYBALL_URL } from "@/data/content";
import { ACADEMY_CONTACT } from "@/data/academy";
import { TransitionLink } from "@/components/TransitionProvider";
import { sound } from "@/lib/sound";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    sound.playClick();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 md:pt-32">
      <section className="mx-auto max-w-5xl px-6 md:px-10">
        {/* Compact Editorial Header (Centered) */}
        <div className="flex flex-col items-center border-b border-white/10 pb-8 text-center">
          <p className="meta text-[10px] tracking-[0.22em] text-[#efaa1f]">
            GET IN TOUCH · COMPTON MAGIC
          </p>
          <h1 className="font-display-caps mt-2.5 text-4xl text-[#ede8dd] sm:text-5xl md:text-6xl">
            CONTACT <span className="text-gold-gradient">US</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#ede8dd]/65">
            Questions about Compton Magic teams, Magic Boyz Academy, Magic
            Volleyball, tournaments, or brand partnerships — reach us directly.
          </p>
        </div>

        {/* Stacked & Centered Layout: Direct Message on Top, Wider Headquarters Below */}
        <div className="mt-10 flex flex-col items-center gap-8">
          {/* Top: Direct Message Form (Centered) */}
          <div className="w-full max-w-3xl rounded-3xl p-7 apple-glass md:p-10">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <CheckCircle2 className="h-14 w-14 text-[#efaa1f]" />
                <h2 className="font-display-caps mt-6 text-3xl text-[#ede8dd] md:text-4xl">
                  MESSAGE RECEIVED
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#ede8dd]/70">
                  Thank you, {name}. Our team at Compton Magic will review your{" "}
                  {topic.toLowerCase()} and follow up at {email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="mt-8 rounded-full px-6 py-3 apple-glass font-mono text-xs tracking-[0.16em] text-[#ede8dd] uppercase hover:bg-white/10"
                >
                  SEND ANOTHER MESSAGE
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <p className="meta text-[10px] tracking-[0.2em] text-[#efaa1f]">
                    DIRECT MESSAGE
                  </p>
                  <p className="mt-1.5 text-sm text-[#ede8dd]/65">
                    Select a topic and send a note straight to our staff.
                  </p>
                </div>

                <div>
                  <label className="meta block text-[10px] text-[#ede8dd]/65">
                    INQUIRY TYPE
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      "General Inquiry",
                      "Magic Boyz Academy",
                      "Magic Volleyball",
                      "Tournaments",
                      "Partnerships",
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setTopic(opt);
                        }}
                        className={`rounded-full px-4 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition-all ${
                          topic === opt
                            ? "crystal-glider text-white"
                            : "border border-white/12 bg-black/30 text-[#ede8dd]/65 hover:text-white"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cm-name"
                      className="meta block text-[10px] text-[#ede8dd]/65"
                    >
                      NAME *
                    </label>
                    <input
                      id="cm-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="First & Last Name"
                      className="mt-2 w-full rounded-2xl border border-white/15 bg-black/45 px-4 py-3.5 text-sm text-[#ede8dd] placeholder:text-[#ede8dd]/35 focus:border-[#efaa1f]/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cm-email"
                      className="meta block text-[10px] text-[#ede8dd]/65"
                    >
                      EMAIL *
                    </label>
                    <input
                      id="cm-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-2xl border border-white/15 bg-black/45 px-4 py-3.5 text-sm text-[#ede8dd] placeholder:text-[#ede8dd]/35 focus:border-[#efaa1f]/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cm-message"
                    className="meta block text-[10px] text-[#ede8dd]/65"
                  >
                    MESSAGE *
                  </label>
                  <textarea
                    id="cm-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="mt-2 w-full rounded-2xl border border-white/15 bg-black/45 px-4 py-3.5 text-sm text-[#ede8dd] placeholder:text-[#ede8dd]/35 focus:border-[#efaa1f]/70 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-3 rounded-full bg-[#efaa1f] px-8 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-[#0c0c0b] uppercase transition-all hover:bg-[#ffe082] hover:shadow-[0_0_32px_rgba(239,170,31,0.4)]"
                >
                  <span>SUBMIT MESSAGE</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>

          {/* Bottom: Wider Headquarters & Contact Info Card (Centered) */}
          <div className="w-full max-w-5xl rounded-3xl p-7 apple-glass md:p-9">
            <div className="grid gap-7 md:grid-cols-3 md:gap-8">
              {/* Facility / Address */}
              <div>
                <p className="meta text-[9.5px] tracking-[0.2em] text-[#efaa1f]">
                  HEADQUARTERS · THE MAGIC LAB
                </p>
                <a
                  href={ACADEMY_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 flex items-start gap-3.5 rounded-2xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-[#efaa1f]/50"
                >
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#efaa1f]" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display-caps text-lg text-[#f5f1e8] group-hover:text-[#ffe082]">
                      9106 PULSAR CT, STE E &amp; F
                    </p>
                    <p className="mt-0.5 text-xs text-[#ede8dd]/65">
                      Corona, CA 92883
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#efaa1f]/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>

              {/* Direct Phone & Email */}
              <div className="space-y-3 border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                <p className="meta text-[9.5px] tracking-[0.2em] text-[#ede8dd]/50">
                  DIRECT LINE &amp; EMAIL
                </p>
                <a
                  href={ACADEMY_CONTACT.phoneHref}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-[#f5f1e8] transition-colors hover:border-[#efaa1f]/50 hover:text-[#ffe082]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#efaa1f]" />
                  <span className="font-medium">
                    {ACADEMY_CONTACT.phoneDisplay}
                  </span>
                </a>
                <a
                  href={`mailto:${ACADEMY_CONTACT.email}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-[#f5f1e8] transition-colors hover:border-[#efaa1f]/50 hover:text-[#ffe082]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#efaa1f]" />
                  <span className="truncate font-medium">
                    {ACADEMY_CONTACT.email}
                  </span>
                </a>
              </div>

              {/* Social Links */}
              <div className="border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                <p className="meta text-[9.5px] tracking-[0.2em] text-[#ede8dd]/50">
                  SOCIAL CHANNELS
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {SOCIAL_LINKS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 font-mono text-[10px] tracking-[0.14em] text-[#ede8dd]/80 transition-colors hover:border-[#efaa1f]/50 hover:text-white"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#efaa1f]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Ecosystem Shortcuts */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.16em] uppercase">
              <TransitionLink
                href="/academy"
                className="text-[#ede8dd]/65 transition-colors hover:text-[#ffe082]"
              >
                Magic Boyz Academy →
              </TransitionLink>
              <span className="text-white/20">·</span>
              <a
                href={VOLLEYBALL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#efaa1f] transition-colors hover:text-[#ffe082]"
              >
                <span>Magic Volleyball</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
