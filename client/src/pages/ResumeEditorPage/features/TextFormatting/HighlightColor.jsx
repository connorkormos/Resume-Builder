import React from 'react';

import { getActiveMark, setHighlightColor } from "../../../../features/Slate/helpers/marks.js";

import ColorDropdown from './shared/ColorDropdown.jsx';
import { PiHighlighterDuotone, PiHighlighterFill } from 'react-icons/pi';
import { FaHighlighter } from 'react-icons/fa';

const HighlightColor = ({ editor, activeEditorChildren }) => {

  const [currentEditorHighlightColor, setCurrentEditorHighlightColor] = React.useState("rgba(255, 255, 255, 0.1)");

  React.useEffect(() => {
    if (!editor || !activeEditorChildren) return;

    const currentHighlightColor = getActiveMark(editor, 'highlightColor');
    currentHighlightColor && setCurrentEditorHighlightColor(currentHighlightColor);
  }, [editor, activeEditorChildren])

  const setNewHighlightColor = (newHighlightColor = currentEditorHighlightColor) => {
    if (!editor) {
      window.alert("Please select text to highlight.");
      return;
    }
    setHighlightColor(editor, newHighlightColor);
    setCurrentEditorHighlightColor(newHighlightColor);
  }

  return (
    <ColorDropdown
      text={<FaHighlighter />}
      styling={{height: '5rem'}}
      // text="HC"
      editor={editor}
      activeEditorChildren={activeEditorChildren}
      currentEditorColor={currentEditorHighlightColor}
      handleSetColor={setNewHighlightColor}
      toolbarLabel="Highlight Color"
    />
  )
}

export default HighlightColor;
