import { Suspense } from "react";
import { TemplateGallery } from "@/components/template-gallery";
import { getCurrentSiteAccess } from "@/lib/current-site";
import { collections } from "@/lib/db/collections";

async function GalleryForSite() {
  const access = await getCurrentSiteAccess();
  const site = access ? (await collections.churchSites().doc(access.siteId).get()).data() : undefined;
  return <TemplateGallery currentTemplateId={site?.templateId ?? null} />;
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<TemplateGallery currentTemplateId={null} />}>
      <GalleryForSite />
    </Suspense>
  );
}
