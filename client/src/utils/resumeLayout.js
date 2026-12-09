import { parseRemValue } from './formatters.js';

// This file translates a flat, ordered list of saved containers into a page layout.
// The supported shape is: outer sidebars + one central group of columns, with rows
// above/below that group. The hierarchy is inferred; containers are not nested.
// A container's type describes its place on the page, not how its sections flow.
// Sections inside both row and column containers still stack vertically.
//
// The resolver below is read-only. The plan* helpers propose edits to ordering and
// settings; callers apply those proposals to state and persist them separately.

// A track is a vertical strip of the page grid. When rows have no ordinary body
// columns underneath them, they need a shared strip of their own between sidebars.
// This reserved identifier represents that space, never a saved container entity.
export const ROW_CONTENT_TRACK = '__row_content__';

// Resolve percentage widths for supplied items using their layout.width settings.
// Overrides are temporary values from resize previews.
export function resolveContentWidths(contentById, contentIds, overrides = {}) {
  const widths = {};
  const automatic = [];
  let fixed = 0;
  for (const id of contentIds) {
    const width = contentById[id]?.layout?.width;
    const parsed = Number.parseFloat(overrides[id] ?? width?.value);
    const value = Number.isFinite(parsed) ? parsed : 0;
    if (overrides[id] == null && (width?.auto || !(value > 0))) {
      automatic.push(id);
    } else {
      widths[id] = value > 0 ? value : 1;
      fixed += widths[id];
    }
  }
  // Automatic items share the unclaimed width. If manual values already use
  // 100 or more, give automatic items a positive fallback before normalizing.
  const share = fixed < 100
    ? (100 - fixed) / Math.max(1, automatic.length)
    : 100 / Math.max(1, contentIds.length);
  for (const id of automatic) widths[id] = share;
  // Treat the results as proportions so even inconsistent saved totals fill the available width.
  const total = Object.values(widths).reduce((sum, width) => sum + width, 0);
  // Allocate hundredths together so rounding never loses part of the total.
  const shares = contentIds.map(id => {
    const exact = widths[id] / total * 10000;
    return { id, units: Math.floor(exact), remainder: exact % 1 };
  });
  const remaining = 10000 - shares.reduce((sum, share) => sum + share.units, 0);
  const ranked = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < remaining && i < ranked.length; i++) ranked[i].units++;
  // Keep very small legacy items positive at the supported precision.
  for (const share of shares) {
    if (share.units === 0) {
      const largest = shares.reduce((a, b) => a.units >= b.units ? a : b);
      largest.units--;
      share.units = 1;
    }
  }
  for (const { id, units } of shares) widths[id] = units / 100;
  return widths;
}

function arrangeContainers(containersById, orderedContainerIds) {
  // Ignore stale IDs and duplicates without modifying the saved ordering.
  const ids = [...new Set(orderedContainerIds)].filter(id => containersById[id]);
  const columnIds = ids.filter(id => containersById[id].type !== 'row');
  const rowIds = ids.filter(id => containersById[id].type === 'row');
  const errors = [];
  // Peel off full-height columns at both edges. Everything between them belongs
  // to the single body column group. Multiple sidebars per edge are allowed.
  let first = 0;
  let last = columnIds.length - 1;
  while (first <= last && containersById[columnIds[first]].spanFullPage) first++;
  while (last >= first && containersById[columnIds[last]].spanFullPage) last--;
  const bodyIds = columnIds.slice(first, last + 1);
  const hasRowContentTrack = rowIds.length > 0 && bodyIds.length === 0;
  if (hasRowContentTrack) {
    // With no body columns, the rows' position in the original list tells us
    // where to insert their shared track relative to the sidebars.
    const firstRowIndex = ids.indexOf(rowIds[0]);
    const lastRowIndex = ids.indexOf(rowIds.at(-1));
    first = columnIds.filter(id => ids.indexOf(id) < firstRowIndex).length;
    if (ids.slice(firstRowIndex, lastRowIndex).some(id => containersById[id].type !== 'row')) {
      errors.push('Keep rows together between full-height side columns.');
    }
  }
  const trackIds = [...columnIds];
  if (hasRowContentTrack) trackIds.splice(first, 0, ROW_CONTENT_TRACK);
  // Unsupported arrangements produce warnings but still get a usable placement:
  // an interior full-height column stays in the body, and intervening rows go below it.
  if (bodyIds.some(id => containersById[id].spanFullPage)) {
    errors.push('Full-height columns must be at the outside edges.');
  }
  const bodyStart = ids.indexOf(bodyIds[0]);
  const bodyEnd = ids.indexOf(bodyIds.at(-1));
  if (bodyStart >= 0 && ids.slice(bodyStart, bodyEnd).some(id => containersById[id].type === 'row')) {
    errors.push('Keep ordinary columns together; intervening rows are shown below the column group.');
  }
  const before = rowIds.filter(id => bodyStart < 0 || ids.indexOf(id) < bodyStart);
  const after = rowIds.filter(id => !before.includes(id));
  // Each inner array is one horizontal band: a row container alone, or all body
  // columns side by side. Sidebars are placed separately across every band.
  const rows = [...before.map(id => [id]), ...(bodyIds.length ? [bodyIds] : []), ...after.map(id => [id])];
  // A page containing only full-height columns still needs one band to occupy.
  if (!rows.length) rows.push([]);
  return {
    ids, columnIds, trackIds, bodyIds, rows, errors, hasRowContentTrack,
    firstBodyColumn: first + 1,
    // fillRowIndex: bodyIds.length ? before.length : rows.length - 1,
    fillRowIndex: rows.length - 1,
  };
}

function placeContainers(containersById, arrangement) {
  // Convert the inferred groups into explicit positions. Grid positions start at
  // 1; array indexes start at 0. Sidebars span all bands, while rows span the body
  // columns (or the single synthetic track when there are no body columns).
  const { ids, trackIds, bodyIds, rows, firstBodyColumn } = arrangement;
  const placementsByContainerId = {};
  for (const id of ids) {
    const columnIndex = trackIds.indexOf(id);
    const isRow = containersById[id].type === 'row';
    const sidebar = !isRow && !bodyIds.includes(id);
    const rowStart = sidebar ? 1 : rows.findIndex(row => row.includes(id)) + 1;
    const rowSpan = sidebar ? rows.length : 1;
    const columnStart = isRow ? firstBodyColumn : columnIndex + 1;
    const columnSpan = isRow ? Math.max(1, bodyIds.length) : 1;
    placementsByContainerId[id] = { rowStart, rowSpan, columnStart, columnSpan };
  }
  return placementsByContainerId;
}

function resolveContainerBoundaries(placements, rowCount, columnCount) {
  // Spacing depends on what an edge touches: the outside of the page or another
  // container. These labels let sectionSpacing.js choose margins/gaps later.
  return Object.fromEntries(Object.entries(placements).map(([id, placement]) => {
    const { rowStart, rowSpan, columnStart, columnSpan } = placement;
    return [id, {
      top: rowStart === 1 ? 'page' : 'containerVertical',
      bottom: rowStart + rowSpan - 1 === rowCount ? 'page' : 'containerVertical',
      left: columnStart === 1 ? 'page' : 'containerHorizontal',
      right: columnStart + columnSpan - 1 === columnCount ? 'page' : 'containerHorizontal',
    }];
  }));
}

// Keep grid line numbers stable across pages while letting the last occupied band fill.
export function pageGridRows(groups, hasContent) {
  const last = groups.findLastIndex(group => group.some(hasContent));
  if (last < 0) return '1fr';
  return groups.map((_, index) => index === last ? 'minmax(min-content, 1fr)' : 'auto').join(' ');
}

// Main rendering entry point: infer groups, place containers, classify their edges,
// then calculate widths. Return one shared description for CSS, spacing, and resizing.
export function resolveResumeLayout({ containersById, orderedContainerIds, widthOverrides, rowContentWidth }) {
  const arrangement = arrangeContainers(containersById, orderedContainerIds);
  const { columnIds, trackIds, rows, fillRowIndex, errors, hasRowContentTrack } = arrangement;
  const placementsByContainerId = placeContainers(containersById, arrangement);
  const boundariesByContainerId = resolveContainerBoundaries(
    placementsByContainerId, rows.length, Math.max(1, trackIds.length),
  );
  // Resizing follows neighboring vertical tracks, not neighboring entries in the
  // saved list (which may have header/footer rows between column entries).
  const resizeNeighborsByContainerId = Object.fromEntries(
    trackIds.map((id, index) => [id, trackIds[index + 1] ?? null]),
  );
  // The synthetic track's saved width belongs to resume.layout.rowContentWidth.
  // Supply a temporary container-shaped value so the same width resolver can use it.
  const widthSources = hasRowContentTrack
    ? { ...containersById, [ROW_CONTENT_TRACK]: { layout: { width: rowContentWidth ?? { auto: true } } } }
    : containersById;
  const widthsById = resolveContentWidths(widthSources, trackIds, widthOverrides);
  // All rows in this special layout resize the same shared space, rather than
  // each keeping a width that could disagree with the other rows.
  const resizeTrackByContainerId = Object.fromEntries(arrangement.ids.map(id => [
    id, hasRowContentTrack && containersById[id].type === 'row' ? ROW_CONTENT_TRACK : id,
  ]));
  for (const id of arrangement.ids) {
    if (resizeTrackByContainerId[id] === ROW_CONTENT_TRACK) {
      resizeNeighborsByContainerId[id] = resizeNeighborsByContainerId[ROW_CONTENT_TRACK];
    }
  }
  return {
    errors, columnIds, trackIds, widthsById, placementsByContainerId, boundariesByContainerId,
    resizeTrackByContainerId, hasRowContentTrack, bodyColumnIds: arrangement.bodyIds,
    resizeNeighborsByContainerId,
    // Central bands flow in order; full-height sidebars paginate independently.
    paginationGroups: rows.filter(group => group.length > 0),
    independentContainerIds: arrangement.ids.filter(id =>
      containersById[id].type !== 'row' && !arrangement.bodyIds.includes(id)),
    // Fractional tracks preserve the resolved proportions. A zero minimum lets
    // narrow columns shrink even when their content would prefer more width.
    gridTemplateColumns: trackIds.length
      ? trackIds.map(id => `minmax(0, ${widthsById[id]}fr)`).join(' ')
      : 'minmax(0, 1fr)',
    // The body fills remaining height via the last band of content expanding to the bottom of the page.
    gridTemplateRows: rows.map((_, index) =>
      index === fillRowIndex ? 'minmax(min-content, 1fr)' : 'auto'
    ).join(' '),
  };
}

const GAP_BY_BOUNDARY = {
  containerHorizontal: 'horizontal',
  containerVertical: 'vertical',
  section: 'section',
};

// Keep this unclamped: a section offset can cancel a negative container offset.
export function resolveSectionPaddingBase({ boundary, resumeLayout, containerLayout, side }) {
  const base = boundary === 'page' ? resumeLayout.padding?.[side]
    : resumeLayout.gap?.[GAP_BY_BOUNDARY[boundary]];
  return parseRemValue(base) + (boundary === 'section' ? 0 : parseRemValue(containerLayout?.padding?.[side]));
}

export function minimumPaddingForBase(base) {
  // Round the lower bound upward to a storable hundredth of a rem.
  return Math.ceil((-base - 1e-10) * 100) / 100 || 0;
}

// A first/last section inherits the container's outside edge. Edges between
// sections use section spacing instead. Other sides keep the container boundary.
export function deriveSectionBoundaries(containerBoundaries, orderedSectionIds, sectionId, flow = 'vertical') {
  if (!containerBoundaries || !orderedSectionIds.includes(sectionId)) return null;
  const start = flow === 'horizontal' ? 'left' : 'top';
  const end = flow === 'horizontal' ? 'right' : 'bottom';
  return {
    ...containerBoundaries,
    [start]: orderedSectionIds[0] === sectionId ? containerBoundaries[start] : 'section',
    [end]: orderedSectionIds.at(-1) === sectionId ? containerBoundaries[end] : 'section',
  };
}

// Roles such as header or leftSidebar are inferred UI concepts, not stored fields.
// To change a role, change type/spanFullPage AND move the container to the matching
// place in the flat list. Its sections stay attached to the same container.
export function planContainerRole(containers, id, role) {
  const layout = resolveResumeLayout({ containersById: containers.byId, orderedContainerIds: containers.allIds });
  const remaining = containers.allIds.filter(candidate => candidate !== id);
  const left = remaining.filter(candidate => getContainerRole(layout, containers.byId[candidate]) === 'leftSidebar');
  const right = remaining.filter(candidate => getContainerRole(layout, containers.byId[candidate]) === 'rightSidebar');
  const middle = remaining.filter(candidate => !left.includes(candidate) && !right.includes(candidate));
  const container = containers.byId[id];
  const next = {
    ...container,
    type: ['row', 'header', 'footer'].includes(role) ? 'row' : 'column',
    spanFullPage: role !== 'column',
  };
  if (container.type === 'row' && next.type === 'column') {
    // A former row did not own a column track; start its new track at automatic width.
    next.layout = { ...container.layout, width: { auto: true } };
  }
  const byId = { ...containers.byId, [id]: next };
  if (role === 'leftSidebar') left.unshift(id);
  else if (role === 'rightSidebar') right.push(id);
  else if (role === 'header') middle.unshift(id);
  else if (role === 'footer') middle.push(id);
  else {
    const ordinary = middle.findIndex(candidate => byId[candidate].type !== 'row' && !byId[candidate].spanFullPage);
    const oldIndex = remaining.slice(0, containers.allIds.indexOf(id)).filter(candidate => middle.includes(candidate)).length;
    middle.splice(role === 'column' && ordinary >= 0 ? ordinary : Math.min(oldIndex, middle.length), 0, id);
  }
  const ids = [...left, ...middle, ...right];
  return { ids, next, errors: resolveResumeLayout({ containersById: byId, orderedContainerIds: ids }).errors };
}

// Translate the two settings into a valid placement, keeping sections attached.
export function planContainerSettings(containers, id, { type, spanFullPage }) {
  const container = containers.byId[id];
  const layout = resolveResumeLayout({ containersById: containers.byId, orderedContainerIds: containers.allIds });
  const oldRole = getContainerRole(layout, container);
  let role = type === 'row' ? 'header' : 'column';
  if (type === 'column' && spanFullPage) {
    // Preserve a right sidebar's side, or choose the closest edge based on the
    // column's position within the body. The midpoint defaults to the left.
    const index = layout.bodyColumnIds.indexOf(id);
    role = oldRole === 'rightSidebar' || (index >= 0 && index > (layout.bodyColumnIds.length - 1) / 2)
      ? 'rightSidebar' : 'leftSidebar';
  }
  const plan = planContainerRole(containers, id, role);
  // Place new rows after existing top rows, and new columns at the appropriate edge.
  if (role === 'header' || role === 'column') {
    const ids = plan.ids.filter(candidate => candidate !== id);
    const body = ids.filter(candidate => containers.byId[candidate].type !== 'row' && !containers.byId[candidate].spanFullPage);
    let index;
    if (body.length) {
      index = role === 'header' || oldRole === 'leftSidebar'
        ? ids.indexOf(body[0]) : ids.indexOf(body.at(-1)) + 1;
    } else {
      index = plan.ids.indexOf(id);
    }
    ids.splice(index, 0, id);
    plan.ids = ids;
  }
  plan.errors = resolveResumeLayout({
    containersById: { ...containers.byId, [id]: plan.next },
    orderedContainerIds: plan.ids,
  }).errors;
  return plan;
}

// Move visual neighbors together: rows cross the whole body; sidebars cross the center.
// Direction -1 means up/left; +1 means down/right. Null means no valid move.
export function planContainerMove(containers, id, direction) {
  if (!containers.byId[id] || ![-1, 1].includes(direction)) return null;
  const layout = resolveResumeLayout({ containersById: containers.byId, orderedContainerIds: containers.allIds });
  const container = containers.byId[id];
  const body = layout.bodyColumnIds;
  let blocks;
  if (container.type !== 'row' && !container.spanFullPage) {
    // An ordinary column can only swap with another column inside the body.
    blocks = body.map(candidate => [candidate]);
  } else {
    // A moving row treats all body columns as one neighbor. A moving sidebar
    // treats the entire center (rows plus body) as one neighbor. This prevents
    // moves from splitting the groups the renderer requires to stay together.
    const center = containers.allIds.filter(candidate =>
      containers.byId[candidate].type === 'row' || body.includes(candidate));
    const grouped = container.type === 'row' ? body : center;
    const candidates = container.type === 'row' ? center : containers.allIds;
    blocks = [];
    for (const candidate of candidates) {
      if (!grouped.includes(candidate)) blocks.push([candidate]);
      else if (candidate === grouped[0]) blocks.push(grouped);
    }
  }
  const index = blocks.findIndex(block => block.includes(id));
  const next = index + direction;
  if (index < 0 || next < 0 || next >= blocks.length) return null;
  [blocks[index], blocks[next]] = [blocks[next], blocks[index]];
  const moved = blocks.flat();
  const affected = new Set(moved);
  let cursor = 0;
  // Replace only the participating positions, leaving unrelated containers in place.
  const ids = containers.allIds.map(candidate => affected.has(candidate) ? moved[cursor++] : candidate);
  return resolveResumeLayout({ containersById: containers.byId, orderedContainerIds: ids }).errors.length ? null : ids;
}

// Both input methods preserve the pair's total and use the same lower bound.
// Small existing pairs remain resizable instead of requiring 20% combined width.
export function resizeColumnWidths(leftWidth, rightWidth, delta) {
  const total = Math.round((leftWidth + rightWidth) * 100);
  const minimum = Math.ceil(Math.min(1000, total / 4));
  const left = Math.min(Math.max(Math.round((leftWidth + delta) * 100), minimum), total - minimum);
  return { leftWidth: left / 100, rightWidth: (total - left) / 100 };
}

// A manual edit transfers width only within the same adjacent pair as resizing.
export function getColumnWidthLimits(layout, id) {
  const index = layout.trackIds.indexOf(id);
  if (index < 0) return null;
  // Prefer borrowing space from the right; the final track borrows from the left.
  const neighborId = layout.trackIds[index + 1] ?? layout.trackIds[index - 1];
  if (neighborId == null) return { neighborId: null, min: 100, max: 100, total: 100 };
  const units = Math.round((layout.widthsById[id] + layout.widthsById[neighborId]) * 100);
  const minimum = Math.ceil(Math.min(1000, units / 4));
  return { neighborId, min: minimum / 100, max: (units - minimum) / 100, total: units / 100 };
}


// Read the visual role back from the resolved placement. Without a body column
// group, stacked rows have no header/footer distinction, so their role is just row.
export function getContainerRole(layout, container) {
  if (container.type === 'row' && layout.hasRowContentTrack) return 'row';
  const placement = layout.placementsByContainerId[container.id];
  const body = layout.placementsByContainerId[layout.bodyColumnIds[0]];
  if (container.type === 'row') {
    return body && placement.rowStart > body.rowStart ? 'footer' : 'header';
  }
  if (!container.spanFullPage) return 'column';
  const centerIndex = layout.trackIds.indexOf(ROW_CONTENT_TRACK);
  return placement.columnStart > (centerIndex >= 0 ? centerIndex + 1 : body?.columnStart ?? 1)
    ? 'rightSidebar' : 'leftSidebar';
}
