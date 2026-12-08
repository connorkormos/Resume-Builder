import { useLayoutEffect, useState } from 'react';

const warning = 'Content may unexpectedly be exceeding the page boundaries.';
// Select document content, not editor controls such as drag handles and tooltips.
const contentSelector = [
  '[data-container-type]', '[data-section-id]', '.resumeSubsection', '.resumeField',
  '[data-slate-editor]', '[data-slate-editor] *', '[data-section-border]',
].join(', ');

export function exceedsPageBoundaries(page) {
  const bounds = page.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return false;
  const outside = rect => rect.left < bounds.left - 1 || rect.right > bounds.right + 1
    || rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1;
  const range = document.createRange();

  for (const element of page.querySelectorAll(contentSelector)) {
    if (element.closest('[data-slate-zero-width], [data-slate-placeholder]')) continue;
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || style.visibility === 'collapse'
      || Number(style.opacity) === 0) continue;
    // Deliberately check layout boxes, including padding and borders. An occasional
    // warning for empty space is preferable to missing overflowing content.
    for (const rect of element.getClientRects()) {
      if (outside(rect)) return true;
      // Section borders use outlines on zero-size elements; selection outlines
      // on other elements are editor decoration and should not trigger warnings.
      if (element.hasAttribute('data-section-border') && style.outlineStyle !== 'none') {
        const extent = Math.max(0, (parseFloat(style.outlineWidth) || 0) + (parseFloat(style.outlineOffset) || 0));
        const x = extent * bounds.width / page.offsetWidth;
        const y = extent * bounds.height / page.offsetHeight;
        if (outside({ left: rect.left - x, right: rect.right + x,
          top: rect.top - y, bottom: rect.bottom + y })) return true;
      }
    }
    // Text can overflow its element's box without changing that box's dimensions.
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      if ([...range.getClientRects()].some(outside)) return true;
    }
  }
  return false;
}

export default function usePageBoundaryWarnings(pageRefMap) {
  const [hasOverflow, setHasOverflow] = useState(false);

  // Reconnect after renders so newly mounted pages are included.
  useLayoutEffect(() => {
    const pages = [...pageRefMap.current.values()]
      .map(ref => ref.current).filter(page => page?.isConnected);
    let timeout;
    let stopped = false;

    const measure = () => {
      timeout = null;
      if (stopped) return;
      const overflowing = pages.some(exceedsPageBoundaries);
      setHasOverflow(previous => previous === overflowing ? previous : overflowing);
    };
    const schedule = () => {
      if (stopped) return;
      clearTimeout(timeout);
      timeout = setTimeout(measure, 1000);
    };
    const resize = new ResizeObserver(schedule);
    const mutations = new MutationObserver(schedule);
    for (const page of pages) {
      resize.observe(page);
      page.querySelectorAll(contentSelector)
        .forEach(element => resize.observe(element));
      mutations.observe(page, {
        subtree: true, childList: true, characterData: true, attributes: true,
        attributeFilter: ['style', 'class', 'hidden'],
      });
      page.addEventListener('load', schedule, true);
    }
    window.addEventListener('resize', schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    document.fonts?.ready.then(schedule);
    schedule();

    return () => {
      stopped = true;
      resize.disconnect();
      mutations.disconnect();
      for (const page of pages) page.removeEventListener('load', schedule, true);
      window.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', schedule);
      clearTimeout(timeout);
    };
  });

  return hasOverflow ? [warning] : [];
}
