import type { Metadata } from "next";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import {
  getAllDiningCategories,
  getAllDiningExperiences,
  getAllMenuItems,
  getPageMetadata,
  getSiteSettings,
  getWebsiteContent,
} from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("dining");
}

export default async function DiningPage() {
  const [content, experiences, categories, menuItems, settings] =
    await Promise.all([
      getWebsiteContent(),
      getAllDiningExperiences(),
      getAllDiningCategories(),
      getAllMenuItems(),
      getSiteSettings(),
    ]);

  const publishedExp = experiences.filter((e) => e.status === "published");
  const publishedCats = categories.filter((c) => c.status === "published");
  const publishedMenu = menuItems.filter((m) => m.status === "published");

  return (
    <main className="pt-32 pb-24">
      <div className="container mx-auto px-6 md:px-12 text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-serif text-brand-charcoal mb-6">
          {content.diningHeroTitle}
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg md:text-xl font-light">
          {content.diningHeroSubtitle}
        </p>
      </div>

      <div className="container mx-auto px-6 md:px-12 mb-20">
        <div className="relative aspect-video w-full overflow-hidden rounded-sm shadow-2xl">
          <Image
            src={publishedExp[0]?.featuredImage || content.diningHeroImage}
            alt={publishedExp[0]?.title || "Dining Area"}
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
        {publishedExp.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            {publishedExp.map((exp) => (
              <div
                key={exp.id}
                className="bg-white p-8 border border-gray-100 shadow-sm"
              >
                <span className="text-xs uppercase tracking-widest text-brand-green font-medium">
                  {exp.category}
                </span>
                <h2 className="text-2xl font-serif text-brand-charcoal mt-1 mb-3">
                  {exp.title}
                </h2>
                <p className="text-gray-600 font-light text-sm leading-relaxed mb-4">
                  {exp.description}
                </p>
                <div className="flex flex-wrap justify-between items-center text-xs text-gray-500 pt-3 border-t border-gray-100">
                  <span>{exp.timings}</span>
                  {typeof exp.price === "number" && (
                    <span className="font-medium text-brand-charcoal">
                      {settings.currencySymbol}
                      {exp.price.toLocaleString("en-IN")} {exp.priceUnit}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="bg-brand-charcoal text-brand-cream py-24">
        <div className="container mx-auto px-6 md:px-12">
          <SectionHeading
            title="Our Menu"
            subtitle="Featuring a selection of local favorites and continental classics, prepared with the freshest ingredients."
            className="text-brand-cream"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 max-w-5xl mx-auto mt-16">
            {publishedCats.map((cat) => {
              const items = publishedMenu.filter(
                (m) => m.categoryId === cat.id || m.categoryName === cat.name
              );
              return (
                <div key={cat.id}>
                  <h3 className="text-2xl font-serif mb-8 text-brand-green border-b border-gray-700 pb-4">
                    {cat.name}
                  </h3>
                  <ul className="space-y-6">
                    {items.map((item) => {
                      const effective = item.discountedPrice ?? item.price;
                      return (
                        <li key={item.id}>
                          <div className="flex justify-between items-baseline mb-1 gap-4">
                            <span className="font-medium tracking-wide uppercase text-sm">
                              {item.name}
                              {!item.available && (
                                <span className="ml-2 text-[10px] text-amber-400">
                                  (Currently Unavailable)
                                </span>
                              )}
                            </span>
                            <span className="text-brand-cream font-medium text-sm shrink-0">
                              {settings.currencySymbol}
                              {Number(effective).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <p className="text-gray-400 text-sm font-light">
                            {item.description}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-20 text-gray-400 text-sm font-light">
            <p>
              {publishedExp[0]?.timings ||
                "Timings: Breakfast 7:30 AM - 10:30 AM | Dinner 7:00 PM - 10:30 PM"}
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-6 md:px-12 max-w-3xl mt-20">
        <EnquiryForm
          category="dining"
          title="Reserve a Table or Dining Experience"
          subtitle="Let us know your preferred date, guests, and dietary notes."
          options={publishedExp.map((e) => ({ id: e.id, label: e.title }))}
        />
      </section>
    </main>
  );
}
