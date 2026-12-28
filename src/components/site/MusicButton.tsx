"use client";
import { useEffect } from "react";
import { bootMusic, toggleMusic, useMusic } from "@/lib/music";

/** The site's music, on or off. Four bars: they move while it plays and are struck through when it does not. */
export function MusicButton({ label, turnOn, turnOff, className = "" }: { label: string; turnOn: string; turnOff: string; className?: string }) {
  const on = useMusic();
  useEffect(() => bootMusic(), []);
  return (
    <button type="button" data-music="" aria-pressed={on} aria-label={label} title={on ? turnOff : turnOn} onClick={toggleMusic} className={`inline-grid size-11 place-items-center ${className}`}>
      <span aria-hidden="true" className={`eq ${on ? "eq-on" : ""}`}><i /><i /><i /><i /></span>
    </button>
  );
}
