import type { Metadata } from "next";
import Image from "next/image";
import { getPageMetadata, getWebsiteContent } from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("home");
}

export default async function WellnessPage() {
  const content = await getWebsiteContent();

  return (
    <main className="pt-32 pb-24 bg-brand-cream min-h-screen">
      <div className="container mx-auto px-6 md:px-12 text-center mb-24">
        <h1 className="text-5xl md:text-7xl font-serif text-brand-charcoal mb-6">
          {content.wellnessTitle}
        </h1>
        <p className="text-brand-green max-w-2xl mx-auto text-lg md:text-xl font-light italic">
          {content.wellnessSubtitle}
        </p>
      </div>

      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative">
          <div className="order-2 lg:order-1 space-y-8">
            {content.wellnessBlocks.map((block, idx) => (
              <div key={idx}>
                <h2 className="text-3xl font-serif text-brand-charcoal mb-4">
                  {block.title}
                </h2>
                <p className="text-gray-600 font-light leading-relaxed">
                  {block.description}
                </p>
              </div>
            ))}
          </div>

          <div className="order-1 lg:order-2 relative">
            <div className="relative aspect-[3/4] md:aspect-square w-full rounded-full overflow-hidden shadow-2xl border-8 border-white/50">
              <Image
                src={content.wellnessImage}
                alt="Wellness and Relaxation"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute top-1/3 right-10 w-24 h-24 bg-brand-green/20 rounded-full blur-2xl animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}
