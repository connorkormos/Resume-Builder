import React, { useCallback, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { addSubsectionToApi } from "@/services/resumeServices.js";
import {
  addSubsection,
  dndReorderSubsections,
  setActiveEditorId,
  setActiveEditorSelection,
  setActiveSectionId,
  setActiveSectionIds,
} from "@/store/resumeSlice.js";


import { useSortable } from "@dnd-kit/react/sortable";
import {
  DragDropProvider,
  KeyboardSensor,
  PointerSensor,
} from "@dnd-kit/react";

import { MdSettings, MdAdd } from "react-icons/md";

import Subsection from "./Subsection.jsx";
import SlateHeading from "@/features/Slate/SlateHeading.jsx";
import SettingsModal from "../../SettingsModal/SettingsModal.jsx";
import SectionBorder from "./SectionBorder.jsx";

import styles from "./Section.module.css";
import paperStyles from '../ResumePaper.module.css';

const sectionPointerSensor = PointerSensor.configure({
  preventActivation(event, source) {
    if (
      event.target instanceof Element &&
      event.target.closest('[data-section-dnd-exclude="true"]')
    ) {
      return true;
    }

    return PointerSensor.defaults.preventActivation(event, source);
  },
});

const sectionSensors = [sectionPointerSensor, KeyboardSensor];

const Section = ({ section, container, fragmentPage, index, presentation, resumePageNumber, paperRef, toolbarRect, widthResizeProps, widthPreview }) => {

  const dispatch = useDispatch();
  const canDrag = useSelector(
    ({ resume: { present } }) =>
      present.sections.allIds.length > 1 || present.containers.allIds.length > 1,
  );

  const { ref } = useSortable({
    id: `section:${fragmentPage}:${section.id}`,
    index,
    type: "section",
    accept: "section",
    group: `container:${resumePageNumber}:${container.id}`,
    data: { containerId: container.id, sectionId: section.id, pageNumber: resumePageNumber, fragmentPage },
    sensors: sectionSensors,
    disabled: !canDrag,
  });

  const activeSectionIds = useSelector(
    (state) => state.resume.present.activeSectionIds,
  );
  const reduxSubsectionsById = useSelector((state) => state.resume.present.subsections.byId);
  const reduxFieldsById = useSelector((state) => state.resume.present.fields.byId);

  const continuesOnLaterPage = section.subsectionIds?.some(subsectionId => {
    const subsection = reduxSubsectionsById[subsectionId];
    return subsection && (
      subsection.pageNumber > fragmentPage ||
      subsection.fieldIds.some(fieldId => reduxFieldsById[fieldId]?.pageNumber > fragmentPage)
    );
  });

  const [hoveredSubsectionId, setHoveredSubsectionId] = useState(null);
  const settingsIconRef = useRef(null);

  // Keep onLeave stable so memoized subsections can skip unrelated hover updates.
  const handleSubsectionLeave = useCallback(({ relatedTarget }) => {
    // Keep the handle visible over this section's settings icon. Its own mouseleave clears the hover.
    if (relatedTarget instanceof Node && settingsIconRef.current?.contains(relatedTarget)) return;
    setHoveredSubsectionId(null);
  }, []);

  const renderedSubsections = section.subsectionIds?.map((subId) => {
    const subsection = reduxSubsectionsById[subId];
    if (!subsection) {
      console.error(`Subsection with ID ${subId} not found.`);
      return null;
    }

    let subsectionHasContentOnCurrentResumePage = subsection.pageNumber === fragmentPage;
    const subsectionFields = subsection.fieldIds.map(fieldId => reduxFieldsById[fieldId]);
    for (const field of subsectionFields ?? []) {
      if (field.pageNumber === fragmentPage) {
        subsectionHasContentOnCurrentResumePage = true;
        break;
      }
    }
    if (!subsectionHasContentOnCurrentResumePage) return null;

    return (
      <Subsection
        key={subsection.id}
        subsection={subsection}
        resumePageNumber={fragmentPage}
        isHovered={hoveredSubsectionId === subsection.id}
        onHover={setHoveredSubsectionId}
        onLeave={handleSubsectionLeave}
      />
    );
  });

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const handleSettingsIconClick = (e) => {
    e.stopPropagation();
    dispatch(setActiveEditorId(null));
    dispatch(setActiveEditorSelection(null));
    dispatch(setActiveSectionId(section.id));
    setIsSettingsModalOpen(!isSettingsModalOpen);
  };

  const handleAddSubsection = async (sectionId) => {
    const subsectionData = await addSubsectionToApi(sectionId);
    if (!subsectionData) {
      return;
    }
    dispatch(addSubsection({ subsectionData }));
  };

  const handleSetActiveSection = (e) => {
    if (e.ctrlKey) {
      dispatch(setActiveSectionIds(section.id));
    } else {
      dispatch(setActiveSectionId(section.id));
    }
    //  If clicking on the section container itself, not on a subsection or field, clear the active editor and selection to allow changes directly on the section
    if (e.target.dataset.sectionId) {
      dispatch(setActiveEditorId(null));
      dispatch(setActiveEditorSelection([]));
    }
  };

  const sectionIsActive = activeSectionIds.includes(section.id);

  const sectionBorder = section.styling?.border;

  const [showAddSubsectionTooltip, setShowAddSubsectionTooltip] = useState(false);
  const [showSettingsTooltip, setShowSettingsTooltip] = useState(false);

  const headingSide = section.layout?.heading?.side ?? "top";
  const isSideHeading = headingSide === "left" || headingSide === "right";

  const sectionHeight = container.type === 'row' ? '100%' : 'min-content';

  return (
    <div
      className={`${styles.sectionContainerDiv} ${sectionIsActive && styles.activeSectionContainer} resumeSection`}
      ref={ref}
      data-id={section.id}
      data-container-id={section.containerId}
      data-position={section.position}
      data-section-id={section.id}
      data-section-container-id={section.containerId}
      data-section-position={section.position}
      data-pagination-padding-bottom={presentation.style.paddingBottom}
      style={{
        ...presentation.style,
        ...(continuesOnLaterPage ? { paddingBottom: 0 } : {}),
        outlineColor: `rgb(from ${section.styling?.color || "currentColor"} r g b / 25%)`,
        cursor: canDrag ? "all-scroll" : "auto",
        height: sectionHeight,
      }}
      onClick={(e) => handleSetActiveSection(e)}
    >
      <div className={styles.sectionIconsWrapper}>
        {/* <span
            className={styles.sectionSettingsButtonIcon}
            onClick={handleSettingsIconClick}
          > */}
        <div
          ref={settingsIconRef}
          className={styles.sectionSettingsIconWrapper}
          onMouseLeave={() => setHoveredSubsectionId(null)}
        >
          <MdSettings
            className={styles.sectionSettingsIcon}
            onClick={handleSettingsIconClick}
            onMouseEnter={() => setShowSettingsTooltip(true)}
            onMouseLeave={() => setShowSettingsTooltip(false)}
          />
          {showSettingsTooltip && (
            <div className={styles.sectionTooltip}>Settings</div>
          )}
        </div>
        {/* </span> */}
        {/* <div className={styles.addSubsectionIconWrapper}>
          <MdAdd
            className={styles.addSubsectionIcon}
            onClick={() => handleAddSubsection(section.id)}
            onMouseEnter={() => setShowAddSubsectionTooltip(true)}
            onMouseLeave={() => setShowAddSubsectionTooltip(false)}
          />
          {showAddSubsectionTooltip && (
            <div className={styles.sectionTooltip}>Add Subsection</div>
          )}
        </div> */}
      </div>

      <div
        className={`${styles.sectionContentWrapper} ${sectionIsActive && styles.active}`}
        data-section-id={section.id}
        // style={{ cursor: "auto" }}
        style={{
          cursor: "auto",
          ...(isSideHeading && {
            display: "flex",
            alignItems: "flex-start",
          }),
        }}
      >
        {section.showHeading !== false && (!section.layout?.heading?.side || section.layout?.heading?.side === "top" || section.layout?.heading?.side === "left") && (
          <SlateHeading key={section.id} section={section} id={section.id} />
        )}
        <DragDropProvider
          onDragEnd={(event) => {
            if (event.canceled) return;

            const { source } = event.operation;
            if (!source) return;

            const fromIndex = source.initialIndex;
            const toIndex = source.index;
            const ids = section.subsectionIds;

            if (
              !Number.isInteger(fromIndex) ||
              !Number.isInteger(toIndex) ||
              fromIndex < 0 ||
              toIndex < 0 ||
              fromIndex >= ids.length ||
              toIndex >= ids.length ||
              fromIndex === toIndex
            ) return;

            dispatch(dndReorderSubsections({
              fromSubsectionId: ids[fromIndex],
              toSubsectionId: ids[toIndex],
            }));
          }}
        >
          <div
            data-section-content
            style={isSideHeading ? { flex: "1 1 0", minWidth: 0 } : undefined}
          >
            {renderedSubsections}
          </div>
        </DragDropProvider>
        {section.showHeading !== false && (section.layout?.heading?.side === "bottom" || section.layout?.heading?.side === "right") && (
          <SlateHeading key={section.id} section={section} id={section.id} />
        )}
      </div>
      {isSettingsModalOpen && (
        <SettingsModal
          section={section}
          isSettingsModalOpen={isSettingsModalOpen}
          setIsSettingsModalOpen={setIsSettingsModalOpen}
          container={container}
          paperRef={paperRef}
          toolbarRect={toolbarRect}
          handleAddSubsection={handleAddSubsection}
        />
      )}
      {sectionBorder && <SectionBorder sectionBorder={sectionBorder} />}
      {widthResizeProps && (
        <>
          {widthPreview && <>
            <span className={paperStyles.containerPreviewWidthLeft}>{widthPreview[0].toFixed(1)}%</span>
            <span className={paperStyles.containerPreviewWidthRight}>{widthPreview[1].toFixed(1)}%</span>
          </>}
          <button
            type="button"
            className={`${paperStyles.containerResizeHandle} ${styles.sectionWidthHandle}`}
            data-section-dnd-exclude="true"
            aria-label="Resize adjacent sections"
            {...widthResizeProps}
          />
        </>
      )}
    </div>
  );
};

export default Section;
