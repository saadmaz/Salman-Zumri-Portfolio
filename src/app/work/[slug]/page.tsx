import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/ProjectPage";
import { projects } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project
    ? {
        title: project.name,
        description: project.blurb,
        openGraph: { title: project.name, description: project.blurb, images: [project.cover] },
      }
    : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return (
    <ProjectPage
      key={slug}
      project={projects[index]}
      index={index}
      total={projects.length}
      next={projects[(index + 1) % projects.length]}
    />
  );
}
