import type { ProjectTheme } from "./project-theme";

/** Satu fitur/keunggulan project (halaman detail). */
export type ProjectFeature = {
  title: string;
  description: string;
};

/** Data project yang sudah siap dirender oleh kartu di halaman publik. */
export type ProjectCardData = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  tech: string[];
  liveLink?: string;
  githubLink?: string;
  /** Kosong ("") berarti tidak ada gambar -> tampilkan gradient fallback. */
  image: string;
  color: string;
  darkColor: string;
  glow: string;
  darkGlow: string;
  theme: ProjectTheme;
};

/** Data lengkap project untuk halaman detail publik. */
export type ProjectDetailData = ProjectCardData & {
  /** Tagline singkat untuk hero. */
  summary: string;
  /** Deskripsi panjang, paragraf dipisah baris kosong. */
  content: string;
  /** Daftar URL gambar untuk slider (minimal berisi cover image). */
  gallery: string[];
  features: ProjectFeature[];
  role: string;
  projectYear: string;
};
