import { resolveResumeLayout, deriveSectionBoundaries, resolveContentWidths } from './resumeLayout.js';
import { resolveSectionPadding } from '@/pages/ResumeEditorPage/features/ResumePaper/hooks/useSectionPaddingResize.js';
import { roundMathMax } from '@/utils/formatters.js';

// Stored border/typography metadata is consumed by the content renderers, not CSS.
function sectionCss(styling = {}) {
  const css = { ...styling };
  delete css.border;
  delete css.fontSizeOffset;
  delete css.lineHeightOffset;
  return css;
}

export function previewPadding(layout, preview, target, id) {
  if (!preview || preview.target !== target || preview.id !== id) return layout;
  const updatedLayout = {
    ...layout,
    padding: { ...layout?.padding, [preview.side]: `${roundMathMax(preview.value)}rem` },
  };
  return updatedLayout;
}

// Independent of React/Redux. Thumbnails pass their own document; the editor can
// overlay transient widths, section moves, and padding without mutating it.
export function resolveResumePresentation(resume, overrides = {}) {
  const resumeLayout = previewPadding(resume.layout, overrides.padding, 'resume', null);
  const layout = resolveResumeLayout({
    containersById: resume.containers.byId,
    orderedContainerIds: resume.containers.allIds,
    rowContentWidth: resumeLayout.rowContentWidth,
    widthOverrides: overrides.widths ?? {},
  });
  const containersById = {};
  const sectionsById = {};
  const containerIds = resume.containers.allIds.filter(id => layout.placementsByContainerId[id]);
  for (const containerId of containerIds) {
    const container = resume.containers.byId[containerId];
    const placement = layout.placementsByContainerId[containerId];
    const sectionIds = (overrides.sectionIds?.[containerId] ?? container.sectionIds ?? [])
      .filter(id => resume.sections.byId[id]);
    const sectionWidths = container.type === 'row'
      ? resolveContentWidths(resume.sections.byId, sectionIds)
      : null;
    containersById[containerId] = {
      sectionIds,
      style: {
        position: 'relative',
        alignSelf: 'stretch',
        minWidth: 0,
        display: 'flex',
        flexDirection: container.type === 'row' ? 'row' : 'column',
        gridRow: `${placement.rowStart} / span ${placement.rowSpan}`,
        gridColumn: `${placement.columnStart} / span ${placement.columnSpan}`,
      },
    };
    const containerLayout = previewPadding(container.layout, overrides.padding, 'container', containerId);
    sectionIds.forEach((sectionId, index) => {
      const section = resume.sections.byId[sectionId];
      const boundaries = deriveSectionBoundaries(
        layout.boundariesByContainerId[containerId],
        sectionIds,
        sectionId,
        container.type === 'row' ? 'horizontal' : 'vertical',
      );
      const sectionLayout = previewPadding(section.layout, overrides.padding, 'section', sectionId);
      const padding = resolveSectionPadding({ boundaries, resumeLayout, containerLayout, sectionLayout });
      const hasNextSection = index < sectionIds.length - 1;
      sectionsById[sectionId] = {
        containerId, boundaries, padding, hasNextSection,
        containerBoundaries: layout.boundariesByContainerId[containerId],
        style: {
          ...sectionCss(section.styling),
          ...padding,
          position: 'relative',
          height: 'min-content',
          boxSizing: 'border-box',
          minWidth: 0,
          ...(container.type !== 'row' && { width: '100%' }),
          flex: container.type === 'row'
            ? `0 0 ${sectionWidths[sectionId]}%`
            : hasNextSection ? '0 0 auto' : '1 0 auto',
          backgroundColor: section.styling?.backgroundColor ?? resume.styling?.backgroundColor ?? 'transparent'
        },
      };
    });
  }
  return {
    layout, resumeLayout, containerIds, containersById, sectionsById,
    pageStyle: {
      ...resume.styling,
      '--resume-page-padding-top': resumeLayout.padding?.top ?? '0rem',
      display: 'grid',
      gridTemplateColumns: layout.gridTemplateColumns,
      gridTemplateRows: layout.gridTemplateRows,
      gap: 0,
      padding: 0,
      width: '100%',
      height: '100%',
      wordBreak: 'break-word',
    },
  };
}
