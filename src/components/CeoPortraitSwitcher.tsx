"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface CeoPortraitSwitcherProps {
  primarySrc?: string;
  secondarySrc?: string;
  alt?: string;
  className?: string;
  sizes?: string;
}

export function CeoPortraitSwitcher({
  primarySrc = "/images/sally1.jpg",
  secondarySrc = "/images/sally2.jpg",
  alt = "Salome Best (Sally), Founder and CEO of SallyDabs",
  className = "",
  sizes = "(max-width: 1024px) 100vw, 480px",
}: CeoPortraitSwitcherProps) {
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev === 0 ? 1 : 0));
    }, 4000);
    return () => clearInterval(timer);
  }, [paused]);

  const toggle = () => setActiveIndex((prev) => (prev === 0 ? 1 : 0));

  return (
    <div
      className={`group relative overflow-hidden cursor-pointer select-none ${className}`}
      onMouseEnter={() => {
        setPaused(true);
        toggle();
      }}
      onMouseLeave={() => setPaused(false)}
      onClick={toggle}
      role="button"
      tabIndex={0}
      aria-label="Toggle CEO Salome Best portrait photo"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <Image
        src={primarySrc}
        alt={`${alt} — Portrait 1`}
        fill
        sizes={sizes}
        className={`object-cover object-top transition-all duration-700 ${
          activeIndex === 0
            ? "opacity-100 scale-100"
            : "opacity-0 scale-[1.02]"
        }`}
      />
      <Image
        src={secondarySrc}
        alt={`${alt} — Portrait 2`}
        fill
        sizes={sizes}
        className={`object-cover object-top transition-all duration-700 ${
          activeIndex === 1
            ? "opacity-100 scale-100"
            : "opacity-0 scale-[1.02]"
        }`}
      />

      {/* Subtle indicator pill */}
      <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
        <span
          className={`h-1.5 w-1.5 rounded-full transition ${
            activeIndex === 0 ? "bg-[#E6A83A] scale-125" : "bg-white/50"
          }`}
        />
        <span
          className={`h-1.5 w-1.5 rounded-full transition ${
            activeIndex === 1 ? "bg-[#E6A83A] scale-125" : "bg-white/50"
          }`}
        />
      </div>
    </div>
  );
}
