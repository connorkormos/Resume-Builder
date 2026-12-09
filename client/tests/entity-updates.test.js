import assert from 'node:assert/strict';
import test from 'node:test';
import undoable, { ActionCreators } from "redux-undo";
import reducer, { updateResume, updateContainer, updateSection, updateField, updateSubsection } from '../src/store/resumeSlice.js';

const value = text => [{ type: 'paragraph', children: [{ text }] }];
const document = () => ({
  ...reducer(undefined, { type: 'init' }),
  sections: { byId: { s: { id: 's', subsectionIds: ['a', 'b'] } }, allIds: ['s'] },
  subsections: {
    byId: {
      a: { id: 'a', sectionId: 's', position: 1, fieldIds: ['f'], layout: { padding: { top: '1rem', bottom: '2rem' } } },
      b: { id: 'b', sectionId: 's', position: 2, fieldIds: [] },
    },
    allIds: ['a', 'b'],
  },
  fields: {
    byId: { f: { id: 'f', subsectionId: 'a', value: value('Old'), layout: { grid: { fillRow: false, column: 2 } }, styling: { color: 'red', fontSizeOffset: 1 } } },
    allIds: ['f'],
  },
});

test('subsection deep patches preserve padding and position zero reorders the parent', () => {
  const before = document();
  const after = reducer(before, updateSubsection({ id: 'b', position: 0 }));
  assert.deepEqual(after.sections.byId.s.subsectionIds, ['b', 'a']);
  const patched = reducer(after, updateSubsection({ id: 'a', layout: { padding: { top: '3rem' } } }));
  assert.deepEqual(patched.subsections.byId.a.layout.padding, { top: '3rem', bottom: '2rem' });
  assert.deepEqual(before.sections.byId.s.subsectionIds, ['a', 'b']);
});

test('unified field updates replace text while merging layout and styling', () => {
  const before = document();
  const after = reducer(before, updateField({
    id: 'f', value: [], layout: { grid: { fillRow: true }, startNewRow: false }, styling: { color: null },
  }));
  assert.deepEqual(after.fields.byId.f.value, []);
  assert.deepEqual(after.fields.byId.f.layout, { grid: { fillRow: true, column: 2 }, startNewRow: false });
  assert.deepEqual(after.fields.byId.f.styling, { color: null, fontSizeOffset: 1 });
  assert.deepEqual(before.fields.byId.f.value, value('Old'));
});

test('field value updates retain the missing-subsection guard', () => {
  const before = document();
  delete before.subsections.byId.a;
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal(reducer(before, updateField({ id: 'f', value: value('New') })), before);
  } finally {
    console.error = originalError;
  }
});

test('all five updating reducers normalize formatting while preserving unrelated data', () => {
  const original = document();
  original.containers = { byId: { c: { id: 'c', sectionIds: ['s'] } }, allIds: ['c'] };
  const changes = {
    styling: { fontSizeOffset: -0.456, lineHeightOffset: 0.126 },
    layout: { padding: { top: '0.126rem' } },
  };
  const originalChanges = structuredClone(changes);
  const cases = [
    [updateResume(changes), state => state],
    [updateContainer({ id: 'c', ...changes }), state => state.containers.byId.c],
    [updateSection({ id: 's', ...changes }), state => state.sections.byId.s],
    [updateSubsection({ id: 'a', ...changes }), state => state.subsections.byId.a],
    [updateField({ id: 'f', ...changes }), state => state.fields.byId.f],
  ];

  for (const [action, selectEntity] of cases) {
    const before = structuredClone(original);
    const after = reducer(original, action);
    const entity = selectEntity(after);
    assert.equal(entity.styling.fontSizeOffset, -0.46);
    assert.equal(entity.styling.lineHeightOffset, 0.13);
    assert.equal(entity.layout.padding.top, '0.13rem');
    assert.deepEqual(after.fields.byId.f.value, original.fields.byId.f.value);
    assert.deepEqual(original, before);
    assert.deepEqual(changes, originalChanges);
  }
});

test('decreasing parent padding corrects only shared edges in the same undo step', () => {
  const layout = left => ({ padding: { left, right: '1rem' } });
  const before = {
    ...document(), layout: layout('1rem'),
    containers: { allIds: ['row'], byId: {
      row: { id: 'row', type: 'row', sectionIds: ['first', 'last'], layout: layout('-0.5rem') },
    } },
    sections: { allIds: ['first', 'last'], byId: {
      first: { id: 'first', layout: layout('-0.5rem') },
      last: { id: 'last', layout: layout('0rem') },
    } },
  };
  const history = undoable(reducer);
  const change = left => updateResume({ layout: { padding: { left } } });
  const after = history({ past: [], present: before, future: [] }, change('0.75rem'));
  assert.equal(after.present.containers.byId.row.layout.padding.left, '-0.5rem');
  assert.deepEqual(after.present.sections.byId.first.layout, layout('-0.25rem'));
  assert.strictEqual(after.present.sections.byId.last, before.sections.byId.last);
  assert.deepEqual(history(after, ActionCreators.undo()).present, before);

  const smaller = reducer(after.present, change('0.25rem'));
  assert.deepEqual(smaller.containers.byId.row.layout, layout('-0.25rem'));
  assert.deepEqual(smaller.sections.byId.first.layout, layout('0rem'));
  const containerEdit = reducer(before, updateContainer({ id: 'row', layout: { padding: { left: '-0.8rem' } } }));
  assert.deepEqual(containerEdit.sections.byId.first.layout, layout('-0.2rem'));
  assert.strictEqual(containerEdit.sections.byId.last, before.sections.byId.last);
});
