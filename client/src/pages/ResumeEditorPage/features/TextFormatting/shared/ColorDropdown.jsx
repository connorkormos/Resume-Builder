import { useState } from 'react';
import { ReactEditor } from 'slate-react';
import { useSavedSelection } from '@/features/Slate/hooks/useSavedSelection';
import useClickOutside from '@/hooks/useClickOutside';
import { useSelector } from 'react-redux';

import { selectUsedResumeColors } from '@/pages/ResumeEditorPage/features/TextFormatting/helpers/resumeColorSelectors';
import { BASE_COLORS } from '@/lib/baseColors';

import styles from "../TextFormatting.module.css";

const ColorDropdown = ({ editor, currentEditorColor, text=false, handleSetColor, toolbarLabel="" }) => {

  const usedColors = useSelector(selectUsedResumeColors);

  const [isOpen, setIsOpen] = useState(false);
  const { saveSelection, restoreSelection, clearSelection } = useSavedSelection(editor);

  const closeDropdown = () => {
    clearSelection();
    setIsOpen(false);
  };

  const toggleDropdown = () => {
    if (isOpen) return closeDropdown();
    if (editor) saveSelection();
    setIsOpen(true);
  };

  const applyColor = (color) => {
    if (editor && !restoreSelection()) return closeDropdown();
    handleSetColor(color);
    closeDropdown();
    if (editor) ReactEditor.focus(editor);
  };

  const handleCustomColor = (event) => {
    const hex = event.target.value;

    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    applyColor(`rgba(${r}, ${g}, ${b}, 1)`);
  };

  const textFormatButtonStyling = { fontWeight: 'bold', boxShadow: `0 -0.35vh 0 ${currentEditorColor} inset` }

  const dropdownRef = useClickOutside(closeDropdown, isOpen);

  return (
    <div className={styles.colorDropdownContainer}  ref={dropdownRef} data-toolbar-label={toolbarLabel}>
      <button className='buttonMain' style={{...textFormatButtonStyling}} onClick={toggleDropdown}>{text}</button>


      {isOpen && (
        <div className={styles.dropdownPanel}>
          {BASE_COLORS.map((color, index) => (
            <div
              key={index}
              className={styles.colorSwatch}
              style={{ backgroundColor: color }}
              onClick={() => applyColor(color)}
            />
          ))}
          <span className={styles.customColorButton}>Colors In Use</span>
            {usedColors.map((color, index) => (
              <div
                key={index}
                className={styles.colorSwatch}
                style={{ backgroundColor: color }}
                onClick={() => applyColor(color)}
              />
            ))}

          <label className={styles.customColorButton}>
            Custom
            <input
              type="color"
              className={styles.hiddenColorInput}
              onChange={handleCustomColor}
            />
          </label>
        </div>
      )}
    </div>
  );
};

export default ColorDropdown;
