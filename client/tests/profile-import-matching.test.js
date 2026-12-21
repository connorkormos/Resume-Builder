import assert from 'node:assert/strict';
import test from 'node:test';
import { getProfileFieldText, getSharedMarks, matchProfileFields } from '../src/pages/ResumeEditorPage/features/EditorToolbar/helpers/importProfileHelpers.js';

test('shared marks ignore icons, blank leaves, links, and inconsistent formatting', () => {
    const paragraph = { type: 'paragraph', textAlign: 'center', children: [
        { text: '' },
        { type: 'icon', children: [{ text: 'icon' }] },
        Object.freeze({ text: 'One', bold: true, italic: true, color: 'red', link: 'url', fontSizeOffset: 0 }),
        { text: ' ' },
        { text: 'Two', bold: true, color: 'blue', link: 'url', fontSizeOffset: 0 },
    ] };
    assert.deepEqual(getSharedMarks(paragraph), { bold: true, fontSizeOffset: 0 });
});

test('individual items retain their marks while a list or field shares only bold', () => {
    const items = [{ italic: true }, {}, { underline: true }].map(marks => ({
        type: 'list-item', children: [{ text: 'Item', bold: true, ...marks }],
    }));
    assert.deepEqual(getSharedMarks(items[0]), { bold: true, italic: true });
    assert.deepEqual(getSharedMarks({ type: 'unordered-list', children: items }), { bold: true });
    assert.deepEqual(getSharedMarks(items), { bold: true });
});

test('empty blocks use the first non-icon leaf when available', () => {
    const leaf = { text: '', color: 'red', link: 'url' };
    const icon = { type: 'icon', children: [{ text: '', bold: true }] };
    assert.deepEqual(getSharedMarks([icon, leaf]), { color: 'red' });
    assert.deepEqual(getSharedMarks(icon), {});
    assert.deepEqual(getSharedMarks([]), {});
});

const field = (id, label, ...lines) => ({
    id, label,
    value: lines.map(text => ({ type: 'paragraph', children: [{ text }] })),
});

function fixture() {
    return {
        containers: { allIds: [1], byId: { 1: { sectionIds: [1, 2, 3] } } },
        sections: { byId: {
            1: { type: 'employment', subsectionIds: [2, 1] },
            2: { type: 'header', subsectionIds: [3] },
            3: { type: 'custom', label: 'skills', subsectionIds: [4] },
        } },
        subsections: { byId: {
            1: { position: 0, fieldIds: [1, 2] },
            2: { position: 4, fieldIds: [3] },
            3: { position: 0, fieldIds: [4] },
            4: { position: 0, fieldIds: [5, 6] },
        } },
        fields: { byId: {
            1: field(1, 'Company', 'Old'),
            2: field(2, 'Custom Field', 'Keep'),
            3: field(3, 'Role'),
            4: field(4, 'Role'),
            5: field(5, 'Skill 1'),
            6: field(6, 'Custom Field'),
        } },
    };
}

test('pairs positions in order, never borrowing a later role or reusing a destination', () => {
    const resume = fixture();
    const before = structuredClone(resume);
    const sections = [{ type: 'employment', label: 'Employment', subsections: [
        { position: 7, fields: [field(4, 'Role', 'Second')] },
        { position: 1, fields: [
            field(1, 'Role', 'First'), field(2, 'Company', 'A'), field(3, 'Company', 'B'),
        ] },
        { position: 9, fields: [field(5, 'Role', 'Third')] },
    ] }];
    const { matchedFields, unmatchedProfileFields } = matchProfileFields(sections, resume);
    assert.deepEqual(matchedFields.map(m => [m.profileField.id, m.resumeField.id]), [[2, 1], [4, 3]]);
    assert.deepEqual(unmatchedProfileFields.map(f => [f.id, f.subsectionNumber]), [[1, 1], [3, 1], [5, 3]]);
    assert.deepEqual(resume, before);
});

test('no fuzzy, case-insensitive, custom, or section-label fallback matches', () => {
    const sections = [
        { type: 'employment', subsections: [{ fields: [
            field(1, 'company', 'A'), field(2, 'Company Name', 'B'), field(3, 'Custom Field', 'C'),
        ] }] },
        { type: 'skills', subsections: [{ fields: [field(4, 'Skill 1', 'D')] }] },
        { type: 'custom', subsections: [{ fields: [field(5, 'Custom Field', 'E')] }] },
    ];
    const { matchedFields, unmatchedProfileFields } = matchProfileFields(sections, fixture());
    assert.deepEqual(matchedFields, []);
    assert.deepEqual(unmatchedProfileFields.map(f => f.id), [1, 2, 3, 4, 5]);
});

test('skips blank fields without shifting subsections and preserves multiline manual text', () => {
    const sections = [{ type: 'employment', label: 'Jobs', subsections: [
        { position: 0, fields: [field(1, 'Company'), field(2, 'Role', ' ', '')] },
        { position: 1, fields: [field(3, 'Role', 'Developer'), field(4, 'Description', 'One', 'Two')] },
    ] }];
    const { matchedFields, unmatchedProfileFields } = matchProfileFields(sections, fixture());
    assert.deepEqual(matchedFields.map(m => m.resumeField.id), [3]);
    assert.equal(unmatchedProfileFields.length, 1);
    assert.equal(unmatchedProfileFields[0].sectionLabel, 'Jobs');
    assert.equal(getProfileFieldText(unmatchedProfileFields[0]), 'One\nTwo');
});
