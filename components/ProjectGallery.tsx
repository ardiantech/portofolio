"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SWIPE_THRESHOLD = 60;

const navButtonClass =
  "inline-flex size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition hover:border-gray-300 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:border-gray-800 dark:bg-[#0d0d15] dark:text-gray-400 dark:hover:border-gray-700 dark:hover:text-white dark:focus-visible:outline-purple-400";

export function ProjectGallery({
  images,
  title,
  color,
  darkColor,
  glow,
}: {
  images: string[];
  title: string;
  color: string;
  darkColor: string;
  glow: string;
}) {
  const slides = useMemo(() => images.filter(Boolean), [images]);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const reduceMotion = useReducedMotion();

  const total = slides.length;

  const goTo = useCallback(
    (next: number) => {
      if (total === 0) return;
      const wrapped = (next + total) % total;
      setDirection(wrapped > index ? 1 : -1);
      setIndex(wrapped);
    },
    [index, total],
  );

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((current) => (current - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setDirection(1);
    setIndex((current) => (current + 1) % total);
  }, [total]);

  // Navigasi keyboard (panah kiri/kanan)
  useEffect(() => {
    if (total <= 1) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, prev, total]);

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (total <= 1) return;
    if (info.offset.x < -SWIPE_THRESHOLD) next();
    else if (info.offset.x > SWIPE_THRESHOLD) prev();
  };

  const markFailed = (target: number) => setFailed((state) => ({ ...state, [target]: true }));

  // Tidak ada gambar -> gradient fallback
  if (total === 0) {
    return (
      <div
        style={{ "--glow": glow } as CSSProperties}
        className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${color} ${darkColor}`}
      >
        <div className="flex flex-col items-center gap-2 text-white/80">
          <ImageOff className="size-8" />
          <span className="text-sm font-medium">Belum ada gambar</span>
        </div>
      </div>
    );
  }

  const current = slides[index];

  return (
    <div className="space-y-3">
      <div
        style={{ "--glow": glow } as CSSProperties}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 shadow-sm dark:border-gray-900 dark:bg-[#0d0d15]"
      >
        {/* Gradient fallback hanya saat gambar gagal dimuat */}
        {failed[index] && (
          <div className={`absolute inset-0 bg-gradient-to-br opacity-90 ${color} ${darkColor}`} />
        )}

        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            initial={reduceMotion ? false : { opacity: 0, x: direction >= 0 ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction >= 0 ? -40 : 40 }}
            transition={{ duration: 0.35, ease: EASE }}
            drag={total > 1 && !reduceMotion ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
          >
            {!failed[index] && (
              <Image
                src={current}
                alt={`${title} — gambar ${index + 1} dari ${total}`}
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 900px"
                onError={() => markFailed(index)}
                className="pointer-events-none object-contain"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {total > 1 && (
        <>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={prev} aria-label="Gambar sebelumnya" className={navButtonClass}>
              <ChevronLeft className="size-5" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5" role="tablist" aria-label="Pilih gambar">
              {slides.map((_, dotIndex) => (
                <button
                  key={dotIndex}
                  type="button"
                  role="tab"
                  aria-selected={dotIndex === index}
                  aria-label={`Gambar ${dotIndex + 1}`}
                  onClick={() => goTo(dotIndex)}
                  className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:focus-visible:outline-purple-400 ${
                    dotIndex === index
                      ? "w-6 bg-gray-900 dark:bg-white"
                      : "w-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600"
                  }`}
                />
              ))}
            </div>

            <button type="button" onClick={next} aria-label="Gambar selanjutnya" className={navButtonClass}>
              <ChevronRight className="size-5" />
            </button>
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {slides.map((thumb, thumbIndex) => (
              <button
                key={`${thumb}-${thumbIndex}`}
                type="button"
                onClick={() => goTo(thumbIndex)}
                aria-label={`Lihat gambar ${thumbIndex + 1}`}
                aria-current={thumbIndex === index}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                  thumbIndex === index
                    ? "border-orange-500 ring-2 ring-orange-500/30 dark:border-purple-400 dark:ring-purple-400/30"
                    : "border-gray-200 opacity-70 hover:opacity-100 dark:border-gray-800"
                }`}
              >
                {!failed[thumbIndex] && (
                  <Image
                    src={thumb}
                    alt=""
                    fill
                    sizes="80px"
                    onError={() => markFailed(thumbIndex)}
                    className="object-cover object-top"
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
