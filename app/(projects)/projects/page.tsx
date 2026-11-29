import type { Metadata } from "next";
import ProjectsContent from "@/components/ProjectsContent";
import { getPublishedProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Portofolio project Rizal Ardianto — sistem informasi pemerintah, aplikasi web enterprise, dan solusi digital modern. Dibangun dengan Laravel, Next.js, Vue, Golang, dan MySQL.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    url: "/projects",
    title: "Projects | Rizal Ardianto",
    description:
      "Kumpulan project web yang telah dibangun — dari sistem e-gaji, SiCalK laporan keuangan, hingga SKM survey kepuasan masyarakat.",
  },
};

// Data project dikelola lewat Supabase, jadi harus selalu fresh.
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return <ProjectsContent projects={projects} />;
}