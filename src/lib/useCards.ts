// What the two feeds of full-screen cards, Plans and UniMarket, have in common.
import { useEffect, useState, type RefObject } from "react";
import { useNavigate } from "react-router";

/**
 * The order is the one of the first reading: cards change in place, new ones join at the end,
 * so a card never jumps away from under a finger.
 */
export function useSteadyOrder<T>(items: T[], idOf: (item: T) => string): T[] {
  const [order, setOrder] = useState<string[]>([]);
  const byId = new Map(items.map((item) => [idOf(item), item]));
  const next = [...order.filter((id) => byId.has(id)), ...items.map(idOf).filter((id) => !order.includes(id))];
  if (next.join() !== order.join()) setOrder(next);
  return next.map((id) => byId.get(id)!);
}

/** Up and down move one card, Enter opens it (its `data-to`), wherever the focus is. */
export function useArrows(feed: RefObject<HTMLElement | null>) {
  const navigate = useNavigate();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const box = feed.current;
      const onControl = event.target instanceof Element && event.target.closest("a, button, input, textarea, select, dialog");
      if (!box || event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
      const cards = [...box.children] as HTMLElement[];
      const top = box.getBoundingClientRect().top;
      const current = cards.findIndex((card) => card.getBoundingClientRect().bottom > top + card.offsetHeight / 2);
      if (event.key === "Enter" && !onControl) {
        const link = cards[current]?.dataset.to;
        if (link) navigate(link);
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (step === 0) return;
      event.preventDefault();
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cards[Math.min(cards.length - 1, Math.max(0, current + step))]?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feed, navigate]);
}
