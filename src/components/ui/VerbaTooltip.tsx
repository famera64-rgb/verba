"use client";

import { useEffect, useRef } from "react";

export function VerbaTooltip() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tip = ref.current!;
    let target: HTMLElement | null = null;
    let timer: number | undefined;
    const observer = new MutationObserver(hide);

    function hide() {
      observer.disconnect();
      window.clearTimeout(timer);
      target = null;
      tip.hidden = true;
    }

    function show(element: HTMLElement) {
      const label = element.dataset.tip || element.getAttribute("aria-label");
      if (!element.isConnected || !label || !element.getClientRects().length) return hide();
      const rect = element.getBoundingClientRect();
      tip.textContent = label;
      tip.hidden = false;
      const x = rect.left + (rect.width - tip.offsetWidth) / 2;
      const above = rect.top - tip.offsetHeight - 8;
      const y = above >= 8 ? above : rect.bottom + 8;
      tip.style.left = Math.max(8, Math.min(x, innerWidth - tip.offsetWidth - 8)) + "px";
      tip.style.top = Math.max(8, Math.min(y, innerHeight - tip.offsetHeight - 8)) + "px";
      observer.observe(element, { attributes: true, attributeFilter: ["data-tip", "aria-label"] });
      for (let node = element.parentElement; node; node = node.parentElement) {
        observer.observe(node, { childList: true });
      }
    }

    function enter(event: PointerEvent | FocusEvent) {
      if (event instanceof PointerEvent && event.pointerType === "touch") return;
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tip]") : null;
      if (!element || element === target) return;
      hide();
      const keyboard = event.type === "focusin";
      if (keyboard && !element.matches(":focus-visible")) return;
      target = element;
      timer = window.setTimeout(() => show(element), keyboard ? 0 : 350);
    }

    function leave(event: PointerEvent | FocusEvent) {
      if (event.relatedTarget instanceof Node && target?.contains(event.relatedTarget)) return;
      hide();
    }

    document.addEventListener("pointerover", enter);
    document.addEventListener("pointerout", leave);
    document.addEventListener("focusin", enter);
    document.addEventListener("focusout", leave);
    document.addEventListener("keydown", hide, true);
    document.addEventListener("pointerdown", hide, true);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("blur", hide);
    window.addEventListener("resize", hide);
    return () => {
      hide();
      document.removeEventListener("pointerover", enter);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("focusin", enter);
      document.removeEventListener("focusout", leave);
      document.removeEventListener("keydown", hide, true);
      document.removeEventListener("pointerdown", hide, true);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("blur", hide);
      window.removeEventListener("resize", hide);
    };
  }, []);
  return <div className="vb-tooltip" role="tooltip" hidden ref={ref} />;
}
