import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { getPublishedSite } from "@/lib/public-site";

export async function generateMetadata({ params }: PageProps<"/site/[churchSlug]">): Promise<Metadata> {
  const { churchSlug } = await params;
  const site = await getPublishedSite(churchSlug);
  if (!site) return { title: "Church not found — ChurchFlow" };
  const hero = site.design.blocks.find((block) => block.type === "HeroBanner" && block.visible);
  return {
    title: site.name,
    description: hero?.type === "HeroBanner" ? hero.props.subheadline || undefined : undefined,
  };
}

async function PublishedSitePage({ slug }: { slug: string }) {
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  return <SiteRenderer name={site.name} design={site.design} content={site.content} />;
}

export default function PublicChurchPage({ params }: PageProps<"/site/[churchSlug]">) {
  return (
    <main className="min-h-screen">
      <Suspense fallback={<div className="min-h-screen bg-[#faf7f2]" aria-label="Loading church website" />}>
        {params.then(({ churchSlug }) => <PublishedSitePage slug={churchSlug} />)}
      </Suspense>
    </main>
  );
}
