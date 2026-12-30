import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useSavedSelection } from "@/features/Slate/hooks/useSavedSelection";
import { ReactEditor } from "slate-react";
import React, { useEffect, useState, useCallback } from "react";

import { useDispatch, useSelector } from "react-redux";

import { updateResume, updateSection } from "@/store/resumeSlice.js";
import { getActiveMark, setLineHeightOffset } from "@/features/Slate/helpers/marks.js";
import {
  getCascadedLineHeight,
} from "@/features/Slate/helpers/leafHelpers.js";

import { roundParseFloat } from "@/utils/formatters.js";

import { MdFormatLineSpacing } from "react-icons/md";

import styles from "./TextFormatting.module.css";

/* eslint-disable react-hooks/set-state-in-effect */

const LINE_HEIGHT_STEP = 0.1;



const LineHeight = ({
  editor,
  activeEditorChildren,
  context,
  activeSectionId,
  activeSectionIds,
  resumeStyling,
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { saveSelection, restoreSelection, clearSelection } = useSavedSelection(editor);
  const dispatch = useDispatch();
  const reduxSections = useSelector((state) => state.resume.present.sections);
  const reduxContainers = useSelector((state) => state.resume.present.containers);

  const getResumeLineHeight = useCallback(
    () => roundParseFloat(resumeStyling?.lineHeight, 1.2),
    [resumeStyling],
  );

  const effectiveSectionId = activeSectionId;
  const { editorId: activeEditorId } = context;
  const hasEditorAncestry = Boolean(context.section && (!context.field || context.subsection));

  const getSection = useCallback(
    () => reduxSections.byId[effectiveSectionId],
    [reduxSections, effectiveSectionId],
  );

  const getContainer = useCallback(() => {
    const sectionData = getSection();
    if (!sectionData) return null;
    return reduxContainers?.byId?.[sectionData.containerId];
  }, [reduxContainers, getSection]);

  const [lineHeightInputValue, setLineHeightInputValue] = useState(
    getResumeLineHeight(),
  );

  useEffect(() => {
    if (editor && activeEditorChildren && activeEditorId && hasEditorAncestry) {
      setLineHeightInputValue(getCascadedLineHeight({
        ...context.styling,
        leafStyling: { lineHeightOffset: getActiveMark(editor, "lineHeightOffset") ?? 0 },
      }));
      return;
    }

    if (effectiveSectionId && !editor) {
      const sectionData = getSection();
      const containerData = getContainer();
      const totalLineHeight = getCascadedLineHeight({
        resumeStyling,
        containerStyling: containerData?.styling,
        sectionStyling: sectionData?.styling,
      });
      setLineHeightInputValue(totalLineHeight);
      return;
    }

    setLineHeightInputValue(getResumeLineHeight());
  }, [
    editor,
    activeEditorChildren,
    effectiveSectionId,
    getSection,
    getContainer,
    getResumeLineHeight,
    resumeStyling,
    reduxSections,
    reduxContainers,
    context,
    activeEditorId,
    hasEditorAncestry,
  ]);

  const getTargetLineHeight = (newLineHeight) => {
    const currentValue = roundParseFloat(
      lineHeightInputValue,
      getResumeLineHeight(),
    );

    if (newLineHeight === "increment") {
      return roundParseFloat(currentValue + LINE_HEIGHT_STEP);
    }

    if (newLineHeight === "decrement") {
      return roundParseFloat(currentValue - LINE_HEIGHT_STEP);
    }

    return roundParseFloat(newLineHeight, currentValue);
  };

  const setNewLineHeight = (newLineHeight = lineHeightInputValue) => {
    const targetLineHeight = getTargetLineHeight(newLineHeight);
    if (targetLineHeight <= 0) return;

    const sectionIdToUse = effectiveSectionId;

    // Fields and headings share the same operation; context supplies their ancestors.
    if (editor && activeEditorId && hasEditorAncestry) {
      const inheritedLineHeight = getCascadedLineHeight(context.styling);
      if (newLineHeight === "increment" || newLineHeight === "decrement") {
        const currentLeafOffset = roundParseFloat(getActiveMark(editor, "lineHeightOffset"), 0);
        const offsetChange = newLineHeight === "increment" ? LINE_HEIGHT_STEP : -LINE_HEIGHT_STEP;
        setLineHeightOffset(editor, roundParseFloat(currentLeafOffset + offsetChange));
      } else {
        if (!restoreSelection()) return;
        setLineHeightOffset(editor, roundParseFloat(targetLineHeight - inheritedLineHeight));
        ReactEditor.focus(editor);
      }
      setLineHeightInputValue(targetLineHeight);
      return;
    }

    // Case:  Sections are Selected (no editor)
    if (activeSectionIds.length > 0) {
      activeSectionIds.forEach((sectionId) => {
        const sectionData = reduxSections.byId[sectionId];
        if (!sectionData) return;

        const containerData = reduxContainers.byId[sectionData.containerId];
        const currentSectionLineHeightOffset = roundParseFloat(
          sectionData?.styling?.lineHeightOffset,
          0,
        );
        let newSectionLineHeightOffset = currentSectionLineHeightOffset;

        if (newLineHeight === "increment") {
          newSectionLineHeightOffset = roundParseFloat(
            currentSectionLineHeightOffset + LINE_HEIGHT_STEP,
          );
        } else if (newLineHeight === "decrement") {
          newSectionLineHeightOffset = roundParseFloat(
            currentSectionLineHeightOffset - LINE_HEIGHT_STEP,
          );
        } else {
          const inheritedLineHeight = getCascadedLineHeight({
            resumeStyling,
            containerStyling: containerData?.styling,
          });
          newSectionLineHeightOffset = roundParseFloat(
            targetLineHeight - inheritedLineHeight,
          );
        }

        dispatch(
          updateSection({
            id: sectionId,
            styling: {
              lineHeightOffset: newSectionLineHeightOffset
            },
          }),
        );
      });

      setLineHeightInputValue(targetLineHeight);
      return;
    }

    // Case:  Resume level (no editor, no section)
    if (!editor && !sectionIdToUse) {
      dispatch(
        updateResume({
          styling: {
            lineHeight: targetLineHeight,
          },
        }),
      );
      setLineHeightInputValue(targetLineHeight);
    }
  };

  const saveInputSelection = () => {
    if (editor?.selection) saveSelection();
  };
  const selectionHandlers = {
    onPointerDown: saveInputSelection,
    onFocus: saveInputSelection,
    onBlur: clearSelection,
  };

  return (
    <div className={`${styles.toolbarFlexWrapper} ${styles.incrementDecrementToolbarWrapper}`} data-toolbar-label="Line Height">
      <button
        className="buttonMain"
        onClick={() => setNewLineHeight("decrement")}
        data-toolbar-label="Decrease Line Height"
      >
        -
      </button>
      {isMobile ? (
        <input
          {...selectionHandlers}
          className="inputMain"
          type="number"
          step="0.01"
          style={{
            border: "none",
          }}
          value={lineHeightInputValue}
          onChange={(e) => setLineHeightInputValue(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && setNewLineHeight(lineHeightInputValue)
          }
        />
      ) : (
        <button className="buttonMain">
          <MdFormatLineSpacing
            style={{
              scale: "1.1",
              marginRight: "0.25rem",
              pointerEvents: "none",
            }}
          />
          <input
            {...selectionHandlers}
            className="inputMain"
            type="number"
            step="0.01"
            style={{
              width: "3.5rem",
              borderLeft: "none",
              borderRight: "none",
              marginLeft: "-1.75rem",
              marginRight: "-0.5rem",
              paddingRight: "0.5rem",
              textAlign: "right",
            }}
            value={lineHeightInputValue}
            onChange={(e) => setLineHeightInputValue(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && setNewLineHeight(lineHeightInputValue)
            }
          />
        </button>
      )}
      <button
        className="buttonMain"
        onClick={() => setNewLineHeight("increment")}
        data-toolbar-label="Increase Line Height"
      >
        +
      </button>
    </div>
  );
};

export default LineHeight;
