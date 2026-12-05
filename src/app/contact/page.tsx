import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { MapPin, Phone, Mail } from "lucide-react";
import { getPageMetadata, getSiteSettings } from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("contact");
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-cream">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading
          title="Get in Touch"
          subtitle="We're here to help you plan your perfect stay. Reach out to us with any questions or special requests."
        />

        <div className="flex flex-col lg:flex-row gap-16 mt-16">
          {/* Contact Info & Map */}
          <div className="w-full lg:w-1/2 space-y-12">
            <div>
              <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                Contact Information
              </h3>
              <ul className="space-y-6 text-gray-600 font-light">
                <li className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-brand-green shrink-0 mt-1" />
                  <div>
                    <strong className="block font-medium text-brand-charcoal mb-1">
                      Address
                    </strong>
                    {settings.addressLine1}
                    <br />
                    {settings.addressLine2}
                    <br />
                    {settings.addressLine3}
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-brand-green shrink-0 mt-1" />
                  <div>
                    <strong className="block font-medium text-brand-charcoal mb-1">
                      Phone
                    </strong>
                    <a
                      href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                      className="hover:text-brand-green transition-colors"
                    >
                      {settings.contactPhone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Mail className="w-6 h-6 text-brand-green shrink-0 mt-1" />
                  <div>
                    <strong className="block font-medium text-brand-charcoal mb-1">
                      Email
                    </strong>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="hover:text-brand-green transition-colors"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                Location
              </h3>
              {settings.mapEmbedUrl ? (
                <iframe
                  src={settings.mapEmbedUrl}
                  title="Bethel Residency Location"
                  className="w-full h-72 border border-brand-grey"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-64 bg-brand-offwhite border border-brand-grey flex flex-col items-center justify-center text-gray-600 font-light p-6 text-center">
                  <MapPin className="w-8 h-8 text-brand-green mb-2" />
                  <span className="font-medium text-brand-charcoal">
                    {settings.siteName}
                  </span>
                  <span className="text-sm mt-1">
                    {settings.addressLine1} {settings.addressLine2}{" "}
                    {settings.addressLine3}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="w-full lg:w-1/2">
            <EnquiryForm
              category="contact"
              title="Send a Message"
              subtitle="Fill out the form below and we will get back to you shortly."
              submitLabel="Send Message"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
