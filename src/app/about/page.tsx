"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default function AboutPage() {
  return (
    <main className="pt-32 pb-24">
      {/* Header */}
      <section className="container mx-auto px-6 md:px-12 mb-20 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-serif text-brand-charcoal mb-6"
        >
          About us
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-gray-600 max-w-2xl mx-auto text-lg md:text-xl font-light italic"
        >
          "Where Comfort Meets Class"
        </motion.p>
      </section>

      {/* Story Content */}
      <section className="container mx-auto px-6 md:px-12 mb-24">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="w-full lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative aspect-square md:aspect-[4/3] w-full"
            >
              <Image 
                src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1400&auto=format&fit=crop"
                alt="Bethel Residency Architecture"
                fill
                className="object-cover rounded-sm shadow-xl"
              />
            </motion.div>
          </div>
          <div className="w-full lg:w-1/2 space-y-6 text-gray-600 font-light leading-relaxed text-lg">
            <h2 className="text-3xl md:text-4xl font-serif text-brand-charcoal mb-6">Welcome to Bethel Residency</h2>
            <p>
              A thoughtfully designed hotel offering a comfortable, peaceful, and welcoming stay in Siliguri, West Bengal.
            </p>
            <p>
              Located conveniently near <strong>Bagdogra Airport</strong>, Bethel Residency is designed to provide a calm and relaxing environment away from the noise and congestion of the busy city. Whether you are travelling for business, leisure, a family vacation, or simply looking for a comfortable stopover, our aim is to make your stay convenient, restful, and memorable.
            </p>
            <p>
              At Bethel Residency, we believe that hospitality is more than simply providing a room. It is about creating an experience where <strong>comfort, cleanliness, thoughtful service, and genuine warmth</strong> come together. Our rooms are designed with modern amenities, premium linens, dedicated workspace, spacious living areas, and the little comforts that make a stay feel like home.
            </p>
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
            <div>
              <span className="block text-4xl font-serif mb-4 text-brand-green">01</span>
              <h3 className="text-xl font-medium mb-3 uppercase tracking-wider">Mini Library</h3>
              <p className="text-gray-400 font-light text-sm">Access to a carefully selected collection of books covering travel, nature, local culture, history, literature, and general knowledge.</p>
            </div>
            <div>
              <span className="block text-4xl font-serif mb-4 text-brand-green">02</span>
              <h3 className="text-xl font-medium mb-3 uppercase tracking-wider">Multi-Cuisine Dining</h3>
              <p className="text-gray-400 font-light text-sm">Experience authentic local flavours and multi-cuisine choices while enjoying the comfort of the hotel.</p>
            </div>
            <div>
              <span className="block text-4xl font-serif mb-4 text-brand-green">03</span>
              <h3 className="text-xl font-medium mb-3 uppercase tracking-wider">Perfect Location</h3>
              <p className="text-gray-400 font-light text-sm">Whether beginning your journey to Darjeeling, Sikkim, or simply visiting Siliguri, we provide a peaceful place to rest and recharge.</p>
            </div>
            <div>
              <span className="block text-4xl font-serif mb-4 text-brand-green">04</span>
              <h3 className="text-xl font-medium mb-3 uppercase tracking-wider">Memorable Stay</h3>
              <p className="text-gray-400 font-light text-sm">From comfortable rooms to warm hospitality, every aspect is designed around one idea: your stay should be an experience.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Conclusion */}
      <section className="container mx-auto px-6 md:px-12 py-24 text-center">
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-2xl md:text-3xl font-serif text-brand-charcoal max-w-4xl mx-auto leading-relaxed"
        >
          We look forward to welcoming you to Bethel Residency — <br/><span className="text-brand-green italic mt-4 block">Where Comfort Meets Class.</span>
        </motion.p>
      </section>
    </main>
  );
}
