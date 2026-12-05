import type { Metadata } from "next";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPageMetadata, getWebsiteContent } from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("about");
}

export default async function AboutPage() {
  const content = await getWebsiteContent();

  return (
    <main className="pt-32 pb-24">
      {/* Header */}
      <section className="container mx-auto px-6 md:px-12 mb-20 text-center">
        <h1 className="text-5xl md:text-7xl font-serif text-brand-charcoal mb-6">
          About us
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg md:text-xl font-light italic">
          {content.aboutQuote}
        </p>
      </section>

      {/* Story Content */}
      <section className="container mx-auto px-6 md:px-12 mb-24">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="w-full lg:w-1/2">
            <div className="relative aspect-square md:aspect-[4/3] w-full">
              <Image
                src={content.aboutImage}
                alt="Bethel Residency Architecture"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover rounded-sm shadow-xl"
              />
            </div>
          </div>
          <div className="w-full lg:w-1/2 space-y-6 text-gray-600 font-light leading-relaxed text-lg">
            <h2 className="text-3xl md:text-4xl font-serif text-brand-charcoal mb-6">
              {content.aboutHeading}
            </h2>
            <p>{content.aboutBody1}</p>
            <p>{content.aboutBody2}</p>
            <p>{content.aboutBody3}</p>

            {(content.aboutMission || content.aboutVision) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200 text-sm">
                {content.aboutMission && (
                  <div>
                    <h3 className="font-serif text-lg text-brand-charcoal mb-2">
                      Our Mission
                    </h3>
                    <p className="text-gray-600">{content.aboutMission}</p>
                  </div>
                )}
                {content.aboutVision && (
                  <div>
                    <h3 className="font-serif text-lg text-brand-charcoal mb-2">
                      Our Vision
                    </h3>
                    <p className="text-gray-600">{content.aboutVision}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="bg-brand-charcoal text-brand-cream py-24">
        <div className="container mx-auto px-6 md:px-12 text-center">
          <SectionHeading
            title="A Place to Relax & Discover"
            subtitle="Your Comfortable Stop in Siliguri"
            className="text-brand-cream"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 max-w-6xl mx-auto mt-16 text-left">
            {content.aboutPillars.map((pillar) => (
              <div key={pillar.number}>
                <span className="block text-4xl font-serif mb-4 text-brand-green">
                  {pillar.number}
                </span>
                <h3 className="text-xl font-medium mb-3 uppercase tracking-wider">
                  {pillar.title}
                </h3>
                <p className="text-gray-400 font-light text-sm">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conclusion */}
      <section className="container mx-auto px-6 md:px-12 py-24 text-center">
        <p className="text-2xl md:text-3xl font-serif text-brand-charcoal max-w-4xl mx-auto leading-relaxed">
          We look forward to welcoming you to Bethel Residency — <br />
          <span className="text-brand-green italic mt-4 block">
            Where Comfort Meets Class.
          </span>
        </p>
      </section>
    </main>
  );
}
