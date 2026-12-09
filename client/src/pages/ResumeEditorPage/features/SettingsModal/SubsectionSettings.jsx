import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { MdExpandMore, MdExpandLess } from "react-icons/md";

import { deleteSubsectionFromApi } from "@/services/resumeServices.js";
import { deleteSubsection } from "@/store/resumeSlice.js";
import FieldSettings from "./FieldSettings.jsx";
import styles from "./SettingsModal.module.css";

export default function SubsectionSettings({ subsection, index, sectionTitle, gridColumnsInput }) {
  const dispatch = useDispatch();
  const [subsectionIsOpen, setSubsectionIsOpen] = useState(false);
  const ExpandIcon = subsectionIsOpen ? MdExpandLess : MdExpandMore;

  const handleDeleteSubsection = async () => {
    if (!confirm(`Are you sure you want to delete the ${sectionTitle} subsection at index ${index}?`)) {
      return;
    }
    const autoSave = false;

    if (autoSave) {
      const subsectionIsDeleted = await deleteSubsectionFromApi(subsection.id);
      if (!subsectionIsDeleted) return;
    }
    dispatch(deleteSubsection(subsection.id));
  };

  return (
    <div className={styles.test}>
      <p className={styles.subsectionSettingsHeader}>
        Subsection {index + 1}
        <ExpandIcon onClick={() => setSubsectionIsOpen(open => !open)} />
      </p>
      {subsectionIsOpen && (
        <>
          <div
            className={styles.fieldGridWrapper}
            style={{ gridTemplateColumns: `repeat(${gridColumnsInput}, 1fr)` }}
          >
            {subsection.fieldIds.map((fieldId, fieldIndex) => (
              <FieldSettings
                key={fieldId}
                index={fieldIndex}
                fieldId={fieldId}
                gridColumnsInput={gridColumnsInput}
              />
            ))}
          </div>
          <div className={styles.subsectionSettingsRowWrapper}>
            <button className={styles.settingsModalDeleteButtonMain} onClick={handleDeleteSubsection}>
              Delete Subsection
            </button>
          </div>
        </>
      )}
    </div>
  );
}
