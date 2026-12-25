"use client";

import { enlargeLabel, GalleryLightbox } from "@/themes/shared/GalleryLightbox";
import { useGalleryLightbox } from "@/themes/shared/use-gallery-lightbox";
import { GALLERY_ASPECT_RATIO_CSS, type GalleryItem } from "@/types/invitation";
import { EditorialImage } from "../components/EditorialImage";
import { Section } from "../components/Section";
import { SectionHeading } from "../components/SectionHeading";

export function GallerySection({ gallery, displayName }: { gallery: GalleryItem[]; displayName: string }) {
  const lightbox = useGalleryLightbox(gallery.length);
  if (gallery.length === 0) return null;
  const half = gallery.length > 5 ? Math.ceil(gallery.length / 2) : gallery.length;
  const rows = [{ start: 0, items: gallery.slice(0, half) }, { start: half, items: gallery.slice(half) }].filter((row) => row.items.length > 0);
  return (
    <Section id="jk-galeri" labelledBy="jk-gallery-heading" className="jk-gallery">
      <SectionHeading id="jk-gallery-heading" title="Dalam kenangan" />
      {/* Train windows: one or two rows that run past the edge at the photos' own ratios. */}
      <div className="jk-gallery-rows">
        {rows.map((row) => (
          <div key={row.start} className="jk-gallery-row">
            {row.items.map((item, offset) => {
              const index = row.start + offset;
              return (
                <figure key={item.id} data-gallery-item={item.id} className="jk-gallery-item">
                  <button
                    type="button"
                    className="jk-gallery-zoom"
                    onClick={() => lightbox.show(index)}
                    aria-label={enlargeLabel(index, gallery.length, item.caption)}
                  >
                    <EditorialImage
                      src={item.imageUrl}
                      alt={item.altText?.trim() || item.caption?.trim() || `Momen ${displayName}, foto ${index + 1}`}
                      sizes="(min-width: 768px) 34rem, 80vw"
                      aspectRatio={GALLERY_ASPECT_RATIO_CSS[item.aspectRatio]}
                    />
                  </button>
                  {item.caption?.trim() ? <figcaption>{item.caption}</figcaption> : null}
                </figure>
              );
            })}
          </div>
        ))}
      </div>
      <GalleryLightbox
        gallery={gallery}
        lightbox={lightbox}
        classes={{
          dialog: "jk-lightbox",
          body: "jk-lightbox-body",
          frame: "jk-lightbox-frame",
          bar: "jk-lightbox-bar",
          caption: "jk-lightbox-caption",
          button: "jk-lightbox-btn",
        }}
        renderImage={(item) => (
          <EditorialImage
            key={item.id}
            src={item.imageUrl}
            alt={item.altText?.trim() || item.caption?.trim() || ""}
            sizes="100vw"
            aspectRatio="auto"
          />
        )}
      />
    </Section>
  );
}
