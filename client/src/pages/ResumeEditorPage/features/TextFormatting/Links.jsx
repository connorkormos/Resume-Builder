import React, { useEffect, useState, useCallback } from "react";
import { Range } from "slate";

import useClickOutside from "@/hooks/useClickOutside";
import { getActiveMark, setLink } from "@/features/Slate/helpers/marks";

import { FaLink, FaPlus } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";

import defaultStyles from "./TextFormatting.module.css";

const Links = ({ editor, activeEditorChildren = editor?.selection, styles = defaultStyles }) => {
  const [linkText, setLinkText] = useState("");
  // The résumé toolbar's activeEditorChildren prop signals updates but contains editor.children.
  const disabled = !editor?.selection || Range.isCollapsed(editor.selection);
  const label = disabled ? "Select Text to Add Link" : "Link";

  const normalizeLink = (value) => {
    const trimmed = value.trim();

    if (!trimmed) return "";

    // Keep http:// or https:// unchanged when provided
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }

    // Defaults URLs to HTTPS if not provided
    return `https://${trimmed}`;
  };

  const [showLinkInput, setShowLinkInput] = useState(false);

  const handleCommitLink = (e) => {
    e.preventDefault();
    const normalizedLinkText = normalizeLink(linkText);
    setLink(editor, normalizedLinkText);
    setLinkText("");
    setShowLinkInput(false);
  };

  const handleRemoveLink = () => {
    setLink(editor, false);
    setLinkText("");
    setShowLinkInput(false);
  };

  const getLink = () => {
    const currentLink = getActiveMark(editor, "link");
    if (currentLink) setLinkText(currentLink);
    else setLinkText("");
  };

  const handleLinkIconClick = () => {
    if (!editor) return;
    getLink();
    setShowLinkInput(!showLinkInput);
  };

  useEffect(() => {
    if (disabled) {
      setShowLinkInput(false);
      return;
    }
    getLink();
  }, [editor, activeEditorChildren, disabled]);

  const closeDropdown = useCallback(() => {
    setShowLinkInput(false);
  }, []);

  const dropdownRef = useClickOutside(closeDropdown, showLinkInput, true);

  return (
    <div className={styles.toolbarButtonGroup} data-toolbar-label={label}>
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-pressed={!!editor && !!getActiveMark(editor, "link")}
        aria-expanded={showLinkInput}
        className={styles.linkButton}
        // className={`buttonMain ${styles.toolbarButton}`}
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleLinkIconClick}
      >
        <FaLink />
      </button>
      {showLinkInput && (
        <div className={styles.linkInputWrapper} ref={dropdownRef}>
          <input
            className={styles.linkInput}
            // className="inputMain"
            value={linkText}
            placeholder="https://www.example.com"
            onChange={(e) => setLinkText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCommitLink(e)}
          />
          <button
            type="button"
            className={styles.linkButton}
            // className="buttonMain"
            onClick={handleCommitLink}
            aria-label="Add link"
            data-toolbar-label="Add link"
          >
            <FaPlus />
          </button>
          <button
            type="button"
            className={styles.linkButton}
            // className="buttonMain"
            onClick={handleRemoveLink}
            aria-label="Remove link"
            data-toolbar-label="Remove link"
          >
            <FaTimes />
          </button>
        </div>
      )}
    </div>
  );
};

export default Links;
