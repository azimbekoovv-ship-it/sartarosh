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
      tl.from("[data-hero-stagger]", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        clearProps: "transform,opacity",
      }).from(
        "[data-hero-visual]",
        {
          clipPath: "inset(0 0 12% 0)",
          opacity: 0.85,
          duration: 0.8,
          clearProps: "clipPath,opacity",
        },
        "-=0.45"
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
      className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:pt-20"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start lg:col-span-6">
          <h1
            data-hero-stagger
            className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[var(--ink)] sm:text-4xl lg:text-[2.75rem]"
          >
            {settings.heroTitle}
          </h1>

          <p
            data-hero-stagger
            className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg"
          >
            {settings.heroSubtitle}
          </p>

          <div data-hero-stagger className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#booking"
              className="inline-flex h-12 items-center justify-center rounded-sm bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              {settings.heroPrimaryCta}
            </a>
            <a
              href="#services"
              className="inline-flex h-12 items-center justify-center rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-raised)]"
            >
              {settings.heroSecondaryCta}
            </a>
          </div>

          <div
            data-hero-stagger
            className="mt-10 grid w-full grid-cols-1 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-3"
          >
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div className="text-sm leading-snug text-[var(--ink)]">
                {settings.address}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                className="tabular-nums text-sm font-medium leading-snug text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {settings.phone}
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div className="tabular-nums text-sm leading-snug text-[var(--ink-muted)]">
                {settings.workingHours}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <figure
            data-hero-visual
            className="overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface)] p-2"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-[2px] bg-[#141816]">
              <video
                ref={videoRef}
                src="/videos/studio-reel.mp4"
                poster="/images/hero-atelier.png"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                aria-label="Видеоролик атмосферы мужской парикмахерской SARTAROSH"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-3 px-2 pb-1 pt-3 text-xs text-[var(--ink-muted)]">
              <span>Студия на Тараса Шевченко, {settings.city}</span>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={toggleVideoPlayback}
                  aria-label={
                    isPlaying ? "Поставить видео на паузу" : "Запустить видео"
                  }
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-raised)]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Пауза</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Смотреть</span>
                    </>
                  )}
                </button>
                <span className="hidden tabular-nums sm:inline">Оплата в сумах</span>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
