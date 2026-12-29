"use client";

import { useEffect, useRef, useState } from "react";

const BRIEF_REQUIREMENTS = [
  "Develop an original design concept of your choice.",
  "Demonstrate creativity through your choice of layout, colours, typography, and visual elements.",
  "Ensure the final design is clean, attractive, and professionally presented.",
  "Include a brief explanation of your design concept and the creative approach used.",
];

const STEPS = [
  {
    label: "Step 1",
    title: "Define the problem",
    bullets: [
      "Reviewed the brief, business goals, and user friction points before opening any design tool.",
      "Combined market research with design thinking to identify core barriers for therapy seekers: hidden copays, unclear network status, and cluttered provider lists.",
      "Scoped a focused two-step booking flow around upfront pricing clarity and immediate availability.",
    ],
  },
  {
    label: "Step 2",
    title: "Explore and wireframe",
    bullets: [
      "Mapped a streamlined flow from Curated Therapist Matches to a Zero-Surprise Cost Breakdown.",
      "Eliminated unnecessary intermediate steps to reduce cognitive load for stressed care seekers.",
      "Structured card hierarchy so insurance verification, copay, and next-48-hour slots scan in seconds.",
    ],
  },
  {
    label: "Step 3",
    title: "Prototype and validate",
    bullets: [
      "Built a live, interactive prototype in HTML, CSS, and React via Figma Make instead of static screens.",
      "Implemented Light and Dark mode switching, active filter pills, time-slot selection, and view transitions.",
      "Tested responsive behavior across desktop and mobile viewports to catch layout friction early.",
    ],
  },
  {
    label: "Step 4",
    title: "Build and polish",
    bullets: [
      "Generated 100% accessible Light and Dark color ramps using Color-Ramp.com.",
      "Structured clean semantic tokens and a fluid responsive typescale for future updates.",
      "Delivered a production-ready interactive experience backed by WCAG 2.2 AA/AAA contrast.",
    ],
  },
];

const COLOR_SYSTEM = [
  {
    role: "Page Canvas",
    lightToken: "Warm Alabaster 50 (#F8F8F8)",
    darkToken: "Obsidian Slate 50 (#070E0C)",
    wcag: "Base surface",
  },
  {
    role: "Card & Elevated Surface",
    lightToken: "Ivory 50 (#FFFFF0)",
    darkToken: "Obsidian Slate 100 (#19211F)",
    wcag: "Base surface",
  },
  {
    role: "Card Borders & Dividers",
    lightToken: "Ivory 100 (#E3E3D4)",
    darkToken: "Obsidian Slate 200 (#2C3432)",
    wcag: "3:1+ UI boundary",
  },
  {
    role: "Primary Text",
    lightToken: "Obsidian Slate 900 (#18201E)",
    darkToken: "Obsidian Slate 900 (#DAE4E1)",
    wcag: "Light: 15.64:1 (AAA) / Dark: 12.64:1 (AAA)",
  },
  {
    role: "Secondary Text",
    lightToken: "Muted Slate 600 (#4D5B57)",
    darkToken: "Muted Slate 700 (#9FAEAA)",
    wcag: "Light: 6.70:1 (AA) / Dark: 7.12:1 (AAA)",
  },
  {
    role: "Primary Brand & CTA",
    lightToken: "Deep Pine 700 (#184E47) + #FFFFFF text",
    darkToken: "Deep Pine 700 (#81B6AE) + #070E0C text",
    wcag: "Light: 9.46:1 (AAA) / Dark: 8.57:1 (AAA)",
  },
  {
    role: "Primary Hover",
    lightToken: "Midnight Pine 800 (#103833)",
    darkToken: "Deep Pine 800 (#9BD1C8)",
    wcag: "High-contrast hover state",
  },
  {
    role: "Verified & Trust Badges",
    lightToken: "Sage Mint 50 (#E6F4EE) + Forest Emerald 700 (#115239)",
    darkToken: "Forest Emerald 100 (#002813) + Forest Emerald 800 (#97D5B6)",
    wcag: "Light: 8.10:1 (AAA) / Dark: 9.53:1 (AAA)",
  },
  {
    role: 'Featured Accent ("Best Match")',
    lightToken: "Soft Lavender 50 (#F3EEF9) + Deep Plum 700 (#52337A)",
    darkToken: "Deep Plum 100 (#271C38) + Soft Lavender 800 (#D8C6F0)",
    wcag: "Light: 8.45:1 (AAA) / Dark: 8.62:1 (AAA)",
  },
];

const TYPE_SCALE = [
  {
    token: "--text-xs",
    role: "Legal footnotes & fine print",
    mobile: "12px (0.75rem)",
    desktop: "13px (0.8125rem)",
    clamp: "clamp(0.75rem, 0.72rem + 0.14vw, 0.8125rem)",
  },
  {
    token: "--text-sm",
    role: "Metadata, tags, badges & filter pills",
    mobile: "14px (0.875rem)",
    desktop: "15px (0.9375rem)",
    clamp: "clamp(0.875rem, 0.85rem + 0.14vw, 0.9375rem)",
  },
  {
    token: "--text-base",
    role: "Primary body copy, bios & form inputs",
    mobile: "16px (1rem)",
    desktop: "18px (1.125rem)",
    clamp: "clamp(1rem, 0.94rem + 0.28vw, 1.125rem)",
  },
  {
    token: "--text-lg",
    role: "Card subheadings & copay highlights",
    mobile: "18px (1.125rem)",
    desktop: "21px (1.3125rem)",
    clamp: "clamp(1.125rem, 1.04rem + 0.42vw, 1.3125rem)",
  },
  {
    token: "--text-xl",
    role: "Provider names & section titles (Lora)",
    mobile: "22px (1.375rem)",
    desktop: "28px (1.75rem)",
    clamp: "clamp(1.375rem, 1.21rem + 0.85vw, 1.75rem)",
  },
  {
    token: "--text-2xl",
    role: "Page hero headline (Lora)",
    mobile: "28px (1.75rem)",
    desktop: "40px (2.5rem)",
    clamp: "clamp(1.75rem, 1.42rem + 1.69vw, 2.5rem)",
  },
];

export default function ClearPathCarePage() {
  const [showStickyBar, setShowStickyBar] = useState(false);
  const heroCtasRef = useRef(null);

  useEffect(() => {
    const target = heroCtasRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="clearpath-scope min-h-screen w-full bg-[#F8F8F8] text-[#18201E] font-normal leading-[1.5] selection:bg-[#184E47] selection:text-white">
      {/* Scoped overrides to neutralize global portfolio link, list, and line-height styles */}
      <style>{`
        .clearpath-scope {
          line-height: 1.5;
        }
        .clearpath-scope section {
          padding: 2.5rem;
        }
        .clearpath-scope p,
        .clearpath-scope li {
          line-height: 1.5;
        }
        .clearpath-scope h1,
        .clearpath-scope h2,
        .clearpath-scope h3 {
          line-height: 1.2 !important;
          margin-top: 0 !important;
        }
        .clearpath-scope a,
        .clearpath-scope a:visited {
          text-decoration: none;
        }
        .clearpath-scope a.clearpath-cta-primary,
        .clearpath-scope a.clearpath-cta-primary:visited,
        .clearpath-scope a.clearpath-cta-primary:hover,
        .clearpath-scope a.clearpath-cta-primary:focus-visible {
          color: #ffffff !important;
          text-decoration: none !important;
        }
        .clearpath-scope a.clearpath-cta-secondary,
        .clearpath-scope a.clearpath-cta-secondary:visited,
        .clearpath-scope a.clearpath-inline-link,
        .clearpath-scope a.clearpath-inline-link:visited {
          color: #184E47 !important;
        }
        .clearpath-scope a.clearpath-cta-secondary:hover,
        .clearpath-scope a.clearpath-cta-secondary:focus-visible {
          color: #103833 !important;
          text-decoration: none !important;
        }
        .clearpath-scope a.clearpath-inline-link:hover,
        .clearpath-scope a.clearpath-inline-link:focus-visible {
          color: #103833 !important;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .clearpath-scope a:focus-visible {
          outline: 2px solid #184E47;
          outline-offset: 3px;
          border-radius: 6px;
        }
        .clearpath-scope ul {
          list-style: none !important;
          margin-left: 0 !important;
        }
      `}</style>

      {/* Dynamic Slide-Down Top Bar (appears only after scrolling past hero CTAs) */}
      <nav
        aria-hidden={!showStickyBar}
        className={`fixed top-0 left-0 right-0 z-30 border-b border-[#E3E3D4] bg-[#fff]/50 backdrop-blur-md transition-transform duration-300 ease-out ${
          showStickyBar
            ? "translate-y-0 pointer-events-auto shadow-md"
            : "-translate-y-full pointer-events-none"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-end gap-6 px-6 py-3.5">
          <a
            href="https://clearpath-care.figma.site/"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={showStickyBar ? 0 : -1}
            aria-label="Launch Live Prototype (opens in a new tab)"
            className="group clearpath-cta-primary inline-flex items-center justify-center gap-2 rounded-full bg-[#184E47] px-8 py-2 text-sm font-semibold hover:bg-[#103833] transition-colors"
          >
            <span>Launch Live Prototype</span>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
          <a
            href="#rationale"
            tabIndex={showStickyBar ? 0 : -1}
            className="group clearpath-inline-link inline-flex items-center gap-2 text-sm font-semibold transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            <span>Read Design Rationale</span>
          </a>
        </div>
      </nav>

      {/* Full-Viewport Hero */}
      <header className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-[#18201E] sm:text-5xl md:text-6xl leading-[1.2]">
          ClearPath Care - AI-Accelerated Product Design Case Study
        </h1>

        <p className="mt-6 max-w-2xl text-lg font-normal text-[#333F3C] leading-[1.5]">
          A product design and rapid code prototyping case study by Ricardo Zea - exploring a &ldquo;Zero-Surprise&rdquo; therapist match and booking flow built with design thinking, market research, WCAG 2.2 AA/AAA Light and Dark mode design systems, and AI-accelerated workflows.
        </p>

        <div
          ref={heroCtasRef}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        >
          <a
            href="https://clearpath-care.figma.site/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Launch Live Prototype (opens in a new tab)"
            className="group clearpath-cta-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#184E47] px-8 py-2 text-base font-semibold shadow-sm hover:bg-[#103833] transition-colors"
          >
            <span>Launch Live Prototype</span>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>

          <a
            href="#rationale"
            className="group clearpath-cta-secondary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-0 py-2 text-base font-semibold transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            <span>Read Design Rationale</span>
          </a>
        </div>
      </header>

      {/* Main Narrative Content */}
      <main id="rationale" className="mx-auto max-w-4xl space-y-16 px-6 pb-28 pt-12">
        {/* Section 1: Autonomous Execution & Brief Requirements */}
        <section className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-8 sm:p-10">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18201E] leading-[1.2]">
            Execution &amp; Creative Approach
          </h2>

          <p className="mt-4 text-base font-normal text-[#333F3C] leading-[1.5]">
            ClearPath Care was designed and built from a concise four-bullet brief with minimal instructions - demonstrating how design thinking, market research, and AI-accelerated workflows turn open-ended requirements into a shipped, interactive product:
          </p>

          <ul className="mt-5 space-y-2.5 rounded-xl border border-[#E3E3D4] bg-[#F8F8F8] py-5 pr-5 !pl-[1.5rem] text-base font-normal text-[#18201E] leading-[1.5]">
            {BRIEF_REQUIREMENTS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#184E47]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-base font-normal text-[#333F3C] leading-[1.5]">
            To turn minimal instructions into action, I followed a structured four-step process combining product discovery, rapid code prototyping, and accessible design systems:
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {STEPS.map((step) => (
              <div
                key={step.label}
                className="rounded-xl border border-[#E3E3D4] bg-[#F8F8F8] p-6"
              >
                <span className="inline-block rounded-md bg-[#184E47] px-3 py-1 mb-4 leading-4 text-xs font-bold uppercase tracking-wider text-white">
                  {step.label}
                </span>

                <h3 className="mt-3 text-xl font-bold text-[#18201E] leading-[1.2]">
                  {step.title}
                </h3>

                <ul className="mt-3.5 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !p-0">
                  {step.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: The 3 Pillars (Typography, Color, Accessibility) */}
        <section className="space-y-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18201E] leading-[1.2]">
              The 3 Pillars Every Designer Must Master
            </h2>
            <p className="mt-3 text-base font-normal text-[#333F3C] leading-[1.5]">
              Every designer has to dominate three core areas: <strong>Typography</strong>, <strong>Color</strong>, and <strong>Accessibility</strong>. Here is how those three pillars shaped this build:
            </p>
          </div>

          <div className="grid gap-6">
            {/* Typography Card */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <span className="inline-block rounded-md bg-[#184E47] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Pillar 1
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                Typography
              </h3>
              <ul className="mt-4 space-y-2.5 text-base font-normal text-[#333F3C] leading-[1.5]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Editorial serif headings (<strong>Lora</strong>) paired with clean geometric UI copy (<strong>Figtree</strong>).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Fluidly scaled via CSS <code className="rounded bg-[#F8F8F8] px-1.5 py-0.5 text-xs font-mono text-[#18201E]">clamp()</code> from a <strong>16px base font size on mobile</strong> up to an <strong>18px max base font size on desktop</strong>.
                  </span>
                </li>
              </ul>
            </div>

            {/* Color Card */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <span className="inline-block rounded-md bg-[#184E47] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Pillar 2
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                Color
              </h3>
              <ul className="mt-4 space-y-2.5 text-base font-normal text-[#333F3C] leading-[1.5]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Generated using{" "}
                    <a
                      href="https://color-ramp.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="clearpath-inline-link font-semibold"
                    >
                      Color-Ramp.com
                    </a>{" "}
                    in perceptually uniform <strong>OKLCH color spaces</strong> across Light and Dark modes.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Grounded in Warm Alabaster, Ivory, Deep Pine, Forest Emerald, and Soft Lavender/Deep Plum to avoid sterile clinical blues.
                  </span>
                </li>
              </ul>
            </div>

            {/* Accessibility Card */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <span className="inline-block rounded-md bg-[#184E47] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Pillar 3
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                Accessibility
              </h3>
              <ul className="mt-4 space-y-2.5 text-base font-normal text-[#333F3C] leading-[1.5]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Verified with{" "}
                    <a
                      href="https://color-ramp.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="clearpath-inline-link font-semibold"
                    >
                      Color-Ramp.com
                    </a>{" "}
                    to meet <strong>WCAG 2.2 AA and AAA</strong> contrast ratios (6.70:1 to 16.46:1) in both themes.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>
                    Backed by a custom fluid typescale to preserve comfortable reading across any viewport size.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Grounded Calm Color System Table */}
        <section className="space-y-4">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#18201E] leading-[1.2]">
              The &ldquo;Grounded Calm&rdquo; Color System (Light &amp; Dark Modes)
            </h3>
            <p className="mt-1.5 text-base font-normal text-[#333F3C] leading-[1.5]">
              Generated and verified for WCAG 2.2 AA/AAA compliance via{" "}
              <a
                href="https://color-ramp.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="clearpath-inline-link font-semibold"
              >
                Color-Ramp.com
              </a>
              .
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0]">
            <table className="w-full border-collapse text-left text-sm leading-[1.5]">
              <thead>
                <tr className="border-b border-[#E3E3D4] bg-[#F8F8F8] text-[#18201E]">
                  <th className="px-4 py-3.5 font-semibold">Role / Semantic Token</th>
                  <th className="px-4 py-3.5 font-semibold">Light Mode Token &amp; Hex</th>
                  <th className="px-4 py-3.5 font-semibold">Dark Mode Token &amp; Hex</th>
                  <th className="px-4 py-3.5 font-semibold">WCAG Contrast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3D4] text-[#333F3C]">
                {COLOR_SYSTEM.map((row) => (
                  <tr key={row.role} className="hover:bg-[#F8F8F8]/60">
                    <td className="px-4 py-3 font-semibold text-[#18201E]">{row.role}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.lightToken}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.darkToken}</td>
                    <td className="px-4 py-3 font-medium text-[#115239]">{row.wcag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Fluid Responsive Typescale Table */}
        <section className="space-y-4">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#18201E] leading-[1.2]">
              Fluid Responsive Typescale
            </h3>
            <p className="mt-1.5 text-base font-normal text-[#333F3C] leading-[1.5]">
              Scales smoothly from a 16px base font size on mobile to an 18px max base font size on desktop across any viewport size.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0]">
            <table className="w-full border-collapse text-left text-sm leading-[1.5]">
              <thead>
                <tr className="border-b border-[#E3E3D4] bg-[#F8F8F8] text-[#18201E]">
                  <th className="px-4 py-3.5 font-semibold">Token</th>
                  <th className="px-4 py-3.5 font-semibold">Usage Role</th>
                  <th className="px-4 py-3.5 font-semibold">Mobile Min</th>
                  <th className="px-4 py-3.5 font-semibold">Desktop Max</th>
                  <th className="px-4 py-3.5 font-semibold">Fluid CSS Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3D4] text-[#333F3C]">
                {TYPE_SCALE.map((row) => (
                  <tr key={row.token} className="hover:bg-[#F8F8F8]/60">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#184E47]">
                      {row.token}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#18201E]">{row.role}</td>
                    <td className="px-4 py-3">{row.mobile}</td>
                    <td className="px-4 py-3">{row.desktop}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.clamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5: Interactive Live Prototype */}
        <section className="rounded-2xl border border-[#184E47]/25 bg-[#E6F4EE]/60 p-8 sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-[#18201E] leading-[1.2]">
            Explore the Interactive Prototype
          </h2>

          <ul className="mt-4 space-y-2.5 text-base font-normal text-[#333F3C] leading-[1.5]">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
              <span>
                Test the live ClearPath Care prototype directly in your browser - built through rapid code prototyping with real React state, responsive layouts, and WCAG 2.2 AA/AAA Light and Dark mode tokens.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
              <span>
                Try switching themes, filtering therapist matches, selecting upcoming time slots, and stepping through the Zero-Surprise Cost Breakdown flow.
              </span>
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href="https://clearpath-care.figma.site/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Launch Live Prototype (opens in a new tab)"
              className="group clearpath-cta-primary inline-flex items-center justify-center gap-2 rounded-full bg-[#184E47] px-8 py-3 text-sm font-semibold hover:bg-[#103833] transition-colors"
            >
              <span>Launch Live Prototype</span>
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>
          </div>
        </section>

        {/* Section 6: Tools & AI-Accelerated Workflow */}
        <section className="space-y-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18201E] leading-[1.2]">
              Tools &amp; AI-Accelerated Workflow
            </h2>
            <p className="mt-2 text-base font-normal text-[#333F3C] leading-[1.5]">
              How each tool contributed to market research, design thinking, rapid code prototyping, and shipping ClearPath Care:
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Gemini */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#184E47]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2C12.4 7.3 16.7 11.6 22 12C16.7 12.4 12.4 16.7 12 22C11.6 16.7 7.3 12.4 2 12C7.3 11.6 11.6 7.3 12 2Z" />
                  </svg>
                </span>
                <h3 className="font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                  Gemini
                </h3>
              </div>
              <ul className="mt-4 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !pl-0">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Market research, product strategy, and UX architecture.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Prompt engineering for rapid code prototyping.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Case study structure and design rationale.</span>
                </li>
              </ul>
            </div>

            {/* Figma Make */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#184E47]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M8.5 2h3.5v7H8.5a3.5 3.5 0 1 1 0-7z" />
                    <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
                    <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" />
                    <path d="M8.5 9H12v7H8.5a3.5 3.5 0 1 1 0-7z" />
                    <path d="M8.5 16H12v3.5a3.5 3.5 0 1 1-3.5-3.5z" />
                  </svg>
                </span>
                <h3 className="font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                  Figma Make
                </h3>
              </div>
              <ul className="mt-4 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !pl-0">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Interactive UI prototyping in React and CSS.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>WCAG 2.2 AA/AAA Light and Dark mode theme tokens.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Live responsive prototype hosting.</span>
                </li>
              </ul>
            </div>

            {/* Devin */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#184E47]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="8 8 4 12 8 16" />
                    <polyline points="16 8 20 12 16 16" />
                    <line x1="13" y1="6" x2="11" y2="18" />
                  </svg>
                </span>
                <h3 className="font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                  Devin
                </h3>
              </div>
              <ul className="mt-4 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !pl-0">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Local Next.js project integration.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Custom route and whitelist setup.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Production code refinement.</span>
                </li>
              </ul>
            </div>

            {/* Vercel */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#184E47]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 4L22 20H2L12 4Z" />
                  </svg>
                </span>
                <h3 className="font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                  Vercel
                </h3>
              </div>
              <ul className="mt-4 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !pl-0">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Zero-config Next.js edge deployments.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Instant preview URLs for rapid iteration.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Production analytics and Core Web Vitals tracking.</span>
                </li>
              </ul>
            </div>

            {/* GitHub */}
            <div className="rounded-2xl border border-[#E3E3D4] bg-[#FFFFF0] p-6">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#184E47]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </span>
                <h3 className="font-serif text-xl font-bold text-[#18201E] leading-[1.2]">
                  GitHub
                </h3>
              </div>
              <ul className="mt-4 space-y-2 text-base font-normal text-[#333F3C] leading-[1.5] !pl-0">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Version control for tokens and components.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Automated CI/CD deployment triggers to Vercel.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#184E47]" />
                  <span>Clean commit history across design and code iterations.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Credits Footer */}
        <footer className="border-t border-[#E3E3D4] pt-8 text-center text-sm font-normal text-[#4D5B57] leading-[1.5]">
          Designed and built by Ricardo Zea - ClearPath Care product design case study.
        </footer>
      </main>
    </div>
  );
}