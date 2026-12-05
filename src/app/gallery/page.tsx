import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { getAllGallery, getAllVideos, getPageMetadata } from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("gallery");
}

export default async function GalleryPage() {
  const [gallery, videos] = await Promise.all([
    getAllGallery(),
    getAllVideos(),
  ]);

  const publishedGallery = gallery.filter((g) => g.status === "published");
  const publishedVideos = videos.filter((v) => v.status === "published");

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading
          title="Gallery"
          subtitle="Take a visual journey through Bethel Residency."
        />

        <GalleryClient items={publishedGallery} videos={publishedVideos} />
      </div>
    </main>
  );
}
