import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { DragDropProvider, KeyboardSensor, PointerSensor } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { MdDragIndicator } from "react-icons/md";

import { dndReorderFields } from "@/store/resumeSlice";

import Field from "./Field";

import styles from "./Subsection.module.css";

const subsectionSensors = [
  PointerSensor.configure({
    // Fields and their handles manage their own drag gestures.
    preventActivation: (event) => Boolean(event.target.closest("[data-field-id]")),
  }),
  KeyboardSensor,
];

function Subsection({ subsection, resumePageNumber, isHovered, onHover, onLeave }) {
  const dispatch = useDispatch();

  const reduxResume = useSelector((state) => state.resume.present);
  const resumeGap = reduxResume.layout.gap;
  const section = useSelector(
    (state) => state.resume.present.sections.byId[subsection.sectionId],
  );
  const sectionLayout = useSelector(
    (state) => state.resume.present.sections.byId[subsection.sectionId].layout,
  );
  const fields = useSelector((state) => state.resume.present.fields);
  const subsectionLayout = subsection.layout;

  const isLastSubsection = section.subsectionIds.indexOf(subsection.id) === section.subsectionIds.length - 1;

  let parentLayoutDict = {};

  if (sectionLayout.display === "flex") {
    parentLayoutDict = {
      display: subsectionLayout?.display || sectionLayout?.display || "flex",
      flexWrap: "wrap",
      flexDirection:
        subsectionLayout?.flexDirection ||
        sectionLayout?.flexDirection ||
        "column",
      justifyContent:
        subsectionLayout?.justifyContent ||
        sectionLayout?.justifyContent ||
        "space-between",
      justifySelf: subsectionLayout?.justifySelf,
      gap: subsectionLayout?.gap,
    };
  } else if (sectionLayout.display === "grid") {
    parentLayoutDict = {
      display: "grid",
      gridTemplateColumns: sectionLayout.grid?.columns
        ? `repeat(${sectionLayout.grid.columns}, 1fr)`
        : "auto",
    };
  }

  const canDrag = section.subsectionIds.length > 1;
  const { ref } = useSortable({
    id: subsection.id,
    index: subsection.position,
    disabled: !canDrag,
    sensors: subsectionSensors,
  });

  return (
    <div
      className={`${styles.subsectionWrapperDiv} resumeSubsection`}
      data-subsection-id={subsection.id}
      style={{
        ...parentLayoutDict,
        cursor: canDrag ? "grab" : undefined,
        marginBottom: isLastSubsection ? "0rem" : resumeGap?.subsection || "0rem",
      }}
      onMouseEnter={canDrag ? () => onHover(subsection.id) : undefined}
      onMouseLeave={canDrag ? onLeave : undefined}
      ref={ref}
    >
      {canDrag && isHovered && (
        <div className={styles.subsectionDragHandleWrapper}>
          <MdDragIndicator className={styles.subsectionDragHandle} />
        </div>
      )}
      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled) return;

          const { source } = event.operation;
          if (!source) return;

          const fromIndex = source.initialIndex;
          const toIndex = source.index;
          const ids = subsection.fieldIds;

          if (
            !Number.isInteger(fromIndex) ||
            !Number.isInteger(toIndex) ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= ids.length ||
            toIndex >= ids.length ||
            fromIndex === toIndex
          ) return;

          dispatch(dndReorderFields({
            subsectionId: subsection.id,
            fromFieldId: ids[fromIndex],
            toFieldId: ids[toIndex],
          }));
        }}
      >
        {subsection.fieldIds.map((fieldId, index) => {
          const field = fields.byId[fieldId];
          // console.log("field page number: ", field.pageNumber);
          // console.log("resume page number: ", resumePageNumber);
          if (field.pageNumber !== resumePageNumber) return null;
          // const break = field?.value.label === 'Description' ? 'break' : null;
          if (!field) return null;
          return (
            <Field
              key={fieldId}
              index={index}
              fieldId={fieldId}
              // layout={subsectionLayout}
              parentLayoutDict={parentLayoutDict}
            />
          );
        })}
      </DragDropProvider>
    </div>
  );
}

export default React.memo(Subsection);
