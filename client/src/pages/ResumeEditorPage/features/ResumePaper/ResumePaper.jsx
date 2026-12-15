import React, { forwardRef, useEffect, useRef, useState, useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ActionCreators as UndoActionCreators } from "redux-undo";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { resolveResumePresentation } from '@/utils/resumePresentation.js';
import { pageGridRows, resizeColumnWidths } from '@/utils/resumeLayout.js';
import { PaddingPreviewContext } from '@/context/PaddingPreviewContext.js';
import { EditorLayoutContext } from '@/context/EditorLayoutContext.js';
import { resizeContainerPair } from "@/store/resumeSlice.js";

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

  const [previewWidths, setPreviewWidths] = useState(null);
  const resizeState = useRef(null);
  const previewWidthsRef = useRef(null);

  const presentation = resolveResumePresentation(reduxResume, {
    sectionIds: props.sectionPreview?.order,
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

  const contentPages = new Map();
  for (const id of presentation.containerIds) {
    const pages = new Set();
    for (const sectionId of containers.byId[id].sectionIds) {
      const section = sectionsById[sectionId];
      pages.add(section.pageNumber);
      for (const subsectionId of section.subsectionIds) {
        const subsection = reduxSubsectionsById[subsectionId];
        pages.add(subsection.pageNumber);
        for (const fieldId of subsection.fieldIds) pages.add(reduxFieldsById[fieldId].pageNumber);
      }
    }
    contentPages.set(id, pages);
  }

  const showContinuationTargets = props.isDraggingSection && resumePageNumber > 1 &&
    resolvedLayout.columnIds.some(id => contentPages.get(id)?.has(resumePageNumber));

  const visibleContainers = new Set();
  const resumeContainers = presentation.containerIds.map((containerId) => {
    const container = containers.byId[containerId];
    const pages = contentPages.get(containerId);
    // A shorter column still owns its grid track beside a continuing column.
    const isContinuationTarget = showContinuationTargets && container.type === 'column' &&
      pages.size > 0 && [...pages].every(page => page < resumePageNumber);
    if (pages.size && !pages.has(resumePageNumber) && !isContinuationTarget) return null;

    if (container.type === 'row' && !container.sectionIds.length &&
        (props.emptyRowPages[containerId] ?? 1) !== resumePageNumber) return null;
    visibleContainers.add(containerId);

    return (
      <Container
        key={container.id}
        sectionPreview={props.sectionPreview}
        container={container}
        presentation={presentation.containersById[containerId]}
        sectionPresentations={presentation.sectionsById}
        sectionsById={sectionsById}
        onStartResize={startResize}
        containerPreviewWidths={previewWidths}
        rightContainerId={isContinuationTarget ? null : resolvedLayout.resizeNeighborsByContainerId[containerId]}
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
          data-resume-paper
          id="editorPage"
        >
          {resumeContainers}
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
