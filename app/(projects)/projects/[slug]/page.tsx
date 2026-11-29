import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaGithub, FaExternalLinkAlt, FaArrowLeft } from "react-icons/fa";
import { ProjectGallery } from "@/components/ProjectGallery";
import { getProjectBySlug } from "@/lib/projects";

type PageParams = { slug: string };

// Data project dikelola lewat Supabase, jadi harus selalu fresh.
export const dynamic = "force-dynamic";

const hasLink = (url?: string) => !!url && url !== "#";

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const description = project.summary || project.description;
  const ogImage = project.image || undefined;

  return {
    title: project.title,
    description,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: `${project.title} | Rizal Ardianto`,
      description,
      images: ogImage ? [{ url: ogImage, alt: `Screenshot ${project.title}` }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: `${project.title} | Rizal Ardianto`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const summary = project.summary || project.description;
  const paragraphs = (project.content || project.description)
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const meta = [
    { label: "Peran", value: project.role },
    { label: "Tahun", value: project.projectYear },
    { label: "Kategori", value: project.category },
  ].filter((item) => !!item.value);

  return (
    <article className="space-y-10 pb-12">
      {/* ===== HERO ===== */}
      <header className="space-y-5">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <FaArrowLeft className="text-xs" />
          Semua Project
        </Link>

        <div className="space-y-3">
          <span className="inline-block text-[11px] font-black tracking-[0.25em] uppercase text-orange-500 dark:text-purple-400">
            {project.category}
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {project.title}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-gray-500 dark:text-gray-400">{summary}</p>
        </div>

        {project.tech.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label={`Teknologi ${project.title}`}>
            {project.tech.map((techName) => (
              <li
                key={techName}
                className="text-[11px] font-semibold border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0d0d15] text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-lg"
              >
                {techName}
              </li>
            ))}
          </ul>
        )}

        {(hasLink(project.liveLink) || hasLink(project.githubLink)) && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {hasLink(project.liveLink) && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buka live demo ${project.title}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 dark:from-[#5046e5] dark:to-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 dark:shadow-[#5046e5]/30 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:focus-visible:outline-purple-400"
              >
                <FaExternalLinkAlt className="text-xs" />
                Live Demo
              </a>
            )}

            {hasLink(project.githubLink) && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Lihat kode ${project.title} di GitHub`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-500 transition hover:border-gray-300 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:border-gray-800 dark:text-gray-400 dark:hover:border-gray-700 dark:hover:text-white dark:focus-visible:outline-purple-400"
              >
                <FaGithub className="text-base" />
                GitHub
              </a>
            )}
          </div>
        )}
      </header>

      {/* ===== GALLERY ===== */}
      <ProjectGallery
        images={project.gallery}
        title={project.title}
        color={project.color}
        darkColor={project.darkColor}
        glow={project.glow}
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-10">
          {/* ===== RINGKASAN ===== */}
          <section className="space-y-3" aria-labelledby="ringkasan">
            <h2 id="ringkasan" className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
              Ringkasan Project
            </h2>
            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-gray-500 dark:text-gray-400">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* ===== FITUR ===== */}
          {project.features.length > 0 && (
            <section className="space-y-4" aria-labelledby="fitur">
              <h2 id="fitur" className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                Fitur Utama
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {project.features.map((feature, index) => (
                  <li
                    key={`${feature.title}-${index}`}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-900 dark:bg-[#06060a]"
                  >
                    <div className="mb-2 flex items-center gap-3">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-black text-white ${project.color} ${project.darkColor}`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white">{feature.title}</h3>
                    </div>
                    {feature.description && (
                      <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{feature.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* ===== META ===== */}
        {meta.length > 0 && (
          <aside className="lg:sticky lg:top-24 h-fit space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-900 dark:bg-[#06060a]">
            <h2 className="text-sm font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">
              Informasi
            </h2>
            <dl className="space-y-3">
              {meta.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <dt className="text-xs font-medium text-gray-400 dark:text-gray-500">{item.label}</dt>
                  <dd className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </div>

      {/* ===== CTA ===== */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-6 dark:border-gray-900">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-orange-500 transition hover:underline dark:text-purple-400"
        >
          <FaArrowLeft className="text-xs" />
          Kembali ke semua project
        </Link>

        <p className="text-sm text-gray-400 dark:text-gray-500">
          Tertarik bekerja sama?{" "}
          <Link href="/contact" className="text-orange-500 dark:text-purple-400 font-semibold hover:underline">
            Hubungi saya →
          </Link>
        </p>
      </div>
    </article>
  );
}
