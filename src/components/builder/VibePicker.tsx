"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import {
  type InvitationTheme,
  THEME_OPTIONS,
  THEME_STYLES,
} from "@/lib/invitation";

interface VibePickerProps {
  value: InvitationTheme;
  onChange: (theme: InvitationTheme) => void;
}

const SWATCH_PARTICLES = [
  { id: "sp1", left: "16%", top: "24%", size: 9, duration: 4.6, delay: 0, symbol: "✦" },
  { id: "sp2", left: "74%", top: "30%", size: 10, duration: 5.2, delay: 0.7, symbol: "♡" },
  { id: "sp3", left: "44%", top: "66%", size: 8, duration: 4.9, delay: 1.2, symbol: "✦" },
];

export function VibePicker({ value, onChange }: VibePickerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {THEME_OPTIONS.map((t) => {
        const active = value === t.id;
        const themeStyle = THEME_STYLES[t.id];

        return (
          <button
            key={t.id}
            type="button"
            data-testid={`theme-${t.id}`}
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={`group relative overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.98] ${
              active
                ? "border-[#F25C4D] ring-2 ring-[#F25C4D]/30"
                : "border-[#E7E0D8] hover:border-[#D6CDC2]"
            }`}
          >
            {/* Live gradient preview with subtle particles */}
            <div
              className="relative h-16 w-full overflow-hidden"
              style={{ background: themeStyle.background }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-6 h-16 w-16 rounded-full bg-white/20 blur-md"
              />

              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {SWATCH_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    className={`absolute select-none ${themeStyle.particle}`}
                    style={{ left: p.left, top: p.top, fontSize: p.size }}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: [0, -6, 0],
                            opacity: [0.35, 0.75, 0.35],
                          }
                    }
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    {p.symbol}
                  </motion.span>
                ))}
              </div>

              {active && (
                <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#F25C4D] text-white shadow-sm">
                  <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                </span>
              )}
            </div>

            {/* Label footer */}
            <div
              className={`flex items-center justify-between px-3 py-2 ${
                active ? "bg-[#FFF0EC]" : "bg-white"
              }`}
            >
              <span className="font-sans text-xs font-medium text-[#1C1917]">
                {t.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
