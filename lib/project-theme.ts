/**
 * Preset tema kartu project.
 * Semua class Tailwind harus statis (tidak dirakit dinamis) agar tidak dibuang saat build.
 */
export const PROJECT_THEMES = {
  orange: {
    label: "Orange",
    color: "from-orange-500 to-pink-500",
    darkColor: "dark:from-[#5046e5] dark:to-[#7c3aed]",
    glow: "rgba(249,115,22,0.15)",
    darkGlow: "rgba(80,70,229,0.2)",
  },
  emerald: {
    label: "Emerald",
    color: "from-emerald-500 to-teal-500",
    darkColor: "dark:from-[#00d2ff] dark:to-[#0ea5e9]",
    glow: "rgba(16,185,129,0.15)",
    darkGlow: "rgba(0,210,255,0.15)",
  },
  blue: {
    label: "Blue",
    color: "from-blue-500 to-indigo-500",
    darkColor: "dark:from-[#06b6d4] dark:to-[#3b82f6]",
    glow: "rgba(59,130,246,0.15)",
    darkGlow: "rgba(6,182,212,0.15)",
  },
  pink: {
    label: "Pink",
    color: "from-pink-500 to-purple-500",
    darkColor: "dark:from-[#ec4899] dark:to-[#8b5cf6]",
    glow: "rgba(236,72,153,0.15)",
    darkGlow: "rgba(139,92,246,0.2)",
  },
  purple: {
    label: "Purple",
    color: "from-purple-500 to-indigo-500",
    darkColor: "dark:from-[#8b5cf6] dark:to-[#3b82f6]",
    glow: "rgba(139,92,246,0.15)",
    darkGlow: "rgba(59,130,246,0.2)",
  },
  cyan: {
    label: "Cyan",
    color: "from-cyan-500 to-blue-500",
    darkColor: "dark:from-[#06b6d4] dark:to-[#2563eb]",
    glow: "rgba(6,182,212,0.15)",
    darkGlow: "rgba(37,99,235,0.2)",
  },
} as const;

export type ProjectTheme = keyof typeof PROJECT_THEMES;

export const PROJECT_THEME_KEYS = Object.keys(PROJECT_THEMES) as ProjectTheme[];

export const DEFAULT_PROJECT_THEME: ProjectTheme = "orange";

export function isProjectTheme(value: string | null | undefined): value is ProjectTheme {
  return !!value && value in PROJECT_THEMES;
}

export function getProjectTheme(theme: string | null | undefined) {
  return PROJECT_THEMES[isProjectTheme(theme) ? theme : DEFAULT_PROJECT_THEME];
}