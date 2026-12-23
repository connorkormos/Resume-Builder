import React, { useState, useEffect } from "react";

import { useDispatch } from 'react-redux';
import { getCascadedColor } from '@/features/Slate/helpers/leafHelpers.js';

import { getActiveMark, setFontColor } from "../../../../features/Slate/helpers/marks.js";
import { updateResume, updateSection } from "@/store/resumeSlice.js";

import ColorDropdown from "./shared/ColorDropdown.jsx";

const FontColor = ({ editor, activeEditorChildren, context, activeSectionIds }) => {

   const dispatch = useDispatch();

   const [currentFontColor, setCurrentFontColor] = useState('rgba(0, 0, 0, 1)');

   // Synchronize the swatch with the current Slate selection.
   /* eslint-disable react-hooks/set-state-in-effect */
   useEffect(() => {
      if (!editor || !activeEditorChildren) return;
      setCurrentFontColor(getCascadedColor({
         ...context.styling,
         leafStyling: { color: getActiveMark(editor, 'color') },
      }) || 'rgba(0, 0, 0, 0)');
   }, [editor, activeEditorChildren, context]);
   /* eslint-enable react-hooks/set-state-in-effect */

   const setNewFontColor = (newFontColor = currentFontColor) => {
      if (editor) {
         setFontColor(editor, newFontColor);
      } else if (activeSectionIds.length > 0) {
         for (let sectionId of activeSectionIds) {
            dispatch(updateSection({
               id: sectionId,
               styling: {
                  color: newFontColor
               }
            }));
         }
      } else {
         dispatch(updateResume({
            styling: {
               color: newFontColor
            }
         }))
      }
      setCurrentFontColor(newFontColor);
   }

   return (
      <ColorDropdown
         text="A"
         editor={editor}
         activeEditorChildren={activeEditorChildren}
         currentEditorColor={currentFontColor}
         handleSetColor={setNewFontColor}
         toolbarLabel="Font Color"
      />
   )
}

export default FontColor;
