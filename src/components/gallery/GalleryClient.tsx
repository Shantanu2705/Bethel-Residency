"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import type { CmsGalleryItem, CmsVideoItem } from "@/lib/cms/types";

export function GalleryClient({
  items,
  videos,
}: {
  items: CmsGalleryItem[];
  videos: CmsVideoItem[];
}) {
  const [category, setCategory] = useState("all");

  const filtered = items.filter(
    (i) => category === "all" || i.category === category
  );

  return (
    <div className="space-y-16 mt-12">
      <div className="flex flex-wrap justify-center gap-2">
        {["all", "property", "rooms", "dining", "celebration", "travel", "wellness"].map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-wider font-medium transition-colors ${
                category === cat
                  ? "bg-brand-charcoal text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {filtered.map((img, idx) => (
          <motion.div
            key={img.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
            className="relative overflow-hidden break-inside-avoid rounded-sm shadow-md group bg-white"
          >
            {img.mediaType === "video" ? (
              <video
                src={img.url}
                poster={img.thumbnailUrl}
                controls
                muted
                playsInline
                preload="none"
                className="w-full h-auto object-cover"
              />
            ) : (
              <div className="relative">
                <div className="absolute inset-0 bg-black/15 group-hover:bg-transparent transition-colors duration-500 z-10 pointer-events-none" />
                <Image
                  src={img.url}
                  alt={img.title || img.caption}
                  width={800}
                  height={600}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
            )}
            {(img.title || img.caption) && (
              <div className="p-3 bg-white border-t border-gray-100">
                <p className="text-sm font-medium text-brand-charcoal">
                  {img.title}
                </p>
                {img.caption && (
                  <p className="text-xs text-gray-500 mt-0.5">{img.caption}</p>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {videos.length > 0 && (
        <section className="pt-8 border-t border-gray-200">
          <h2 className="text-3xl font-serif text-brand-charcoal text-center mb-10">
            Featured Films
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {videos.map((v) => (
              <div key={v.id} className="bg-white shadow-md overflow-hidden border border-gray-100">
                <video
                  src={v.videoUrl}
                  poster={v.posterUrl || undefined}
                  controls
                  muted={v.muted}
                  loop={v.loop}
                  playsInline
                  preload="none"
                  className="w-full aspect-video object-cover bg-black"
                />
                <div className="p-4">
                  <h3 className="font-serif text-lg text-brand-charcoal">
                    {v.title}
                  </h3>
                  {v.description && (
                    <p className="text-xs text-gray-500 mt-1">{v.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
