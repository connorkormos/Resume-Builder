import React, { useCallback } from "react";
import { Slate, Editable } from "slate-react";
import { useSelector } from "react-redux";
import { updateSection } from "@/store/resumeSlice.js";
import { useResumeSlateEditor } from "./hooks/useResumeSlateEditor.js";

import Leaf from "@/features/Slate/renderLeaf.jsx";
import {
  getCascadedFontSize,
  getCascadedLineHeight,
} from "@/features/Slate/helpers/leafHelpers.js";
import RenderElement from "./RenderElement.jsx";

const SlateHeading = ({ section }) => {
  const reduxResume = useSelector((state) => state.resume.present);
  const resumeStyling = reduxResume?.styling;
  const resumeLayout = reduxResume?.layout;

  const container = useSelector(
    (state) => state.resume.present.containers.byId[section.containerId],
  );
  const sectionStyling = section?.styling;
  const containerStyling = container?.styling;
  const inheritedFontSize = getCascadedFontSize({
    resumeStyling,
    containerStyling,
    sectionStyling,
  });
  const inheritedLineHeight = getCascadedLineHeight({
    resumeStyling,
    containerStyling,
    sectionStyling,
  });

  const { editor, initialValue, onChange, editableProps } = useResumeSlateEditor({
    editorId: section.id,
    value: section.value,
    createValueAction: (value) => updateSection({
      id: section.id,
      value,
    }),
  });

  const renderLeaf = useCallback(
    (props) => {
      return (
        <Leaf
          {...props}
          resumeStyling={resumeStyling}
          containerStyling={containerStyling}
          sectionStyling={sectionStyling}
        />
      );
    },
    [resumeStyling, containerStyling, sectionStyling],
  );

  const renderElement = useCallback((props) => {
    return (
      <RenderElement
        inheritedFontSize={inheritedFontSize}
        inheritedLineHeight={inheritedLineHeight}
        element={props.element}
        type={props.element.type}
        attributes={props.attributes}
        children={props.children}
      />
    );
  }, [inheritedFontSize, inheritedLineHeight]);

  if (!section.value) return null;

  const headingSide = section.layout?.heading?.side ?? "top";

  const headingMarginStyling = {
    marginTop: headingSide === "bottom" ? resumeLayout?.gap?.header || '0rem' : '0rem',
    marginBottom: headingSide === "top" ? resumeLayout?.gap?.header || '0rem' : '0rem',
    marginLeft: headingSide === "right" ? section.layout?.marginLeft || '0rem' : '0rem',
    marginRight: headingSide === "left" ? section.layout?.marginLeft || '0rem' : '0rem',
  }

  return (
    <Slate
      editor={editor}
      // initialValue={section.value ?? null}
      initialValue={initialValue}
      onChange={onChange}
    >
      <Editable
        {...editableProps}
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder={section.label}
        style={{
          fontSize: `${inheritedFontSize}px`,
          lineHeight: inheritedLineHeight,
          margin: 0,
          ...headingMarginStyling,
          // marginBottom: resumeLayout?.gap?.header || '0rem',
          // marginLeft: section.layout?.marginLeft || '0rem',
        }}
      />
    </Slate>
  );
};

export default SlateHeading;
