import { useState } from "react";
import { Range } from "slate";
import { ReactEditor } from "slate-react";

import useClickOutside from "@/hooks/useClickOutside";
import { useSavedSelection } from "@/features/Slate/hooks/useSavedSelection";
import { expandLinkSelection, getSelectedLinks } from "@/features/Slate/helpers/linkHelpers";
import { getActiveMark, setLink } from "@/features/Slate/helpers/marks";

import { FaLink, FaPlus } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";

import defaultStyles from "./TextFormatting.module.css";

const Links = ({ editor, styles = defaultStyles }) => {
  const { saveSelection, getSavedSelection, restoreSelection, clearSelection } = useSavedSelection(editor);
  const [dropdown, setDropdown] = useState(null);
  const [linkText, setLinkText] = useState("");
  const showLinkInput = dropdown !== null;
  if (dropdown && (dropdown.editor !== editor || dropdown.children !== editor.children)) {
    setDropdown(null);
  }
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

  const closeDropdown = () => {
    clearSelection();
    setDropdown(null);
  };

  const dropdownRef = useClickOutside(closeDropdown, showLinkInput);

  const handleLinkIconClick = () => {
    if (showLinkInput) return closeDropdown();
    if (disabled) return;
    saveSelection();
    const links = getSelectedLinks(editor);
    setDropdown({ editor, children: editor.children, multipleLinks: links.length > 1 });
    setLinkText(links.length === 1 ? links[0] : "");
  };

  const applyLink = (link) => {
    const selection = getSavedSelection();
    if (!selection) return closeDropdown();

    // Unlink only the highlighted text, even when the selection cuts through a link.
    const target = link ? expandLinkSelection(editor, selection) : selection;
    if (!restoreSelection(target)) return closeDropdown();
    setLink(editor, link);
    closeDropdown();
    ReactEditor.focus(editor);
  };

  const handleCommitLink = (e) => {
    e.preventDefault();
    const url = normalizeLink(linkText);
    if (url) applyLink(url);
  };

  return (
    <div ref={dropdownRef} className={styles.toolbarButtonGroup} data-toolbar-label={label}>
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
        <div className={styles.linkInputWrapper}>
          <input
            className={styles.linkInput}
            // className="inputMain"
            value={linkText}
            placeholder={dropdown.multipleLinks ? "Multiple links selected" : "https://www.example.com"}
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
            onClick={() => applyLink(false)}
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
