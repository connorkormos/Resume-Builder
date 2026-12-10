import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useElementRect } from "@/hooks/useElementRect";
import { createPortal } from "react-dom";

import { MdClose } from "react-icons/md";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import useSectionDefinitions from "../../hooks/useSectionDefinitions";
import ContainerSettings from "./ContainerSettings";
import SectionSettings from "./SectionSettings";

import styles from "./SettingsModal.module.css";

const SettingsModal = ({
  isSettingsModalOpen,
  setIsSettingsModalOpen,
  paperRef,
  toolbarRect,
  handleAddSubsection,
  emptyContainerId,
  triggerRef,
}) => {
  const definitions = useSectionDefinitions();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const anchorRef = useRef(null);
  const modalRef = useRef(null);
  const portalTarget = document.getElementById("resume-editor") ?? document.body;
  const paperRect = useElementRect(paperRef);

  useEffect(() => {
    if (!isSettingsModalOpen) return;

    const handleOutsideClick = (event) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target) &&
        !triggerRef?.current?.contains(event.target)
      ) {
        setIsSettingsModalOpen(false);
      }
    };

    // Capture clicks before toolbar or editor handlers can stop propagation.
    document.addEventListener("click", handleOutsideClick, true);
    return () => {
      document.removeEventListener("click", handleOutsideClick, true);
    };
  }, [isSettingsModalOpen, setIsSettingsModalOpen, triggerRef]);

  useLayoutEffect(() => {
    const modal = modalRef.current;
    if (!isSettingsModalOpen || isMobile || !modal || !paperRect) return;

    const updatePosition = () => {
      const gap = 16;
      const { clientWidth, clientHeight } = document.documentElement;
      const toolbarBottom = toolbarRect?.bottom ?? 0;
      const left = paperRect.right + gap;
      const top = paperRect.top <= toolbarBottom ? toolbarBottom + gap : paperRect.top;
      const availableWidth = Math.max(0, clientWidth - left - gap);
      const maxHeight = Math.max(0, clientHeight - top - gap);

      modal.style.setProperty("--settings-left", `${left}px`);
      modal.style.setProperty("--settings-available-width", `${availableWidth}px`);
      modal.style.setProperty("--settings-top", `${top}px`);
      modal.style.setProperty("--settings-max-height", `${maxHeight}px`);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [isSettingsModalOpen, portalTarget, isMobile, paperRect, toolbarRect]);

  return (
    <>
      {/* Keep the section-relative anchor while the modal escapes paper stacking contexts. */}
      <span
        ref={anchorRef}
        className={styles.settingsModalAnchor}
        aria-hidden="true"
        data-section-dnd-exclude="true"
      />
      {createPortal(
        <>
          <div
            data-section-dnd-exclude="true"
            className={styles.settingsModalOverlayDiv}
            style={{ display: isSettingsModalOpen ? "block" : "none" }}
          />
          <div
            data-section-dnd-exclude="true"
            className={styles.settingsModalContainerDiv}
            ref={modalRef}
          >
            <MdClose
              className={styles.closeSettingsModalButton}
              onClick={() => setIsSettingsModalOpen(false)}
            />
            
            <div className={styles.settingsModalScrollArea}>
              <div className={styles.settingsModalScrollArea}>
                <ContainerSettings containerId={emptyContainerId} definitions={definitions} />
                {emptyContainerId == null && (
                  <SectionSettings definitions={definitions} handleAddSubsection={handleAddSubsection} />
                )}
              </div>
            </div>
          </div>
        </>,
        portalTarget,
      )}
    </>
  );
};

export default SettingsModal;
