import { useLayoutEffect, useRef } from "react";

const borderProperties = {
  top: "borderTop",
  bottom: "borderBottom",
  left: "borderLeft",
  right: "borderRight",
};

function parseDimension(value, fallback) {
  const number = parseFloat(value);
  return Number.isFinite(number) ? Math.max(0, number) : fallback;
}

export default function SectionBorder({ sectionBorder }) {
  const layerRef = useRef(null);
  const sides = [];
  const partialBorders = [];
  const fullBorderStyle = { top: 0, right: 0, bottom: 0, left: 0 };
  let hasFullBorder = false;

  for (const [side, borderProperty] of Object.entries(borderProperties)) {
    const border = sectionBorder?.[side];
    if (!border?.display) continue;

    const horizontal = side === "top" || side === "bottom";
    const length = Math.min(100, parseDimension(horizontal ? border.width : border.height, 100));
    const thickness = parseDimension(horizontal ? border.height : border.width, 1);
    if (!length || !thickness) continue;

    sides.push({ side, horizontal, thickness });
    const strokeStyle = {
      [side]: `var(--section-border-${side}-inset, 0px)`,
      [borderProperty]: `${thickness}px ${border.style || "solid"} ${border.color || "black"}`,
    };

    if (length === 100) {
      // Full-length sides share a box so the browser joins their corners.
      Object.assign(fullBorderStyle, strokeStyle);
      hasFullBorder = true;
    } else {
      partialBorders.push({
        side,
        style: {
          margin: "auto",
          ...(horizontal
            ? { left: 0, right: 0, width: `${length}%` }
            : { top: 0, bottom: 0, height: `${length}%` }),
          ...strokeStyle,
        },
      });
    }
  }

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const paper = layer?.closest("[data-resume-paper]");
    if (!paper) return;

    function positionBorders() {
      const section = layer.getBoundingClientRect();
      const page = paper.getBoundingClientRect();
      if (!section.width || !section.height) return;

      // Convert viewport distances back to CSS pixels for scaled previews.
      const style = getComputedStyle(layer);
      const scaleX = section.width / parseFloat(style.width);
      const scaleY = section.height / parseFloat(style.height);
      const room = {
        top: section.top - page.top,
        right: page.right - section.right,
        bottom: page.bottom - section.bottom,
        left: section.left - page.left,
      };

      for (const { side, horizontal, thickness } of sides) {
        const available = Math.max(0, room[side] / (horizontal ? scaleY : scaleX));
        const inset = `${-Math.min(thickness / 2, available)}px`;
        const property = `--section-border-${side}-inset`;
        if (layer.style.getPropertyValue(property) !== inset) {
          layer.style.setProperty(property, inset);
        }
      }
    }

    positionBorders();
    const observer = new ResizeObserver(positionBorders);
    observer.observe(layer);
    observer.observe(layer.parentElement.parentElement);
    observer.observe(paper);
    return () => observer.disconnect();
  });

  if (!sides.length) return null;

  return (
    <div ref={layerRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
      {hasFullBorder && (
        <div data-section-border style={{ position: "absolute", ...fullBorderStyle }} />
      )}
      {partialBorders.map(({ side, style }) => (
        <div key={side} data-section-border style={{ position: "absolute", ...style }} />
      ))}
    </div>
  );
}
