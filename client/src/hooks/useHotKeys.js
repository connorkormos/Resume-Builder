import { useEffect } from "react";
import { useStore } from "react-redux";
import { ActionCreators as UndoActionCreators } from "redux-undo";
import { Editor, Range } from "slate";

import { saveResumeToApi } from "@/services/resumeServices.js";
import { toggleAllSectionIds } from "@/store/resumeSlice.js";
import { toggleMark } from "@/features/Slate/helpers/marks.js";
import { addListItem, indentList, outdentList, toggleList } from "@/features/Slate/helpers/listBehavior.js";
import { isListItem } from "@/features/Slate/helpers/listTransforms.js";

const hotKeysDict = {
  ctrl: {
    b: "bold",
    i: "italic",
    u: "underline",
    s: "save",
    z: "undo",
    y: "redo",
    shift: {
      z: "redo",
      a: "selectAllSections",
      7: "orderedList",
      "&": "orderedList",
      8: "unorderedList",
      "*": "unorderedList",
    },
  },
};

const getHotKeyAction = (event) => {
  let hotKeyGroup = hotKeysDict;
  if (event.ctrlKey || event.metaKey) hotKeyGroup = hotKeyGroup.ctrl;
  if (event.altKey) hotKeyGroup = hotKeyGroup?.alt;
  if (event.shiftKey) hotKeyGroup = hotKeyGroup?.shift;

  const actionName = hotKeyGroup?.[event.key.toLowerCase()];
  return typeof actionName === "string" ? actionName : undefined;
};

const runHotKeyAction = (event, actionHandler) => {
  if (!actionHandler) return;
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) actionHandler();
};

const handleGlobalHotKey = (event, globalHotKeyActions) => {
  if (event.isComposing) return;
  const actionName = getHotKeyAction(event);
  if (!actionName || !globalHotKeyActions[actionName]) return;

  if (actionName === "undo" || actionName === "redo") {
    // Slate prevents native undo even in résumé fields whose history lives in Redux.
    const isSlateEditor = Boolean(event.target?.closest?.('[data-slate-editor="true"]'));
    const isEditableElement = event.target?.isContentEditable ||
      event.target?.matches?.("input, textarea, select");

    if (!isSlateEditor && (event.defaultPrevented || isEditableElement)) return;
  } else if (event.defaultPrevented) return;

  runHotKeyAction(event, globalHotKeyActions[actionName]);
};

const handleBlockHotKey = (editor, event) => {
  const { key } = event;
  const [listItemEntry] = Editor.nodes(editor, { match: isListItem, mode: "lowest" });
  if (!listItemEntry) {
    if (key !== "Tab" || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    editor.insertText("\t");
    return;
  }

  const [item, path] = listItemEntry;
  const collapsed = Range.isCollapsed(editor.selection);
  if (key === "Backspace" && (!collapsed || !Editor.isStart(editor, editor.selection.anchor, path))) return;

  event.preventDefault();
  event.stopPropagation();
  if (key === "Enter") {
    // An item can retain its paragraph wrapper after its nested list is removed.
    const [first] = item.children;
    const content = item.children.length === 1 && first.type === "paragraph" ? first : item;
    if (!collapsed || !Editor.isEmpty(editor, content)) return addListItem(editor, listItemEntry);
  }

  if (key === "Tab" && !event.shiftKey) return indentList(editor, listItemEntry);
  outdentList(editor, listItemEntry);
};

const handleSlateHotKey = (editor, event, editorType) => {
  if (!editor?.selection || event.defaultPrevented || event.nativeEvent?.isComposing) return;

  if (!event.ctrlKey && !event.metaKey && !event.altKey && ["Enter", "Tab", "Backspace"].includes(event.key)) {
    return handleBlockHotKey(editor, event);
  }

  const actionName = getHotKeyAction(event);
  if (!actionName) return;
  if (["bold", "italic", "underline"].includes(actionName)) {
    return runHotKeyAction(event, () => toggleMark(editor, actionName));
  }
  if (actionName === "unorderedList") {
    return runHotKeyAction(event, () => toggleList(editor, "unordered-list"));
  }
  if (editorType === "resume" && actionName === "orderedList") {
    return runHotKeyAction(event, () => toggleList(editor, "ordered-list"));
  }
  if (editorType === "profile" && (actionName === "undo" || actionName === "redo")) {
    return runHotKeyAction(event, () => editor[actionName]());
  }
};

export const useHotKeys = (editorType = "shared", options = {}) => {
  const { editor, formRef } = options;
  const store = useStore();

  // Only pages register window listeners. Unhandled Slate shortcuts bubble up to them.
  useEffect(() => {
    if (editor) return;

    let globalHotKeyActions;
    if (editorType === "resume") {
      globalHotKeyActions = {
        save: () => saveResumeToApi(store.getState().resume.present),
        selectAllSections: () => store.dispatch(toggleAllSectionIds()),
        undo: () => store.dispatch(UndoActionCreators.undo()),
        redo: () => store.dispatch(UndoActionCreators.redo()),
      };
    } else if (editorType === "profile" && formRef) {
      globalHotKeyActions = { save: () => formRef.current?.requestSubmit() };
    } else {
      return;
    }

    const onKeyDown = (event) => handleGlobalHotKey(event, globalHotKeyActions);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editor, editorType, formRef, store]);

  if (editor) return (event) => handleSlateHotKey(editor, event, editorType);
};
