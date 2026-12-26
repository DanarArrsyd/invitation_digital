"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent } from "react";

import { countByEvent, filterByEvent, readEventFilter, withEventFilter } from "@/lib/marketing/event-filter";
import { EVENT_TYPE_LABELS, type EventType } from "@/lib/marketing/event-types";
import { SINGLE_OFFER_INQUIRY } from "@/lib/marketing/single-offer";
import type { MarketingTemplate, SiteSettings } from "@/server/marketing/queries";

import { EventTypeChips } from "./event-type-chips";
import { OrderLink } from "./order-link";
import { TemplateCard } from "./template-card";
import styles from "./storefront.module.css";

const FILTER_EVENT = "temuraya:acara";
/** Mouse travel before a press on a card counts as a drag instead of a click. */
const DRAG_THRESHOLD = 6;

function subscribeToFilter(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(FILTER_EVENT, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(FILTER_EVENT, notify);
  };
}

/**
 * Every listed design in one row that moves by touch, mouse drag, arrow
 * buttons or keyboard. The event filter lives in `?acara=`; without
 * JavaScript the chips open the filtered catalogue instead.
 */
export function DesignRail({
  templates,
  settings,
  preview = false,
}: {
  templates: MarketingTemplate[];
  settings?: SiteSettings;
  preview?: boolean;
}) {
  const search = useSyncExternalStore(subscribeToFilter, () => window.location.search, () => "");
  const active = readEventFilter(search);
  const shown = filterByEvent(templates, active);
  const counts = countByEvent(templates);
  const available = new Set(templates.flatMap((template) => template.eventTypes));

  const rail = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const measure = () => {
      const start = element.scrollLeft < 4;
      const end = element.scrollLeft > element.scrollWidth - element.clientWidth - 4;
      setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
    // Measured again when the filter changes how many cards there are.
  }, [shown.length]);

  function selectEvent(eventType: EventType | null) {
    const { pathname, search: current, hash } = window.location;
    window.history.replaceState(window.history.state, "", `${pathname}${withEventFilter(current, eventType)}${hash}`);
    window.dispatchEvent(new Event(FILTER_EVENT));
    rail.current?.scrollTo({ left: 0, behavior: "instant" });
  }

  function move(direction: 1 | -1) {
    const card = rail.current?.firstElementChild;
    if (!card) return;
    rail.current?.scrollBy({ left: direction * card.getBoundingClientRect().width * 2 });
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    // Touch and trackpads already scroll the row natively.
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const state = drag.current;
    if (!state || event.buttons === 0) return;
    const distance = event.clientX - state.x;
    if (!state.moved && Math.abs(distance) > DRAG_THRESHOLD) {
      state.moved = true;
      event.currentTarget.dataset.dragging = "";
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (state.moved) event.currentTarget.scrollLeft = state.left - distance;
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    delete event.currentTarget.dataset.dragging;
    // The click that ends a drag fires before this timer; later clicks are real ones.
    setTimeout(() => { drag.current = null; });
  }

  function cancelClickAfterDrag(event: MouseEvent<HTMLUListElement>) {
    if (drag.current?.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  const eventLabel = active ? EVENT_TYPE_LABELS[active] : undefined;

  return (
    <>
      <div className={styles.wide}>
        <div className={styles.railHeading}>
          <h2 id="judul-desain">Pilih desainmu.</h2>
          <div className={styles.railArrows}>
            <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Geser ke desain sebelumnya">
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Geser ke desain berikutnya">
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
        {available.size > 0 ? (
          <EventTypeChips
            available={available}
            active={active}
            includeAll
            editorial
            counts={counts}
            total={templates.length}
            onSelect={selectEvent}
          />
        ) : null}
        <p className={styles.railCount} aria-live="polite">
          {shown.length} desain{eventLabel ? ` untuk ${eventLabel.toLowerCase()}` : ""}
        </p>
      </div>
      <ul
        ref={rail}
        className={styles.rail}
        tabIndex={0}
        aria-label="Daftar desain, geser ke samping"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={cancelClickAfterDrag}
        onDragStart={(event) => event.preventDefault()}
      >
        {shown.map((template) => (
          <li key={template.id}>
            <TemplateCard
              template={template}
              editorial
              href={preview ? `/qa-matrix/${template.slug}?paket=grand` : undefined}
              demoHref={preview ? `/qa-matrix/${template.slug}?paket=grand` : undefined}
            />
          </li>
        ))}
        {settings ? (
          <li className={styles.railHelp}>
            <div>
              <h3>Belum ketemu yang cocok?</h3>
              <p>Ceritakan acaramu, kami bantu carikan pilihan terdekat.</p>
            </div>
            <OrderLink
              settings={settings}
              message={SINGLE_OFFER_INQUIRY}
              values={{ acara: eventLabel }}
              className={styles.secondaryButton}
            >
              Minta dibantu pilih
            </OrderLink>
          </li>
        ) : null}
      </ul>
    </>
  );
}
