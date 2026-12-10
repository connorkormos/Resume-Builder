import React, { forwardRef, useEffect, useRef, useState, useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ActionCreators as UndoActionCreators } from "redux-undo";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { resolveResumePresentation } from '@/utils/resumePresentation.js';
import { pageGridRows, resizeColumnWidths } from '@/utils/resumeLayout.js';
import { PaddingPreviewContext } from '@/context/PaddingPreviewContext.js';
import { EditorLayoutContext } from '@/context/EditorLayoutContext.js';
import { dndReorderSections, resizeContainerPair } from "@/store/resumeSlice.js";

import Container from "./components/Container.jsx";
import MarginRuler from "./components/MarginRuler/MarginRuler.jsx";

import styles from "./ResumePaper.module.css";

const ResumePaper = forwardRef(function ResumePaper(props, ref) {

  const isMobile = useMediaQuery("(max-width: 768px)");
  const dispatch = useDispatch();
  const localEditorRef = useRef(null);
  const toolbarRect = props.toolbarRect;
  const editorRef = props.editorPageRef ?? localEditorRef;

  const resumePageNumber = props.resumePageNumber ?? 1;

  const reduxResume = useSelector(state => state.resume.present);
  const reduxContainersById = useSelector(state => state.resume.present.containers.byId);
  const reduxSectionsById = useSelector(state => state.resume.present.sections.byId);
  const reduxSubsectionsById = useSelector(state => state.resume.present.subsections.byId);
  const reduxFieldsById = useSelector(state => state.resume.present.fields.byId);

  const containers = reduxResume.containers;
  const sectionsById = reduxResume.sections.byId;
  const paddingPreview = useContext(PaddingPreviewContext)?.preview;

  const [sectionOrderPreview, setSectionOrderPreview] = useState(null);
  const containerOrder = containers.allIds;
  const storedSectionIds = Object.fromEntries(containerOrder.map(id => [id, containers.byId[id]?.sectionIds ?? []]));
  const containerSectionIds = sectionOrderPreview ?? storedSectionIds;
  const [previewWidths, setPreviewWidths] = useState(null);
  const resizeState = useRef(null);
  const previewWidthsRef = useRef(null);

  const presentation = resolveResumePresentation(reduxResume, {
    sectionIds: containerSectionIds,
    widths: previewWidths,
    padding: paddingPreview,
  });
  const resolvedLayout = presentation.layout;
  const getContainerWidth = (containerId) => resolvedLayout.widthsById[containerId] ?? 0;

  const finishResize = () => {
    const resize = resizeState.current;
    if (!resize) return;

    const widths = previewWidthsRef.current ?? resize.startWidths;
    const leftWidth = widths[resize.leftContainerId];
    const rightWidth = widths[resize.rightContainerId];
    resize.handle.removeEventListener("pointermove", resize.onPointerMove);

    if (leftWidth !== resize.startWidths[resize.leftContainerId]) {
      dispatch(resizeContainerPair({
        leftContainerId: resize.leftContainerId,
        rightContainerId: resize.rightContainerId,
        leftWidth,
        rightWidth,
      }));
    }

    resizeState.current = null;
    previewWidthsRef.current = null;
    setPreviewWidths(null);
  };

  const startResize = (leftContainerId, event) => {
    const rightContainerId = resolvedLayout.resizeNeighborsByContainerId[leftContainerId];
    const pageWidth = editorRef.current?.getBoundingClientRect().width;
    const leftWidth = getContainerWidth(leftContainerId);
    const rightWidth = getContainerWidth(rightContainerId);
    if (!rightContainerId || !pageWidth || !leftWidth || !rightWidth) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const startWidths = { [leftContainerId]: leftWidth, [rightContainerId]: rightWidth };
    const onPointerMove = (moveEvent) => {
      const resize = resizeState.current;
      if (!resize) return;

      const delta = ((moveEvent.clientX - resize.startX) / pageWidth) * 100;
      const resized = resizeColumnWidths(leftWidth, rightWidth, delta);
      const widths = {
        [leftContainerId]: resized.leftWidth,
        [rightContainerId]: resized.rightWidth,
      };
      previewWidthsRef.current = widths;
      setPreviewWidths(widths);
    };

    resizeState.current = {
      leftContainerId,
      rightContainerId,
      startX: event.clientX,
      startWidths,
      handle: event.currentTarget,
      onPointerMove,
    };
    event.currentTarget.addEventListener("pointermove", onPointerMove);
    event.currentTarget.addEventListener("pointerup", finishResize, { once: true });
    event.currentTarget.addEventListener("pointercancel", finishResize, { once: true });
  };

  const resizeWithKeyboard = (leftContainerId, event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const rightContainerId = resolvedLayout.resizeNeighborsByContainerId[leftContainerId];
    const leftWidth = getContainerWidth(leftContainerId);
    const rightWidth = getContainerWidth(rightContainerId);
    const adjustment = event.key === "ArrowRight" ? 1 : -1;
    if (!rightContainerId) return;
    const resized = resizeColumnWidths(leftWidth, rightWidth, adjustment);

    event.preventDefault();
    dispatch(resizeContainerPair({
      leftContainerId,
      rightContainerId,
      ...resized,
    }));
  };

  useEffect(() => {

    const handleKeyDown = (e) => {

      if (e.ctrlKey && e.key === "z") {
        e.preventDefault();
        dispatch(UndoActionCreators.undo());
      }
      if (e.ctrlKey && e.key === "y") {
        e.preventDefault();
        dispatch(UndoActionCreators.redo());
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dispatch]);

  const visibleContainers = new Set();
  const resumeContainers = presentation.containerIds.map((containerId) => {
    const container = containers.byId[containerId];

    if (!container) {
      console.error(`Container with ID ${containerId} not found.`);
      return null;
    }

    let containerHasContentOnCurrentResumePage = false;
    const containerSections = container.sectionIds.map(sectionId => sectionsById[sectionId]);
    for (const section of containerSections) {
      if (section.pageNumber === resumePageNumber) {
        containerHasContentOnCurrentResumePage = true;
        break; // No need to check further sections if one is on the current resume page
      }
      const sectionSubsections = section.subsectionIds.map(subsectionId => reduxSubsectionsById[subsectionId]);
      for (const subsection of sectionSubsections) {
        if (subsection.pageNumber === resumePageNumber) {
          containerHasContentOnCurrentResumePage = true;
          break; // No need to check further subsections if one is on the current resume page
        }
        const subsectionFields = subsection.fieldIds.map(fieldId => reduxFieldsById[fieldId]);
        for (const field of subsectionFields) {
          if (field.pageNumber === resumePageNumber) {
            containerHasContentOnCurrentResumePage = true;
            break; // No need to check further fields if one is on the current resume page
          }
        }
      }
    }

    if (!containerHasContentOnCurrentResumePage && container.sectionIds.length > 0) {
      return null;
    }

    if (container.type === 'row' && !container.sectionIds.length &&
        (props.emptyRowPages[containerId] ?? 1) !== resumePageNumber) return null;
    visibleContainers.add(containerId);

    return (
      <Container
        key={container.id}
        container={container}
        presentation={presentation.containersById[containerId]}
        sectionPresentations={presentation.sectionsById}
        sectionsById={sectionsById}
        onStartResize={startResize}
        containerPreviewWidths={previewWidths}
        rightContainerId={resolvedLayout.resizeNeighborsByContainerId[containerId]}
        resizeTrackId={resolvedLayout.resizeTrackByContainerId[containerId]}
        onResizeWithKeyboard={resizeWithKeyboard}
        resumePageNumber={resumePageNumber}
        paperRef={editorRef}
        toolbarRect={toolbarRect}
      />
    );
  });

  // const [hideAlert, setHideAlert] = useState(false);

  return (
    <EditorLayoutContext.Provider value={presentation.sectionsById}>
      {/* {resolvedLayout.errors.length > 0 && !hideAlert && (
        <div className={styles.alertMessageWrapper}>
          <p role="alert" className={styles.alertMessage}>
            <span role="alert" className={styles.alertMessageIcon}>⚠️</span>
            {resolvedLayout.errors.join(" ")}
            <span role="alert" className={styles.alertMessageIcon}>⚠️</span>
            <button className={styles.alertMessageCloseButton} onClick={() => { setHideAlert(true); }}>
              <span>X</span> */}
              {/* ✖ */}
              {/* </button>
          </p>
        </div>
      )} */}
      <div
        className={styles.printPageRef}
        ref={ref}
        style={resumePageNumber > 1 && !isMobile ? { marginTop: "5rem" } : {}}
      >
        {/* {!isMobile && <MarginRuler pageRef={editorRef} resumePageNumber={resumePageNumber} />} */}
        <MarginRuler toolbarRect={toolbarRect} pageRef={editorRef} resumePageNumber={resumePageNumber} />
        <div
          className={styles.editingPageContainer}
          style={{ ...presentation.pageStyle, gridTemplateRows: pageGridRows(
            resolvedLayout.paginationGroups, id => visibleContainers.has(id),
          ) }}
          ref={editorRef}
          id="editorPage"
        >
          <DragDropProvider
            onDragStart={({ operation }) => {
              if (operation.source?.type === "section") props.setPaginationPaused(true);
            }}
            onDragOver={(event) => {
              const { source } = event.operation;

              if (source?.type === "container") return;

              setSectionOrderPreview((currentItems) => move(currentItems ?? storedSectionIds, event));
            }}
            onDragEnd={(event) => {
              props.setPaginationPaused(false);
              const { source } = event.operation;

              if (event.canceled) {
                if (source?.type === "section") {
                  setSectionOrderPreview(null);
                }

                return;
              }

              if (source?.type === "container") return;
              dispatch(dndReorderSections({ dndKitDict: containerSectionIds }));
              setSectionOrderPreview(null);
            }}
          >
            {resumeContainers}
          </DragDropProvider>
        </div>
      </div>
      {/* <div className={styles.addContainerButton + " " + styles.addColumnButton}>
          <button type="button">Add Column</button>
        </div>
        <div className={styles.addContainerButton + " " + styles.addRowButton}>
          <button type="button">Add Row</button>
        </div> */}
    </EditorLayoutContext.Provider>
  );
});

export default ResumePaper;
