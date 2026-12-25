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
  return (
    <Section id="rc-galeri" labelledBy="rc-gallery-heading" className="rc-gallery">
      <SectionHeading id="rc-gallery-heading" title="Dalam kenangan" />
      <div className="rc-gallery-grid">
        {gallery.map((item, index) => {
          // One lead frame across the sheet, the rest in contact-sheet columns at their own ratio.
          const span = index === 0 ? "all" : 1;
          return (
            <figure
              key={item.id}
              data-gallery-item={item.id}
              data-gallery-span={span}
              className="rc-gallery-item"
            >
              <button
                type="button"
                className="rc-gallery-zoom"
                onClick={() => lightbox.show(index)}
                aria-label={enlargeLabel(index, gallery.length, item.caption)}
              >
                <EditorialImage
                  src={item.imageUrl}
                  alt={item.altText?.trim() || item.caption?.trim() || `Momen ${displayName}, foto ${index + 1}`}
                  sizes={span === "all" ? "(min-width: 1360px) 1220px, 92vw" : "(min-width: 768px) 24vw, 46vw"}
                  aspectRatio={GALLERY_ASPECT_RATIO_CSS[item.aspectRatio]}
                />
              </button>
              <figcaption><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{item.caption?.trim() ? ` ${item.caption}` : null}</figcaption>
            </figure>
          );
        })}
      </div>
      <GalleryLightbox
        gallery={gallery}
        lightbox={lightbox}
        classes={{
          dialog: "rc-lightbox",
          body: "rc-lightbox-body",
          frame: "rc-lightbox-frame",
          bar: "rc-lightbox-bar",
          caption: "rc-lightbox-caption",
          button: "rc-lightbox-btn",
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
