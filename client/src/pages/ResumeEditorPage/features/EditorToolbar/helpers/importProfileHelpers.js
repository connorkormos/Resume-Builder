import { Node } from 'slate';

export function getProfileFieldText(field) {
    return field.value.map(block => Node.string(block)).join('\n');
}

const byPosition = (a, b) => a.position - b.position;

export function matchProfileFields(profileSections, resume) {
    const matchedFields = [];
    const unmatchedProfileFields = [];
    const usedResumeFields = new Set();
    const sectionsByType = new Map();

    // Only the first section of a type can participate. Never spill into a later section.
    for (const containerId of resume.containers.allIds) {
        for (const sectionId of resume.containers.byId[containerId].sectionIds) {
            const section = resume.sections.byId[sectionId];
            if (section?.type && section.type !== 'custom' && !sectionsByType.has(section.type)) {
                sectionsByType.set(section.type, section);
            }
        }
    }

    for (const section of profileSections) {
        const destination = sectionsByType.get(section.type);
        sectionsByType.delete(section.type);
        const resumeSubsections = destination
            ? destination.subsectionIds.map(id => resume.subsections.byId[id]).sort(byPosition)
            : [];

        // Pair by order, including empty subsections and gaps left by deletions.
        const subsections = [...section.subsections].sort(byPosition);
        for (const [index, subsection] of subsections.entries()) {
            const fieldIds = resumeSubsections[index]?.fieldIds ?? [];
            for (const profileField of subsection.fields) {
                if (!getProfileFieldText(profileField).trim()) continue;

                const label = profileField.label;
                const id = label && label !== 'Custom Field'
                    ? fieldIds.find(id => !usedResumeFields.has(id) && resume.fields.byId[id]?.label === label)
                    : undefined;
                if (id !== undefined) {
                    usedResumeFields.add(id);
                    matchedFields.push({ profileField, resumeField: resume.fields.byId[id] });
                } else {
                    unmatchedProfileFields.push({
                        ...profileField,
                        sectionLabel: section.label,
                        subsectionNumber: index + 1,
                    });
                }
            }
        }
    }

    return { matchedFields, unmatchedProfileFields };
}
