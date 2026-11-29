import { PROJECTS_DATA } from "@/constants";
import { DEFAULT_PROJECT_THEME, getProjectTheme, isProjectTheme } from "@/lib/project-theme";
import type { ProjectCardData, ProjectDetailData, ProjectFeature } from "@/lib/project-types";
import { getSupabasePublicClient } from "@/lib/supabase/public";

type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  tech: string[] | null;
  live_link: string | null;
  github_link: string | null;
  image_url: string | null;
  theme: string | null;
  featured: boolean;
  sort_order: number;
  published: boolean;
  summary: string | null;
  content: string | null;
  gallery: string[] | null;
  features: unknown;
  role: string | null;
  project_year: string | null;
  created_at: string;
  updated_at: string;
};

const PROJECT_COLUMNS =
  "id, title, slug, category, description, tech, live_link, github_link, image_url, theme, featured, sort_order, published, summary, content, gallery, features, role, project_year, created_at, updated_at";

/** Slug sederhana untuk data fallback (tanpa Supabase). */
function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/** Fitur dari Supabase bisa berupa jsonb; bersihkan agar aman dirender. */
function parseFeatures(value: unknown): ProjectFeature[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const title = typeof record.title === "string" ? record.title.trim() : "";
      const description = typeof record.description === "string" ? record.description.trim() : "";
      return title ? { title, description } : null;
    })
    .filter((item): item is ProjectFeature => item !== null);
}

/** Fallback ketika env Supabase belum diisi (mis. development tanpa .env). */
const FALLBACK_PROJECTS: ProjectDetailData[] = PROJECTS_DATA.map((project) => ({
  id: String(project.id),
  slug: slugify(project.title),
  title: project.title,
  category: project.category,
  description: project.description,
  tech: project.tech,
  liveLink: project.liveLink && project.liveLink !== "#" ? project.liveLink : undefined,
  githubLink: project.githubLink && project.githubLink !== "#" ? project.githubLink : undefined,
  image: project.image,
  color: project.color,
  darkColor: project.darkColor,
  glow: project.glow,
  darkGlow: project.darkGlow,
  theme: "orange",
  summary: project.description,
  content: project.description,
  gallery: project.image ? [project.image] : [],
  features: [],
  role: "",
  projectYear: "",
}));

function mapRowToDetail(row: ProjectRow): ProjectDetailData {
  const theme = getProjectTheme(row.theme);
  const gallery = (row.gallery ?? []).filter((url) => !!url);
  const image = row.image_url ?? gallery[0] ?? "";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    tech: row.tech ?? [],
    liveLink: row.live_link ?? undefined,
    githubLink: row.github_link ?? undefined,
    image,
    color: theme.color,
    darkColor: theme.darkColor,
    glow: theme.glow,
    darkGlow: theme.darkGlow,
    theme: isProjectTheme(row.theme) ? row.theme : DEFAULT_PROJECT_THEME,
    summary: row.summary ?? "",
    content: row.content ?? "",
    gallery: gallery.length > 0 ? gallery : image ? [image] : [],
    features: parseFeatures(row.features),
    role: row.role ?? "",
    projectYear: row.project_year ?? "",
  };
}

/** Buang properti khusus halaman detail agar sesuai bentuk kartu. */
function toCard(detail: ProjectDetailData): ProjectCardData {
  return {
    id: detail.id,
    slug: detail.slug,
    title: detail.title,
    category: detail.category,
    description: detail.description,
    tech: detail.tech,
    liveLink: detail.liveLink,
    githubLink: detail.githubLink,
    image: detail.image,
    color: detail.color,
    darkColor: detail.darkColor,
    glow: detail.glow,
    darkGlow: detail.darkGlow,
    theme: detail.theme,
  };
}

/** Project yang tampil di halaman publik (published = true). */
export async function getPublishedProjects(): Promise<ProjectCardData[]> {
  const supabase = getSupabasePublicClient();

  if (!supabase) return FALLBACK_PROJECTS.map(toCard);

  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal memuat projects dari Supabase:", error.message);
    return FALLBACK_PROJECTS.map(toCard);
  }

  return (data as ProjectRow[]).map((row) => toCard(mapRowToDetail(row)));
}

/** Project publik berdasarkan slug. Mengembalikan null bila tidak ada / belum published. */
export async function getProjectBySlug(slug: string): Promise<ProjectDetailData | null> {
  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error("Gagal memuat detail project dari Supabase:", error.message);
    return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  }

  return data ? mapRowToDetail(data as ProjectRow) : null;
}
