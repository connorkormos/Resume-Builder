import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { editorRegistry } from "@/lib/editorRegistry.js";

import { FaArrowLeft } from "react-icons/fa6";

import RichTextToolbar from "./components/RichTextToolbar.jsx";
import TopBar from "./components/TopBar.jsx";

import styles from "./Toolbar.module.css";

export default function Toolbar({ handlePrint, toolbarRef }) {
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [tooltip, setTooltip] = useState(null);

  const handleToolbarMouseDown = (event) => {
    setTooltip(null);
    if (event.button !== 0 || !document.activeElement?.matches('[data-slate-editor="true"]')) return;

    // The line-height input is inside a button, and portal events also bubble here.
    const control = event.target.closest("button, input, textarea, select");
    if (control?.matches("button:not([data-allow-focus])") && event.currentTarget.contains(control)) {
      event.preventDefault();
    }
  };

  const showTooltip = (event) => {
    const control =
      event.target.closest('button, input, a, [contenteditable="true"]') ??
      event.target.closest('svg');
    // const control = event.target.closest(
    //   'button, input, a, [contenteditable="true"], svg',
    // );
    const label = control?.closest("[data-toolbar-label]")?.dataset
      .toolbarLabel;
    if (!label) {
      setTooltip(null);
      return;
    }
    const rect = control.getBoundingClientRect();
    setTooltip({
      label,
      left: rect.left + rect.width / 2,
      top: rect.bottom + 6,
    });
  };

  const activeEditorId = useSelector(
    (state) => state.resume.present.activeEditorId,
  );
  const editor = editorRegistry.get(activeEditorId);

  return (
    <>
      <div
        ref={toolbarRef}
        className={styles.toolbarContainer}
        onMouseOver={showTooltip}
        onMouseLeave={() => setTooltip(null)}
        onFocus={showTooltip}
        onBlur={() => setTooltip(null)}
        onMouseDown={handleToolbarMouseDown}
        onKeyDown={(event) => event.key === "Escape" && setTooltip(null)}
      >
        {tooltip &&
          createPortal(
            <div
              role="tooltip"
              className={styles.tooltip}
              style={{ left: tooltip.left, top: tooltip.top }}
            >
              {tooltip.label}
            </div>,
            document.body,
          )}
        {!isMobile && (
          <Link to="/" data-toolbar-label="Home" className={styles.homeLink}>
            <FaArrowLeft />
          </Link>
        )}
        <div className={styles.toolbarContent}>
          <TopBar handlePrint={handlePrint} />
          <RichTextToolbar editor={editor} handlePrint={handlePrint} />
        </div>
      </div>
    </>
  );
};
