import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DragDropProvider } from "@dnd-kit/react";
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';
import { ActionCreators as UndoActionCreators } from "redux-undo";

import { dndReorderSections, toggleAllSectionIds, setResume, setActiveEditorId, setActiveSectionId } from '@/store/resumeSlice.js';

import { useElementRect } from '@/hooks/useElementRect.js';
import { useMediaQuery } from '@/hooks/useMediaQuery.js';
import { resolveResumePresentation } from '@/utils/resumePresentation.js';
import { getResumePageCount } from '@/utils/getResumePageCount.js';
import { handleGlobalHotKey } from '@/utils/hotKeys';
import { getResumeFromApi, addContainerToApi } from '@/services/resumeServices';
import { PaddingPreviewContext } from '@/context/PaddingPreviewContext.js';

import { usePrintResume } from './hooks/usePrintResume.js';
import useResumePagination from './features/ResumePaper/hooks/useResumePagination.js';
import usePageBoundaryWarnings from './features/ResumePaper/hooks/usePageBoundaryWarnings.js';
import useSharedHeadingWidths from '@/features/Slate/hooks/useSharedHeadingWidths.js';

import Toolbar from '@/pages/ResumeEditorPage/features/EditorToolbar/Toolbar.jsx';
import Outline from '@/pages/ResumeEditorPage/features/EditorOutline/Outline.jsx';
import NewResumeModal from '@/pages/ResumeEditorPage/features/NewResumeModal/NewResumeModal.jsx';
import ResumePaper from '@/pages/ResumeEditorPage/features/ResumePaper/ResumePaper.jsx';

import styles from './ResumeEditor.module.css';

const ResumeEditorPage = () => {

   const toolbarRef = useRef(null);
   const toolbarRect = useElementRect(toolbarRef);
   useEffect(() => {
      if (!toolbarRect) return;
      console.log(`Toolbar rect: ${Object.entries(toolbarRect).map(([key, value]) => `${key}: ${value}`).join(', ')}`);
   }, [toolbarRect]);
   const location = useLocation();
   const dispatch = useDispatch();
   const { resumeId } = useParams();

   const isMobile = useMediaQuery('(max-width: 768px)');

   const reduxResume = useSelector(state => state.resume.present)

   const showNewResumeModal = location.pathname === '/editor/new';

   const fetchResumeById = useCallback(
      async (resumeId) => {
         const normalizedResumeData = await getResumeFromApi(resumeId);
         if (!normalizedResumeData) {
            return;
         }

         dispatch(setResume(normalizedResumeData));
         dispatch(UndoActionCreators.clearHistory());
      }, [dispatch]);

   useEffect(() => {
      if (resumeId) fetchResumeById(resumeId);
      else fetchResumeById(0)
   }, [resumeId, fetchResumeById])

   useEffect(() => {
      const onGlobalKeyDown = (event) => {
         // Early return for general key presses
         if (!event.ctrlKey && !event.metaKey) return;
         const isSaveShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's';
         const isSelectAllShortcut = (event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'a';

         if (!isSaveShortcut && !isSelectAllShortcut) return;

         // Ctrl + Shift + A: Select All Sections, useDispatch can't be used in the hotKeys.js util
         if (isSelectAllShortcut) {
            event.preventDefault();
            event.stopPropagation();
            dispatch(toggleAllSectionIds());
            return;
         }

         event.preventDefault();
         event.stopPropagation();
         handleGlobalHotKey(reduxResume, event);
      };

      window.addEventListener('keydown', onGlobalKeyDown);

      return () => {
         window.removeEventListener('keydown', onGlobalKeyDown);
      };
   }, [reduxResume]);

   const fullResumeRef = useRef(null);


   const [paddingPreview, setPaddingPreview] = useState(null);

   const handleBackgroundClick = (event) => {
      // The multi-page wrapper also covers empty space beside and between papers.
      if (event.target !== event.currentTarget && event.target !== fullResumeRef.current) return;

      dispatch(setActiveEditorId(null));
      dispatch(setActiveSectionId(null));
   };

   const [emptyRowPages, setEmptyRowPages] = useState({});
   const resumePageCount = Math.max(getResumePageCount(reduxResume), ...Object.values(emptyRowPages));

   const editorPageRefMap = useRef(new Map());

   useSharedHeadingWidths(editorPageRefMap);
   const setPaginationPaused = useResumePagination(editorPageRefMap, setEmptyRowPages);


   const [isDraggingSection, setIsDraggingSection] = useState(false);
   const [sectionPreview, setSectionPreview] = useState(null);

   function previewSectionDrop(event) {
      const { source, target, position } = event.operation;
      if (source?.type !== 'section') return;
      // React renders the shared preview. Keep the sortable plugin from moving the same nodes.
      event.preventDefault();
      if (!target || target.id === source.id) return;
      const { sectionId, fragmentPage } = source.data;
      const { containerId, pageNumber, sectionId: anchorId } = target.data;
      if (anchorId === sectionId) return;
      const destination = reduxResume.containers.byId[containerId];
      const origin = reduxResume.containers.byId[reduxResume.sections.byId[sectionId].containerId];
      if (!destination) return;
      const ids = destination.sectionIds.filter(id => id !== sectionId);
      const axis = destination.type === 'row' ? 'x' : 'y';
      const after = position.current[axis] > target.shape?.center[axis];
      let index = ids.length;
      if (anchorId != null) {
         index = ids.indexOf(anchorId) + Number(after);
      } else {
         // Container padding belongs to this page's slice of the persisted order.
         const boundary = ids.findIndex(id => after
            ? reduxResume.sections.byId[id].pageNumber > pageNumber
            : reduxResume.sections.byId[id].pageNumber >= pageNumber);
         if (boundary >= 0) index = boundary;
      }
      ids.splice(index, 0, sectionId);
      setSectionPreview({
         sectionId, fragmentPage, pageNumber,
         order: { [origin.id]: origin.sectionIds.filter(id => id !== sectionId), [containerId]: ids },
      });
   }

   function finishSectionDrop({ operation, canceled }) {
      if (!canceled && operation.target && sectionPreview) {
         dispatch(dndReorderSections({ dndKitDict: sectionPreview.order }));
      }
      setSectionPreview(null);
      setIsDraggingSection(false);
      setPaginationPaused(false);
   }

   const handlePrint = usePrintResume(reduxResume, fullResumeRef);

   const [dismissedWarnings, setDismissedWarnings] = useState([]);

   const presentation = resolveResumePresentation(reduxResume);
   const boundaryWarnings = usePageBoundaryWarnings(editorPageRefMap);
   const layoutErrors = [...presentation.layout.errors, ...boundaryWarnings];
   const visibleWarnings = layoutErrors.filter(message => !dismissedWarnings.includes(message));

   // Forget dismissals once an issue clears, so a later occurrence can alert again.
   const remainingDismissals = dismissedWarnings.filter(message => layoutErrors.includes(message));
   if (remainingDismissals.length !== dismissedWarnings.length) {
      setDismissedWarnings(remainingDismissals);
   }

   // const handleAddContainer = async (type) => {
   //    if (reduxResume.containers.allIds.length >= 10) {
   //       alert('Resumes cannot have more than 10 containers.');
   //       return;
   //    }

   //    const updatedResume = await addContainerToApi(reduxResume, type);
   //    if (updatedResume) dispatch(setResume(updatedResume));
   // };

   return (
      <div id="resume-editor" className={styles.resumeEditorContainer} onClick={handleBackgroundClick}>
         {visibleWarnings.length > 0 && (
            <p role="alert" className={styles.alertMessage}>
               <span role="alert" className={styles.alertMessageIcon}>⚠️</span>
               {visibleWarnings.join(" ")}
               <span role="alert" className={styles.alertMessageIcon}>⚠️</span>
               <button className={styles.alertMessageCloseButton} onClick={() => setDismissedWarnings([...layoutErrors])}>
                  <span>X</span>
                  {/* ✖ */}
               </button>
            </p>
         )}
         <Toolbar toolbarRef={toolbarRef} handlePrint={() => handlePrint()} />
         <Outline />
         <PaddingPreviewContext.Provider value={{ preview: paddingPreview, setPreview: setPaddingPreview }}>
            <DragDropProvider
               onDragStart={() => {
                  setPaginationPaused(true);
                  setIsDraggingSection(true);
               }}
               onDragOver={previewSectionDrop}
               onDragEnd={finishSectionDrop}
            >
               <div ref={fullResumeRef}>
                  {Array.from({ length: resumePageCount }, (_, index) => {
                     if (!editorPageRefMap.current.has(index)) {
                        editorPageRefMap.current.set(index, React.createRef());
                     }
                     return (
                        <ResumePaper
                           key={index}
                           resumePageNumber={index + 1}
                           editorPageRef={editorPageRefMap.current.get(index)}
                           isDraggingSection={isDraggingSection}
                           sectionPreview={sectionPreview}
                           emptyRowPages={emptyRowPages}
                           toolbarRect={toolbarRect}
                        />
                     );
                  })}
               </div>
            </DragDropProvider>
         </PaddingPreviewContext.Provider>
         {showNewResumeModal &&
            <NewResumeModal />
         }
         {/* {!isMobile && (
            <>
               <div className={styles.addRowButtonWrapper}>
                  <button className={styles.addRowButton} onClick={() => handleAddContainer('row')}>+ Row</button>
               </div>
               <div className={styles.addColumnButtonWrapper}>
                  <button className={styles.addColumnButton} onClick={() => handleAddContainer('column')}>+ Column</button>
               </div>
            </>
         )}
         {isMobile && (
            <div className={styles.addContainerButtonsWrapper}>
               <button className={styles.addRowButton} onClick={() => handleAddContainer('row')}>+ Row</button>
               <button className={styles.addColumnButton} onClick={() => handleAddContainer('column')}>+ Column</button>
            </div>
         )} */}
      </div>
   )
};

export default ResumeEditorPage;
