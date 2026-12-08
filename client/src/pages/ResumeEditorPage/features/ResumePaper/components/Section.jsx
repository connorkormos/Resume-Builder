import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { addSubsectionToApi } from "@/services/resumeServices.js";
import { useMediaQuery } from "@/hooks/useMediaQuery.js";
import { useSectionPaddingResize } from "../hooks/useSectionPaddingResize.js";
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

const Section = ({ section, index, presentation, orderedSectionIds, resumePageNumber, paperRef, toolbarRect, widthResizeProps, widthPreview }) => {

  // console.log("SECTION PRESENTATION: ", presentation);
  const container = useSelector((state) => state.resume.present.containers.byId[section.containerId]);

  const isMobile = useMediaQuery("(max-width: 768px)");

  const bottomResize = useSectionPaddingResize(section, container, orderedSectionIds, {
    edge: 'bottom', boundaries: presentation.boundaries,
  });
  const topResize = useSectionPaddingResize(section, container, orderedSectionIds, {
    edge: 'top', boundaries: presentation.boundaries,
  });
  const dispatch = useDispatch();

  const { ref } = useSortable({
    id: section.id,
    index,
    type: "section",
    accept: "section",
    group: container.id,
    data: { containerId: container.id },
    sensors: sectionSensors,
  });

  const activeSectionIds = useSelector(
    (state) => state.resume.present.activeSectionIds,
  );
  const reduxSubsectionsById = useSelector((state) => state.resume.present.subsections.byId);
  const reduxFieldsById = useSelector((state) => state.resume.present.fields.byId);

  const continuesOnLaterPage = section.subsectionIds?.some(subsectionId => {
    const subsection = reduxSubsectionsById[subsectionId];
    return subsection && (
      subsection.pageNumber > resumePageNumber ||
      subsection.fieldIds.some(fieldId => reduxFieldsById[fieldId]?.pageNumber > resumePageNumber)
    );
  });

  const renderedSubsections = section.subsectionIds?.map((subId) => {
    const subsection = reduxSubsectionsById[subId];
    if (!subsection) {
      console.error(`Subsection with ID ${subId} not found.`);
      return null;
    }

    let subsectionHasContentOnCurrentResumePage = subsection.pageNumber === resumePageNumber;
    const subsectionFields = subsection.fieldIds.map(fieldId => reduxFieldsById[fieldId]);
    for (const field of subsectionFields ?? []) {
      if (field.pageNumber === resumePageNumber) {
        subsectionHasContentOnCurrentResumePage = true;
        break;
      }
    }
    if (!subsectionHasContentOnCurrentResumePage) return null;

    return <Subsection key={subsection.id} subsection={subsection} resumePageNumber={resumePageNumber} />;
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
        outlineColor: section.styling?.color,
        cursor: "all-scroll",
        height: sectionHeight,
      }}
      onClick={(e) => handleSetActiveSection(e)}
    >
      <div className={styles.sectionIconsWrapper}>
        {/* <span
            className={styles.sectionSettingsButtonIcon}
            onClick={handleSettingsIconClick}
          > */}
        <div className={styles.sectionSettingsIconWrapper}>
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
      {sectionBorder?.top && (
        <SectionBorder sectionBorder={sectionBorder.top} borderSide="top" />
      )}
      {sectionBorder?.bottom && (
        <SectionBorder
          sectionBorder={sectionBorder.bottom}
          borderSide="bottom"
        />
      )}
      {sectionBorder?.left && (
        <SectionBorder sectionBorder={sectionBorder.left} borderSide="left" />
      )}
      {sectionBorder?.right && (
        <SectionBorder sectionBorder={sectionBorder.right} borderSide="right" />
      )}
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
      {index === 0 && (
        <button
          type="button"
          className={`${styles.sectionResizeHandle} ${styles.sectionResizeHandleTop}`}
          data-section-dnd-exclude="true"
          {...topResize.handleProps}
        >
          {topResize.paddingLabel && isMobile && (
            <span className={styles.sectionPaddingValue} aria-hidden="true">
              {topResize.paddingLabel}
            </span>
          )}
        </button>
      )}
      <button
        type="button"
        className={styles.sectionResizeHandle}
        data-section-dnd-exclude="true"
        {...bottomResize.handleProps}
      >
        {bottomResize.paddingLabel && isMobile && (
          <span className={styles.sectionPaddingValue} aria-hidden="true">
            {bottomResize.paddingLabel}
          </span>
        )}
      </button>
    </div>
  );
};

export default Section;
