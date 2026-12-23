import { Node } from 'slate';
import { isList } from '@/features/Slate/helpers/listTransforms.js';

export function getProfileFieldText(field) {
    return getContentBlocks(field.value).map(block => Node.string(block)).join('\n');
}

export function getSharedMarks(node) {
    // Wrap a field's blocks so Slate can traverse them as a single tree.
    const root = Array.isArray(node) ? { children: node } : node;
    const leaves = Node.texts(root, { pass: ([element]) => element.type === 'icon' });
    let firstLeaf;
    let shared;

    for (const [leaf] of leaves) {
        firstLeaf ??= leaf;
        if (!leaf.text.trim()) continue;

        // Start with the first nonblank leaf and drop marks that differ on later leaves.
        if (!shared) {
            shared = Node.extractProps(leaf);
            continue;
        }
        for (const mark of Object.keys(shared)) {
            if (leaf[mark] !== shared[mark]) delete shared[mark];
        }
    }

    // An empty destination can still carry formatting on its caret leaf.
    const marks = shared ?? (firstLeaf ? Node.extractProps(firstLeaf) : {});
    delete marks.link;
    return marks;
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

export function getSharedBlockProperties(blocks) {
    if (!blocks.length) return {};

    const shared = Node.extractProps(blocks[0]);
    delete shared.type;
    for (const key of Object.keys(shared)) {
        if (blocks.some(block => block[key] !== shared[key])) delete shared[key];
    }
    return shared;
}

function isAllCaps(blocks) {
    const root = Array.isArray(blocks) ? { children: blocks } : blocks;
    const text = Node.string(root);
    return /\p{L}/u.test(text) && text === text.toUpperCase();
}

function withoutLink(node) {
    const copy = { ...node };
    delete copy.link;
    if (copy.children) copy.children = copy.children.map(withoutLink);
    return copy;
}

function preserveBoundaryIcons(children, leaves) {
    if (!children.some(child => child.type === 'icon')) return leaves;

    const hasText = child => child.text?.trim();
    const first = children.findIndex(hasText);
    const last = children.findLastIndex(hasText);
    // With no old text, insert after the icons and keep Slate's outer caret leaves.
    if (first === -1) return [...children.map(withoutLink), ...leaves];

    const before = children.slice(0, first);
    const after = children.slice(last + 1);
    const leading = before.some(child => child.type === 'icon');
    const trailing = after.some(child => child.type === 'icon');
    if (leading) leaves[0].text = children[first].text.match(/^\s*/)[0] + leaves[0].text;
    if (trailing) leaves.at(-1).text += children[last].text.match(/\s*$/)[0];

    return [
        ...(leading ? before.map(withoutLink) : []),
        ...leaves,
        ...(trailing ? after.map(withoutLink) : []),
    ];
}

function applyMarks(block, marks, allCaps) {
    return block.children.map(leaf => {
        const result = { ...marks, ...leaf };
        for (const key of ['bold', 'italic', 'underline', 'strikeThrough']) {
            if (marks[key]) result[key] = true;
        }
        if (allCaps) result.text = leaf.text.toUpperCase();
        return result;
    });
}

const containsBlocks = block => block.children.some(child => child.children && child.type !== 'icon');

function getContentBlocks(blocks) {
    return blocks.flatMap(block => containsBlocks(block) ? getContentBlocks(block.children) : [block]);
}

export function replaceResumeFieldValue(resumeBlocks, profileField) {
    const source = getContentBlocks(profileField.value);
    if (!source.some(block => Node.string(block).trim())) return resumeBlocks;

    // Consume each incoming paragraph once, even when the destination mixes lists and paragraphs.
    let index = 0;
    function replaceBlocks(blocks, inList, allowExtra) {
        const result = [];
        for (const block of blocks) {
            const list = isList(block);
            if (list || containsBlocks(block)) {
                const expandList = list && allowExtra && block === blocks.at(-1);
                const children = replaceBlocks(block.children, inList || list, expandList);
                if (children.length) result.push({ ...block, children });
                continue;
            }

            if (inList) {
                while (index < source.length && !Node.string(source[index]).trim()) index++;
            }
            if (index === source.length) break;

            const leaves = applyMarks(source[index++], getSharedMarks(block), isAllCaps(block));
            result.push({ ...block, children: preserveBoundaryIcons(block.children, leaves) });
        }

        if (allowExtra && index < source.length) {
            const siblings = blocks.filter(block => !isList(block));
            const properties = getSharedBlockProperties(siblings);
            const marks = getSharedMarks(siblings);
            const allCaps = isAllCaps(siblings);
            const type = inList ? 'list-item' : 'paragraph';
            for (; index < source.length; index++) {
                const block = source[index];
                if (inList && !Node.string(block).trim()) continue;
                result.push({ type, ...properties, children: applyMarks(block, marks, allCaps) });
            }
        }
        return result;
    }

    return replaceBlocks(resumeBlocks, false, true);
}
