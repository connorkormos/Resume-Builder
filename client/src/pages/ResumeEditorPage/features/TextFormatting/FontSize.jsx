import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useSavedSelection } from "@/features/Slate/hooks/useSavedSelection";
import { ReactEditor } from "slate-react";
import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { roundParseFloat } from "@/utils/formatters.js";

import { updateResume, updateSection } from '@/store/resumeSlice.js';
import { getActiveMark, setFontSizeOffset } from "@/features/Slate/helpers/marks.js";

import { getCascadedFontSize } from "@/features/Slate/helpers/leafHelpers.js";

import styles from './TextFormatting.module.css';

/* eslint-disable react-hooks/set-state-in-effect */

const FontSize = ({
   editor,
   activeEditorChildren,
   containers,
   context,
   activeSectionId,
   activeSectionIds,
   resumeStyling
}) => {
   const isMobile = useMediaQuery("(max-width: 768px)");
   const { saveSelection, restoreSelection, clearSelection } = useSavedSelection(editor);
   const saveInputSelection = () => {
      if (editor?.selection) saveSelection();
   };

   const dispatch = useDispatch();
   const reduxSections = useSelector(state => state.resume.present.sections);

   const getNumericFontSize = (value, fallback = 12) => {
      const parsed = Number(String(value).replace(/[^0-9.]/g, ''));
      return Number.isNaN(parsed) ? fallback : parsed;
   }

   const getResumeFontSize = useCallback(
      () => getNumericFontSize(resumeStyling.fontSize),
      [resumeStyling]
   );

   const effectiveSectionId = activeSectionId;
   const { editorId: activeEditorId } = context;
   const hasEditorAncestry = Boolean(context.section && (!context.field || context.subsection));

   const getSectionTotalFontSize = useCallback((sectionData) => {
      if (!sectionData) return getResumeFontSize();

      const containerData = containers.byId[sectionData.containerId];
      return getCascadedFontSize({
         resumeStyling: { fontSize: getResumeFontSize() },
         containerStyling: containerData?.styling,
         sectionStyling: sectionData.styling,
      });
   }, [containers, getResumeFontSize]);

   const [fontSizeInputValue, setFontSizeInputValue] = useState(getResumeFontSize());

   useEffect(() => {
      if (editor && activeEditorChildren && activeEditorId && hasEditorAncestry) {
         setFontSizeInputValue(getCascadedFontSize({
            ...context.styling,
            // Keep the toolbar's existing base-size parsing and fallback.
            resumeStyling: { fontSize: getResumeFontSize() },
            leafStyling: { fontSizeOffset: getActiveMark(editor, 'fontSizeOffset') ?? 0 },
         }));
         return;
      }

      // Case 2: Multiple sections selected
      if (activeSectionIds.length > 0 && !editor) {
         const firstActiveSection = reduxSections.byId[activeSectionIds[0]];
         setFontSizeInputValue(getSectionTotalFontSize(firstActiveSection));
         return;
      }

      // Case 4: Default - resume only
      setFontSizeInputValue(getResumeFontSize());
   }, [editor, activeEditorChildren, activeEditorId, hasEditorAncestry, context, activeSectionIds, getSectionTotalFontSize, getResumeFontSize, reduxSections]);

   const setNewFontSize = (newFontSize) => {
      const parsedFontSize = (value) => {
         const parsed = Number(String(value).replace(/[^0-9.]/g, ''));
         return Number.isNaN(parsed) ? null : parsed;
      };

      const currentValue = parsedFontSize(fontSizeInputValue) ?? getResumeFontSize();
      let targetFontSize = currentValue;

      if (newFontSize === 'increment') {
         targetFontSize = currentValue + 1;
      } else if (newFontSize === 'decrement') {
         targetFontSize = currentValue - 1;
      } else {
         const parsedTarget = parsedFontSize(newFontSize);
         if (parsedTarget !== null) {
            targetFontSize = parsedTarget;
         }
      }

      if (targetFontSize <= 0) return;
      targetFontSize = roundParseFloat(targetFontSize);

      const sectionIdToUse = effectiveSectionId;

      // Fields and headings use the same leaf operation with different ancestry.
      if (editor && activeEditorId && hasEditorAncestry) {
         if (newFontSize === 'increment' || newFontSize === 'decrement') {
            const currentLeafOffset = getActiveMark(editor, 'fontSizeOffset') ?? 0;
            setFontSizeOffset(editor, currentLeafOffset + (newFontSize === 'increment' ? 1 : -1));
         } else {
            const { containerStyling, sectionStyling, subsectionStyling, fieldStyling } = context.styling;
            // Preserve the existing subtraction order and mark conversion.
            const leafOffset = targetFontSize - getResumeFontSize()
               - (containerStyling?.fontSizeOffset ?? 0)
               - (sectionStyling?.fontSizeOffset ?? 0)
               - (subsectionStyling?.fontSizeOffset ?? 0)
               - (fieldStyling?.fontSizeOffset ?? 0);
            if (!restoreSelection()) return;
            setFontSizeOffset(editor, leafOffset);
            ReactEditor.focus(editor);
         }
         setFontSizeInputValue(targetFontSize);
         return;
      }

      // Case 0: Sections selected (no editor)
      if (activeSectionIds.length > 0) {
         activeSectionIds.forEach((sectionId) => {
            const sectionData = reduxSections.byId[sectionId];
            if (!sectionData) return;

            const containerData = containers.byId[sectionData.containerId];
            const baseFontSize = getResumeFontSize();
            const containerFontSizeOffset = containerData?.styling?.fontSizeOffset ?? 0;
            const currentSectionFontSizeOffset = sectionData?.styling?.fontSizeOffset ?? 0;
            let newSectionFontSizeOffset = currentSectionFontSizeOffset;

            if (newFontSize === 'increment') {
               newSectionFontSizeOffset += 1;
            } else if (newFontSize === 'decrement') {
               newSectionFontSizeOffset -= 1;
            } else {
               newSectionFontSizeOffset = targetFontSize - baseFontSize - containerFontSizeOffset;
            }

            newSectionFontSizeOffset = roundParseFloat(newSectionFontSizeOffset);

            dispatch(updateSection({
               id: sectionId,
               styling: {
                  fontSizeOffset: newSectionFontSizeOffset
               }
            }));
         });

         setFontSizeInputValue(targetFontSize);
         return;
      }

      // Case 3: Resume level (no editor, no section)
      if (!editor && !sectionIdToUse) {
         dispatch(updateResume({
            styling: {
               fontSize: `${targetFontSize}px`
            }
         }));
         setFontSizeInputValue(targetFontSize);
      }
   }

   return (
      <div className={`${styles.toolbarFlexWrapper} ${styles.incrementDecrementToolbarWrapper}`} data-toolbar-label="Font Size">
         <button data-toolbar-label="Decrease Font Size" className='buttonMain' onClick={() => setNewFontSize('decrement')}>-</button>
         <input
            className='inputMain'
            type='number'
            step='any'
            inputMode='decimal'
            value={fontSizeInputValue}
            onPointerDown={saveInputSelection}
            onFocus={saveInputSelection}
            onBlur={clearSelection}
            onChange={(e) => setFontSizeInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setNewFontSize(fontSizeInputValue)}
            style={!isMobile ? { width: '4rem' } : undefined}
         />
         <button data-toolbar-label="Increase Font Size" className='buttonMain' onClick={() => setNewFontSize('increment')}>+</button>
      </div>
   )
}

export default FontSize;
