"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Clock, MapPin, Pause, Phone, Play } from "lucide-react";
import type { SiteSettings } from "@/types/cms";

interface HeroSectionProps {
  settings: SiteSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-hero-bg]",
        { scale: 1.04 },
        { scale: 1, duration: 1.1, clearProps: "transform" }
      ).from(
        "[data-hero-stagger]",
        {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        },
        0.05
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  function toggleVideoPlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }

  return (
    <section
      ref={containerRef}
      className="relative isolate flex min-h-[min(86vh,760px)] flex-col justify-between overflow-hidden bg-[#0b1220] text-[#f1f5f9]"
    >
      {/* Фоновое видео на всю секцию */}
      <video
        ref={videoRef}
        data-hero-bg
        src="/videos/studio-reel.mp4"
        poster="/images/hero-atelier.png"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        aria-label="Фоновое видео мужской парикмахерской SARTAROSH"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />

      {/* Тёмно-синий скраб для читаемости типографики */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1220]/92 via-[#0b1220]/72 to-[#0b1220]/38"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#0b1220]/95 via-transparent to-[#0b1220]/35"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 pb-10 pt-16 sm:px-6 sm:pb-12 sm:pt-24 lg:pt-28">
        <div className="max-w-2xl">
          <h1
            data-hero-stagger
            className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#f1f5f9] sm:text-5xl lg:text-[3.25rem]"
          >
            {settings.heroTitle}
          </h1>

          <p
            data-hero-stagger
            className="mt-5 max-w-xl text-base leading-relaxed text-[#cbd5e1] sm:text-lg"
          >
            {settings.heroSubtitle}
          </p>

          <div
            data-hero-stagger
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#booking"
              className="inline-flex h-12 items-center justify-center rounded-sm bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {settings.heroPrimaryCta}
            </a>
            <a
              href="#services"
              className="inline-flex h-12 items-center justify-center rounded-sm border border-white/25 bg-[#0b1220]/60 px-5 text-sm font-semibold text-[#f1f5f9] backdrop-blur-xs transition-colors hover:bg-white/10"
            >
              {settings.heroSecondaryCta}
            </a>
          </div>
        </div>

        <div
          data-hero-stagger
          className="mt-12 flex flex-col gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
              <span className="text-sm leading-snug text-[#f1f5f9]">
                {settings.address}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                className="tabular-nums text-sm font-medium leading-snug text-[#f1f5f9] hover:text-[var(--accent-text)]"
              >
                {settings.phone}
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
              <span className="tabular-nums text-sm leading-snug text-[#cbd5e1]">
                {settings.workingHours}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={
              isPlaying ? "Поставить фон на паузу" : "Запустить фоновое видео"
            }
            className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 self-start rounded-sm border border-white/20 bg-[#0b1220]/65 px-3 text-xs font-medium text-[#f1f5f9] backdrop-blur-xs transition-colors hover:bg-white/10 sm:self-auto"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Пауза</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Смотреть</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
