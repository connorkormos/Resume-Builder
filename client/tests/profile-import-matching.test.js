import assert from 'node:assert/strict';
import test from 'node:test';
import { findProbableMatches, matchProfileFields } from '../src/pages/ResumeEditorPage/features/EditorToolbar/helpers/importProfileHelpers.js';

test('fallback matching uses each field once and preserves exact matches', () => {
    const profileSubsection = {
        fields: [1, 2, 3, 4].map(id => ({ id, label: `Skill ${id}`, value: `Value ${id}` })),
    };
    const resumeSubsection = { fieldIds: [5, 2, 6] };
    const resumeFields = Object.fromEntries(resumeSubsection.fieldIds.map(id => [id, { id, label: `Skill ${id}` }]));
    const { matchedFields, potentialMatches } = matchProfileFields([{ profileSubsection, resumeSubsection }], resumeFields);
    const ids = matches => matches.map(({ profileField, resumeField }) => [profileField.id, resumeField.id]);

    assert.deepEqual(ids(matchedFields), [[2, 2]]);
    assert.deepEqual(ids(findProbableMatches(potentialMatches)), [[1, 5], [3, 6]]);
});
