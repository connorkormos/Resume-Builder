import { useLayoutEffect } from "react";

const selector = "[data-section-heading]";
const widthProperty = "--section-heading-width";

// Share natural heading widths across pages, grouped by container and side.
// Widths live on the DOM as a CSS variable, not in saved resume/undo state.
export default function useSharedHeadingWidths(pageRefMap) {
  // Page refs can change without the Map itself changing, so refresh after commits.
  useLayoutEffect(() => {
    const pages = [...pageRefMap.current.values()]
      .map(ref => ref.current).filter(page => page?.isConnected);
    if (!pages.length) return;

    let frame = null; // At most one pending animation-frame measurement.
    let stopped = false; // Guards callbacks that arrive after effect cleanup.

    // Watch DOM changes from typing, formatting, and moving/removing headings.
    // Ancestor style/class changes can also change inherited heading typography.
    // Restrict attribute observation to changes relevant to layout or grouping.
    const observer = new MutationObserver(schedule);
    const observe = () => pages.forEach(page => observer.observe(page, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ["style", "class", "data-heading-side",
        "data-heading-container-id", "data-heading-share-width"],
    }));

    function measure() {
      // The queued frame is now running; future changes may schedule another.
      frame = null;
      if (stopped) return;
      // Ignore our temporary copies and width writes to avoid measurement loops.
      observer.disconnect();
      try {
        // Search actual editor pages, not previews or pagination's hidden pages.
        const headings = pages.flatMap(page => [...page.querySelectorAll(selector)]);
        const groups = new Map();
        for (const heading of headings) {
          const { headingSide: side, headingContainerId: containerId,
            headingShareWidth: shareWidth } = heading.dataset;
          if (shareWidth !== "true" || !["left", "right"].includes(side)) {
            // A previously eligible heading may have changed side or container.
            // Removing the variable restores its normal, independently sized layout.
            heading.style.removeProperty(widthProperty);
            continue;
          }
          // Left and right never share widths, even within the same container.
          const key = `${containerId}:${side}`;
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(heading);
        }

        for (const group of groups.values()) {
          let widest = 0;
          for (const heading of group) {
            // Measure in the same ancestry, without resizing the live Slate editor.
            const copy = heading.cloneNode(true);
            // Keep rich-text formatting, but remove duplicate IDs and editing/focus
            // behavior. This is a DOM copy, not another mounted Slate editor.
            for (const node of [copy, ...copy.querySelectorAll("*")]) {
              node.removeAttribute("id");
              node.removeAttribute("contenteditable");
              node.removeAttribute("autofocus");
            }
            copy.removeAttribute("data-section-heading");
            copy.setAttribute("aria-hidden", "true");
            copy.setAttribute("inert", "");
            // Hidden absolute positioning keeps the copy out of document flow.
            // max-content measures natural width rather than the width previously
            // assigned to the group, allowing the group to shrink after edits.
            Object.assign(copy.style, {
              position: "absolute", visibility: "hidden", pointerEvents: "none",
              width: "max-content", minWidth: "0", maxWidth: "none",
              flex: "none", margin: "0", transform: "none",
            });
            heading.parentElement.append(copy);
            try {
              // Computed width preserves fractional CSS pixels without editor zoom; round up to fit.
              widest = Math.max(widest, Math.ceil(parseFloat(getComputedStyle(copy).width)));
            } finally {
              copy.remove();
            }
          }
          const width = `${widest}px`;
          for (const heading of group) {
            // SlateHeading consumes this variable in its width style. Skip equal
            // values to avoid unnecessary DOM mutations and pagination work.
            if (heading.style.getPropertyValue(widthProperty) !== width) {
              heading.style.setProperty(widthProperty, width);
            }
          }
        }
      } finally {
        // Resume watching even if measurement throws; our own writes are finished.
        observe();
      }
    }

    function schedule() {
      // Collapse a burst of mutations/events into one measurement before a future
      // paint, instead of measuring separately for every changed text/style node.
      if (!stopped && frame === null) frame = requestAnimationFrame(measure);
    }

    // Initial measurement runs in the layout effect, before paint. Later changes
    // are batched through schedule(). Font loading can change widths without a
    // DOM mutation: cover both initial fonts and fonts loaded subsequently.
    measure();
    window.addEventListener("resize", schedule);
    document.fonts?.addEventListener("loadingdone", schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      // Each new effect run replaces these subscriptions. Cancel queued work and
      // remove listeners; the fonts.ready promise cannot be canceled, so its late
      // callback is safely ignored by schedule() once stopped is true.
      stopped = true;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  });
}
