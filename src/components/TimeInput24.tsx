"use client";

import { useEffect, useState } from "react";

interface TimeInput24Props {
  value: string;
  onChange: (value: string) => void;
  "aria-label"?: string;
  className?: string;
  id?: string;
  name?: string;
  placeholder?: string;
}

function clampHours(rawTwoDigits: string): string {
  const num = Number.parseInt(rawTwoDigits, 10);
  if (Number.isNaN(num)) return "00";
  return String(Math.min(23, Math.max(0, num))).padStart(2, "0");
}

function clampMinutes(rawTwoDigits: string): string {
  const num = Number.parseInt(rawTwoDigits, 10);
  if (Number.isNaN(num)) return "00";
  return String(Math.min(59, Math.max(0, num))).padStart(2, "0");
}

function formatTimeDigits(digits: string, isDeleting: boolean): string {
  if (!digits) return "";

  let d = digits.slice(0, 4);

  // If first digit > 2 (e.g. "9"), auto-prefix "0" -> "09"
  if (d.length === 1 && Number.parseInt(d, 10) > 2) {
    d = `0${d}`;
  }

  if (d.length === 1) {
    return d;
  }

  const hh = clampHours(d.slice(0, 2));

  if (d.length === 2) {
    return isDeleting ? hh : `${hh}:`;
  }

  if (d.length === 3) {
    const m1 = Math.min(5, Number.parseInt(d[2], 10) || 0);
    return `${hh}:${m1}`;
  }

  const mm = clampMinutes(d.slice(2, 4));
  return `${hh}:${mm}`;
}

export function TimeInput24({
  value,
  onChange,
  "aria-label": ariaLabel = "Время в 24-часовом формате",
  className = "",
  id,
  name,
  placeholder = "18:30",
}: TimeInput24Props) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const isDeleting = raw.length < display.length;
    let digits = raw.replace(/\D/g, "").slice(0, 4);

    // Allow backspacing smoothly past the auto-inserted colon
    if (isDeleting && display.endsWith(":") && !raw.includes(":")) {
      digits = digits.slice(0, -1);
    }

    const formatted = formatTimeDigits(digits, isDeleting);
    setDisplay(formatted);

    if (/^\d{2}:\d{2}$/.test(formatted)) {
      onChange(formatted);
    }
  };

  const handleBlur = () => {
    const digits = display.replace(/\D/g, "");
    if (!digits) {
      setDisplay(value);
      return;
    }

    let hh = "18";
    let mm = "00";

    if (digits.length === 1) {
      hh = `0${digits}`;
    } else if (digits.length === 2) {
      hh = clampHours(digits);
    } else if (digits.length === 3) {
      hh = clampHours(digits.slice(0, 2));
      mm = `${Math.min(5, Number.parseInt(digits[2], 10) || 0)}0`;
    } else {
      hh = clampHours(digits.slice(0, 2));
      mm = clampMinutes(digits.slice(2, 4));
    }

    const normalized = `${hh}:${mm}`;
    setDisplay(normalized);
    if (normalized !== value) {
      onChange(normalized);
    }
  };

  return (
    <input
      id={id}
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      maxLength={5}
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  );
}
