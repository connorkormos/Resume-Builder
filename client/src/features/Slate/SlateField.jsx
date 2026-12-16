import React, { useCallback } from "react";
import { Slate, Editable } from "slate-react";
import { useSelector } from "react-redux";
import { updateField } from "../../store/resumeSlice.js";
import { useResumeSlateEditor } from "./hooks/useResumeSlateEditor.js";

import Leaf from "./renderLeaf.jsx";
import RenderElement from "./RenderElement.jsx";

import { getNodeString } from "@/features/Slate/helpers/getNodeString.js";
import {
  getCascadedFontSize,
  getCascadedLineHeight,
} from "@/features/Slate/helpers/leafHelpers.js";

import styles from "./Slate.module.css";

const getMinWidth = ({
  text,
  fontSize = '16px',
  fontWeight = '400',
  fontFamily = 'Arial',
}) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  context.font = `${fontWeight} ${fontSize} ${fontFamily}`;

  return context.measureText(text).width;
}

const SlateField = ({ field }) => {

  const fieldPlainText = getNodeString(field);
  const fieldMinWidth = !fieldPlainText ? getMinWidth(field.label) : "auto";

  const reduxResume = useSelector((state) => state.resume.present);
  const resumeStyling = reduxResume.styling;
  const subsection = useSelector(
    (state) => state.resume.present.subsections.byId[field.subsectionId],
  );
  const section = useSelector(
    (state) => state.resume.present.sections.byId[subsection?.sectionId],
  );
  const container = useSelector(
    (state) => state.resume.present.containers.byId[section?.containerId],
  );
  const fieldStyling = field?.styling;
  const containerStyling = container?.styling;
  const sectionStyling = section?.styling;
  const subsectionStyling = subsection?.styling;
  const inheritedFontSize = getCascadedFontSize({
    resumeStyling,
    containerStyling,
    sectionStyling,
    subsectionStyling,
    fieldStyling,
  });
  const inheritedLineHeight = getCascadedLineHeight({
    resumeStyling,
    containerStyling,
    sectionStyling,
    subsectionStyling,
    fieldStyling,
  });

  const { editor, onChange, activate, editableProps, initialValue } = useResumeSlateEditor({
    editorId: field.id,
    value: field.value,
    createValueAction: (newValue) => updateField({ id: field.id, value: newValue }),
  });

  const renderLeaf = useCallback(
    (props) => {
      return (
        <Leaf
          {...props}
          resumeStyling={resumeStyling}
          containerStyling={containerStyling}
          sectionStyling={sectionStyling}
          subsectionStyling={subsectionStyling}
          fieldStyling={fieldStyling}
        />
      );
    },
    [
      resumeStyling,
      containerStyling,
      sectionStyling,
      subsectionStyling,
      fieldStyling,
    ],
  );

  const isLastFieldInSubsection = field.id === subsection?.fieldIds?.at(-1);
  const listItemGap = isLastFieldInSubsection
    ? '0rem'
    : reduxResume.layout.gap.field || '0rem';

  const renderElement = useCallback(
    (props) => {
      return (
        <RenderElement
          inheritedFontSize={inheritedFontSize}
          inheritedLineHeight={inheritedLineHeight}
          // field={field}
          listItemGap={listItemGap}
          element={props.element}
          type={props.element.type}
          attributes={props.attributes}
          children={props.children}
        />
      );
    },
    [inheritedFontSize, inheritedLineHeight, listItemGap],
  );

  if (!field.value) return null;

  return (
    <div
      className={styles.slateFieldWrapper}
    // style={{
    //   padding: "0 1rem",
    //   margin: "0 -1rem",
    //   cursor: "pointer",
    //   //   display: 'inline-block',
    // }}
    >
      <Slate
        editor={editor}
        // initialValue={field.value ?? null}
        initialValue={initialValue}
        onChange={onChange}
        onMouseDown={editableProps.onMouseDown}
        onClick={activate}
      >
        <Editable
          {...editableProps}
          onClick={activate}
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder={field.label}
          style={{
            position: "relative",
            minWidth: fieldMinWidth,
            fontSize: `${inheritedFontSize}px`,
            lineHeight: inheritedLineHeight,
            marginLeft: field.layout?.marginLeft || "0rem",

            cursor: "text",
          }}
        />
        {/* </div> */}
      </Slate>
    </div>
  );
};

export default SlateField;
