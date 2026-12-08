import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setSectionWidth } from '@/store/resumeSlice.js';
import { resolveContentWidths, resizeColumnWidths } from '@/utils/resumeLayout.js';

export function useSectionWidthResize(container, sectionsById, sectionIds) {
  const dispatch = useDispatch();
  const dragRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const widths = container.type === 'row'
    ? resolveContentWidths(sectionsById, sectionIds) : {};

  useEffect(() => () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.handle.hasPointerCapture(drag.pointerId)) {
      drag.handle.releasePointerCapture(drag.pointerId);
    }
  }, []);

  const finish = (commit) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (drag.handle.hasPointerCapture(drag.pointerId)) drag.handle.releasePointerCapture(drag.pointerId);
    setPreview(null);
    // Do not apply a stale drag if the pair moved or changed during the gesture.
    if (commit && container.type === 'row'
      && sectionIds[sectionIds.indexOf(drag.leftId) + 1] === drag.rightId
      && widths[drag.leftId] === drag.leftWidth && widths[drag.rightId] === drag.rightWidth
      && drag.value !== drag.leftWidth) {
      dispatch(setSectionWidth({ id: drag.leftId, value: drag.value }));
    }
  };

  const getHandleProps = (leftId, rightId) => ({
    onClick: event => event.stopPropagation(),
    onPointerDown: event => {
      if (event.button !== 0 || dragRef.current) return;
      const handle = event.currentTarget;
      const rowWidth = handle.closest('.resumeSection').parentElement.getBoundingClientRect().width;
      if (!rowWidth) return;
      event.preventDefault();
      event.stopPropagation();
      handle.focus();
      handle.setPointerCapture(event.pointerId);
      dragRef.current = {
        handle, pointerId: event.pointerId, startX: event.clientX, rowWidth,
        leftId, rightId, leftWidth: widths[leftId], rightWidth: widths[rightId], value: widths[leftId],
      };
      setPreview({ [leftId]: widths[leftId], [rightId]: widths[rightId] });
    },
    onPointerMove: event => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const delta = (event.clientX - drag.startX) / drag.rowWidth * 100;
      const pair = resizeColumnWidths(drag.leftWidth, drag.rightWidth, delta);
      drag.value = pair.leftWidth;
      setPreview({ [drag.leftId]: pair.leftWidth, [drag.rightId]: pair.rightWidth });
    },
    onPointerUp: event => {
      if (event.pointerId === dragRef.current?.pointerId) finish(true);
    },
    onPointerCancel: () => finish(false),
    onLostPointerCapture: () => finish(false),
    onKeyDown: event => {
      event.stopPropagation();
      if (event.key === 'Escape') {
        finish(false);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (dragRef.current) return;
        const pair = resizeColumnWidths(widths[leftId], widths[rightId], event.key === 'ArrowRight' ? 1 : -1);
        if (pair.leftWidth !== widths[leftId]) dispatch(setSectionWidth({ id: leftId, value: pair.leftWidth }));
      }
    },
  });

  return { preview, getHandleProps };
}
