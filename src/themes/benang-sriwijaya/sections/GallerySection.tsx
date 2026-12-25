"use client";

import { enlargeLabel, GalleryLightbox } from "@/themes/shared/GalleryLightbox";
import { useGalleryLightbox } from "@/themes/shared/use-gallery-lightbox";
import { GALLERY_ASPECT_RATIO_CSS, type GalleryItem } from "@/types/invitation";
import { EditorialImage } from "../components/EditorialImage";
import { Section } from "../components/Section";
import { SectionHeading } from "../components/SectionHeading";

const ROW_SIZES = [1, 2, 3, 2];

/** Rows of one, two, three and two photos, so the wall widens and narrows like a lozenge. */
function galleryRows(gallery: GalleryItem[]): { start: number; items: GalleryItem[] }[] {
  const rows: { start: number; items: GalleryItem[] }[] = [];
  for (let start = 0; start < gallery.length;) {
    const items = gallery.slice(start, start + ROW_SIZES[rows.length % ROW_SIZES.length]);
    rows.push({ start, items });
    start += items.length;
  }
  return rows;
}

/** Growing by ratio keeps every photo in a row at the same height, uncropped by the row. */
function ratioValue(aspectRatio: string): number {
  const [width, height] = aspectRatio.split("/").map(Number);
  return width / height;
}

export function GallerySection({ gallery, displayName }: { gallery: GalleryItem[]; displayName: string }) {
  const lightbox = useGalleryLightbox(gallery.length);
  if (gallery.length === 0) return null;
  return (
    <Section id="bs-galeri" labelledBy="bs-gallery-heading" className="bs-gallery">
      <SectionHeading id="bs-gallery-heading" title="Dalam kenangan" />
      <div className="bs-gallery-weave">
        {galleryRows(gallery).map((row) => (
          <div key={row.start} className="bs-gallery-row" data-size={row.items.length}>
            {row.items.map((item, offset) => {
              const index = row.start + offset;
              const aspectRatio = GALLERY_ASPECT_RATIO_CSS[item.aspectRatio];
              return (
                <figure key={item.id} data-gallery-item={item.id} className="bs-gallery-item" style={{ flexGrow: ratioValue(aspectRatio) }}>
                  <button
                    type="button"
                    className="bs-gallery-zoom"
                    onClick={() => lightbox.show(index)}
                    aria-label={enlargeLabel(index, gallery.length, item.caption)}
                  >
                    <EditorialImage
                      src={item.imageUrl}
                      alt={item.altText?.trim() || item.caption?.trim() || `Momen ${displayName}, foto ${index + 1}`}
                      sizes={row.items.length === 1 ? "(min-width: 768px) 34rem, 64vw" : "(min-width: 768px) 26rem, 44vw"}
                      aspectRatio={aspectRatio}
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
          dialog: "bs-lightbox",
          body: "bs-lightbox-body",
          frame: "bs-lightbox-frame",
          bar: "bs-lightbox-bar",
          caption: "bs-lightbox-caption",
          button: "bs-lightbox-btn",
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
