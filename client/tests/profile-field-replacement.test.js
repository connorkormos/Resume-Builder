import assert from 'node:assert/strict';
import test from 'node:test';
import { getSharedBlockProperties, replaceResumeFieldValue } from '../src/pages/ResumeEditorPage/features/EditorToolbar/helpers/importProfileHelpers.js';

const paragraph = (...children) => ({ type: 'paragraph', children });
const item = (...children) => ({ type: 'list-item', children });
const bullets = (...children) => ({ type: 'unordered-list', children });
const numbered = (...children) => ({ type: 'ordered-list', children });
const profile = (...lines) => ({ value: lines.map(text => paragraph({ text })) });

test('existing paragraphs keep their own formatting and new paragraphs share only common properties', () => {
    const blocks = [
        { ...paragraph({ text: 'ONE', bold: true, italic: true }), textAlign: 'left' },
        { ...paragraph({ text: 'Two', bold: true, underline: true }), textAlign: 'center' },
    ];
    assert.deepEqual(getSharedBlockProperties(blocks), {});
    assert.deepEqual(replaceResumeFieldValue(blocks, profile('first', 'second', 'third')), [
        { ...paragraph({ text: 'FIRST', bold: true, italic: true }), textAlign: 'left' },
        { ...paragraph({ text: 'second', bold: true, underline: true }), textAlign: 'center' },
        paragraph({ text: 'third', bold: true }),
    ]);
});

test('mixed case and mixed marks are discarded, shared marks and incoming links combine', () => {
    const blocks = [paragraph(
        { text: 'OLD ', bold: true, italic: true, link: 'old' },
        { text: 'name', bold: true, link: 'old' },
    ), paragraph({ text: 'unused' })];
    const source = { value: [paragraph({ text: 'See ', bold: false }, { text: 'Site', link: 'new', underline: true })] };
    const before = structuredClone({ blocks, source });
    assert.deepEqual(replaceResumeFieldValue(blocks, source), [
        paragraph({ text: 'See ', bold: true }, { text: 'Site', bold: true, link: 'new', underline: true }),
    ]);
    assert.deepEqual({ blocks, source }, before);
});

test('boundary icons retain styling and spacing, without stale links or interior icons', () => {
    const icon = { type: 'icon', iconId: 'mail', iconColor: 'blue', children: [{ text: '' }] };
    const linked = { ...icon, link: 'old', children: [{ text: '', link: 'old' }] };
    const empty = { text: '' };
    const blocks = [paragraph(empty, linked, { text: '  Old' }, icon, { text: 'name ' }, linked, empty)];
    assert.deepEqual(replaceResumeFieldValue(blocks, profile('New', 'Another')), [
        paragraph(empty, icon, { text: '  New ' }, icon, empty),
        paragraph({ text: 'Another' }),
    ]);
});

test('list wrappers survive and additional items inherit common alignment, marks and uppercase', () => {
    for (const type of ['ordered-list', 'unordered-list']) {
        const row = (text, marks = {}) => ({ ...item({ text, bold: true, ...marks }), textAlign: 'right' });
        const list = { type, children: [row('A', { italic: true }), row('B'), row('C', { underline: true })] };
        assert.deepEqual(replaceResumeFieldValue([list], profile('one', '', 'two', 'three', 'four')), [
            { type, children: [row('ONE', { italic: true }), row('TWO'), row('THREE', { underline: true }), row('FOUR')] },
        ]);
    }
});

test('empty fields, blank paragraphs, and numeric templates preserve incoming case', () => {
    const source = profile('Title', '', 'Next');
    assert.deepEqual(replaceResumeFieldValue([], source), source.value);
    const blocks = [paragraph({ text: '', italic: true }), paragraph({ text: '2025' })];
    assert.deepEqual(replaceResumeFieldValue(blocks, profile('Role', 'Today')), [
        paragraph({ text: 'Role', italic: true }), paragraph({ text: 'Today' }),
    ]);
    assert.equal(replaceResumeFieldValue(blocks, profile('  ')), blocks);
});

test('mixed and nested blocks consume content once in display order', () => {
    const nested = text => ({ type: 'ordered-list', children: [item({ text })] });
    const tree = (a, b, c) => [
        paragraph({ text: a }),
        { type: 'unordered-list', children: [item(paragraph({ text: b }), nested(c))] },
    ];
    const source = { value: tree('One', 'Two', 'Three') };
    assert.deepEqual(replaceResumeFieldValue(tree('old', 'old', 'old'), source), source.value);
    assert.deepEqual(replaceResumeFieldValue([], source), profile('One', 'Two', 'Three').value);
});

test('profile nesting survives list conversion, extra items and returns to earlier levels', () => {
    const tree = (list, marks) => {
        const text = value => ({ text: value, ...marks });
        return [list(
            item(paragraph(text('Parent')), list(
                item(paragraph(text('Child')), list(item({ ...text('Deep'), link: 'new' }))),
                item(text('Sibling')),
            )),
            item(text('Next')),
        )];
    };
    const source = { value: tree(bullets, {}) };
    const destination = [numbered(item({ text: 'Old', bold: true }))];
    const before = structuredClone({ source, destination });
    assert.deepEqual(replaceResumeFieldValue(destination, source), tree(numbered, { bold: true }));
    assert.deepEqual({ source, destination }, before);
});

test('flat profile items remove template nesting while retaining each position’s formatting', () => {
    const destination = [bullets(item(
        paragraph({ text: 'OLD' }),
        numbered(item({ text: 'Nested', italic: true })),
    ))];
    const source = { value: [numbered(item({ text: 'First' }), item({ text: 'Second' }))] };
    assert.deepEqual(replaceResumeFieldValue(destination, source), [
        bullets(item(paragraph({ text: 'FIRST' })), item({ text: 'Second', italic: true })),
    ]);
});

test('children of a skipped blank item do not attach to an unrelated sibling', () => {
    const source = { value: [bullets(
        item({ text: 'First' }),
        item(paragraph({ text: '' }), bullets(item({ text: 'Second' }), item({ text: 'Third' }))),
    )] };
    assert.deepEqual(replaceResumeFieldValue([numbered(item({ text: '' }))], source), [
        numbered(item({ text: 'First' }), item({ text: 'Second' }), item({ text: 'Third' })),
    ]);
});
