import { useLayoutEffect, useRef } from 'react';
import { Transforms } from 'slate';

export function useSavedSelection(editor) {
  const savedSelectionRef = useRef(null);

  const clearSelection = () => {
    savedSelectionRef.current = null;
  };

  useLayoutEffect(() => {
    return () => { savedSelectionRef.current = null; };
  }, [editor]);

  const saveSelection = () => {
    savedSelectionRef.current = editor?.selection
      ? { editor, children: editor.children, range: editor.selection }
      : null;
  };

  const getSavedSelection = () => {
    const savedSelection = savedSelectionRef.current;
    // Slate keeps the same children array for selection-only changes.
    if (!savedSelection || savedSelection.editor !== editor || savedSelection.children !== editor.children) {
      return null;
    }
    return savedSelection.range;
  };

  // Restore before applying formatting. The caller can return focus after the action.
  const restoreSelection = (range = savedSelectionRef.current?.range) => {
    if (!getSavedSelection()) {
      clearSelection();
      return false;
    }
    if (!range) return false;
    Transforms.select(editor, range);
    clearSelection();
    return true;
  };

  return { saveSelection, getSavedSelection, restoreSelection, clearSelection };
}
