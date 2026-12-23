import { Editor, Node, Path, Range, Text } from 'slate';

function* selectedLinkedLeaves(editor, selection) {
  if (!selection || Range.isCollapsed(selection)) return;

  for (const [leaf, path] of Editor.nodes(editor, { at: selection, match: Text.isText })) {
    if (!leaf.link) continue;
    // Slate can include a neighboring leaf when the selection ends at its first character.
    const overlap = Range.intersection(selection, Editor.range(editor, path));
    if (overlap && Range.isExpanded(overlap)) yield [leaf, path];
  }
}

export function getSelectedLinks(editor, selection = editor.selection) {
  const links = new Set();
  for (const [leaf] of selectedLinkedLeaves(editor, selection)) links.add(leaf.link);
  return [...links];
}

export function expandLinkSelection(editor, selection = editor.selection) {
  if (!selection || Range.isCollapsed(selection)) return selection;

  let [start, end] = Range.edges(selection);
  for (const [leaf, path] of selectedLinkedLeaves(editor, selection)) {
    // Formatting can split one link across adjacent text leaves in the same block.
    const siblings = Node.parent(editor, path).children;
    const index = path.at(-1);
    const sameLink = node => Text.isText(node) && node.link === leaf.link;
    if (Path.equals(start.path, path)) {
      let first = index;
      while (sameLink(siblings[first - 1])) first--;
      start = { path: [...path.slice(0, -1), first], offset: 0 };
    }
    if (Path.equals(end.path, path)) {
      let last = index;
      while (sameLink(siblings[last + 1])) last++;
      end = { path: [...path.slice(0, -1), last], offset: siblings[last].text.length };
    }
  }

  return Range.isBackward(selection) ? { anchor: end, focus: start } : { anchor: start, focus: end };
}
