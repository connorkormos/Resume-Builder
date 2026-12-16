import React, { useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";

import { FaTrashCan } from "react-icons/fa6";
import { MdSettings } from "react-icons/md";

import { useSectionWidthResize } from '../hooks/useSectionWidthResize.js';
import { deleteContainer } from '@/store/resumeSlice.js';

import Section from "./Section.jsx";
import AddSectionModal from "./AddSectionModal.jsx";
import SettingsModal from "../../SettingsModal/SettingsModal.jsx";

import paperStyles from "../ResumePaper.module.css";

import styles from "./Container.module.css";

const EmptyContainerSettings = ({ containerId, paperRef, toolbarRect }) => {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const triggerRef = useRef(null);

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className={styles.emptyContainerSettingsButton}
        aria-label="Container settings"
        aria-expanded={isSettingsModalOpen}
        title="Settings"
        onClick={() => setIsSettingsModalOpen(open => !open)}
      >
        <MdSettings aria-hidden="true" />
      </button>
      {isSettingsModalOpen && (
        <SettingsModal
          emptyContainerId={containerId}
          isSettingsModalOpen={isSettingsModalOpen}
          setIsSettingsModalOpen={setIsSettingsModalOpen}
          triggerRef={triggerRef}
          paperRef={paperRef}
          toolbarRect={toolbarRect}
        />
      )}
    </>
  );
};

const Container = ({
  container,
  presentation,
  sectionPreview,
  sectionPresentations,
  sectionsById,
  containerPreviewWidths,
  rightContainerId,
  resizeTrackId,
  onStartResize,
  onResizeWithKeyboard,
  resumePageNumber,
  paperRef,
  toolbarRect,
}) => {

  const dispatch = useDispatch();

  const { ref } = useDroppable({
    id: `container:${resumePageNumber}:${container.id}`,
    data: { containerId: container.id, pageNumber: resumePageNumber },
    type: "container",
    accept: "section",
    collisionPriority: CollisionPriority.Low,
  });


  const renderedIds = presentation.sectionIds;
  const sectionResize = useSectionWidthResize(container, sectionsById, renderedIds);

  const reduxSubsectionsById = useSelector(state => state.resume.present.subsections.byId);
  const reduxFieldsById = useSelector(state => state.resume.present.fields.byId);

  const visibleIds = renderedIds.filter(sectionId => {
    if (sectionPreview?.sectionId === sectionId) return sectionPreview.pageNumber === resumePageNumber;
    const section = sectionsById[sectionId];
    if (!section) return false;
    let sectionHasContentOnCurrentResumePage = section.pageNumber === resumePageNumber;
    const sectionSubsections = section.subsectionIds.map(subsectionId => reduxSubsectionsById[subsectionId]);
    if (!sectionHasContentOnCurrentResumePage) {

      for (const subsection of sectionSubsections) {
        if (subsection?.pageNumber === resumePageNumber) {
          sectionHasContentOnCurrentResumePage = true;
          break;
        }
        const subsectionFields = subsection.fieldIds.map(fieldId => reduxFieldsById[fieldId]);
        for (const field of subsectionFields ?? []) {
          if (field.pageNumber === resumePageNumber) {
            sectionHasContentOnCurrentResumePage = true;
            break;
          }
        }
        if (sectionHasContentOnCurrentResumePage) break;
      }
    };
    return sectionHasContentOnCurrentResumePage;
  });

  const renderedSections = visibleIds.map(sectionId => {
    const section = sectionsById[sectionId];
    const index = renderedIds.indexOf(sectionId);
    const rightSectionId = renderedIds[index + 1];
    const canResize = container.type === 'row' && visibleIds.includes(rightSectionId);
    const previewWidth = container.type === 'row' ? sectionResize.preview?.[sectionId] : null;
    const sectionPresentation = sectionPresentations[sectionId];
    const sectionFlex = container.type === 'column'
      ? (sectionId === visibleIds.at(-1) ? '1 0 auto' : '0 0 auto')
      : (previewWidth == null ? sectionPresentation.style.flex : `0 0 ${previewWidth}%`);

    return (
      <Section
        key={sectionId}
        container={container}
        fragmentPage={sectionPreview?.sectionId === sectionId ? sectionPreview.fragmentPage : resumePageNumber}
        section={section}
        index={index}
        presentation={{
          ...sectionPresentation,
          style: { ...sectionPresentation.style, flex: sectionFlex },
        }}
        widthResizeProps={canResize ? sectionResize.getHandleProps(sectionId, rightSectionId) : null}
        widthPreview={canResize && previewWidth != null && sectionResize.preview?.[rightSectionId] != null
          ? [previewWidth, sectionResize.preview[rightSectionId]] : null}
        resumePageNumber={resumePageNumber}
        paperRef={paperRef}
        toolbarRect={toolbarRect}
      />
    );
  });

  const isResizingPair = containerPreviewWidths?.[resizeTrackId] != null
    && containerPreviewWidths?.[rightContainerId] != null;
  const previewWidthStrings = isResizingPair
    ? [resizeTrackId, rightContainerId].map(id => `${containerPreviewWidths[id].toFixed(1)}%`)
    : [];


  const [showAddSectionModal, setShowAddSectionModal] = useState(false);

  const handleDeleteContainer = async () => {
    const autoSave = false;


    if (autoSave) {
      const updatedNormalizedResumeData = await deleteLastContainerFromApi(
        reduxResume.id,
      );
      if (!updatedNormalizedResumeData) {
        return;
      }
    }
    dispatch(deleteContainer(container.id));
  };

  return (
    <>
      <div
        id={container.id}
        data-container-id={container.id}
        data-container-type={container.type}
        className={styles.containerWrapperDiv}
        style={{ ...presentation.style, flexDirection: container.type }}
        ref={ref}
      >
        {!renderedIds.length && (
          <div data-empty-container className={styles.emptyContainerWrapperDiv}>
            <EmptyContainerSettings
              containerId={container.id}
              paperRef={paperRef}
              toolbarRect={toolbarRect}
            />
            <h2>Empty {container.type.charAt(0).toUpperCase() + container.type.slice(1)}</h2>
            <button
              type="button"
              className={styles.deleteContainerButton}
              aria-label={`Delete ${container.type.charAt(0).toUpperCase() + container.type.slice(1)}`}
              onClick={handleDeleteContainer}
            >
              <FaTrashCan className={styles.deleteContainerIcon} />
            </button>

          </div>
        )
        }
        {renderedSections}
        {rightContainerId && (
          <div>
            {isResizingPair && (
              <p className={paperStyles.containerPreviewWidthLeft}>
                {previewWidthStrings[0]}
              </p>
            )}
            <button
              type="button"
              className={paperStyles.containerResizeHandle}
              aria-label="Resize adjacent containers"
              onPointerDown={(event) => onStartResize(resizeTrackId, event)}
              onKeyDown={(event) => onResizeWithKeyboard(resizeTrackId, event)}
            />
            {isResizingPair && (
              <p className={paperStyles.containerPreviewWidthRight}>
                {previewWidthStrings[1]}
              </p>
            )}
          </div>
        )}
        {/* <div className={styles.addSectionToContainerWrapper + " " + styles[container.type]}>
          <button
            className={container.type === 'column' ? styles.addSectionToColumnButton : styles.addSectionToRowButton}
            type="button"
            onClick={() => setShowAddSectionModal(true)}
          >
            + Section
          </button>
        </div> */}
      </div>
      {/* {showAddSectionModal && (
        <AddSectionModal
          container={container}
          show={showAddSectionModal}
          onClose={() => setShowAddSectionModal(false)}
        />
      )} */}
    </>
  );
};

export default Container;
