"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox } from "@astryxdesign/core/Lightbox";
import { Badge, ClickableCard } from "@/components/astryx";

export function ExperienceGallery({
  images,
  zh,
}: {
  images: { src: string; alt: string }[];
  zh: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        className={`grid gap-2 sm:h-[clamp(320px,34vw,470px)] sm:gap-3 ${images.length === 1 ? "grid-cols-1" : images.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-[2fr_1fr] sm:grid-rows-2"}`}
      >
        {images.slice(0, 3).map((img, i) => (
          <div
            key={img.src}
            className={
              images.length < 3
                ? "aspect-[4/3] sm:aspect-auto"
                : i === 0
                  ? "col-span-2 aspect-[4/3] sm:col-span-1 sm:row-span-2 sm:aspect-auto"
                  : "aspect-[2/1] sm:aspect-auto"
            }
          >
            <ClickableCard
              label={`${zh ? "查看照片" : "View image"} ${i + 1} · ${img.alt}`}
              padding={0}
              width="100%"
              height="100%"
              onClick={() => {
                setIndex(i);
                setOpen(true);
              }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  unoptimized
                  priority={i === 0}
                  className="object-cover"
                />
                {i === 0 && (
                  <div className="absolute bottom-4 left-4">
                    <Badge
                      variant="orange"
                      label={
                        zh
                          ? `查看全部 ${images.length} 张照片`
                          : `View all ${images.length} photos`
                      }
                    />
                  </div>
                )}
              </div>
            </ClickableCard>
          </div>
        ))}
      </div>
      <Lightbox
        media={images}
        index={index}
        onIndexChange={setIndex}
        isOpen={open}
        onOpenChange={setOpen}
        hasZoom
      />
    </>
  );
}
