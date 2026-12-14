import React, { useRef, useState } from "react";
import { DragDropProvider, KeyboardSensor, PointerSensor } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { PointerActivationConstraints } from "@dnd-kit/dom";
import { useDispatch, useSelector } from "react-redux";
import { MdDragIndicator, MdExpandMore, MdExpandLess } from "react-icons/md";

import { addFieldToApi, deleteSubsectionFromApi } from "@/services/resumeServices.js";
import { addField, deleteSubsection, dndReorderFields } from "@/store/resumeSlice.js";
import FieldSettings from "./FieldSettings.jsx";
import styles from "./SettingsModal.module.css";

const settingsSensors = [
  PointerSensor.configure({
    preventActivation: () => false,
    activationConstraints: () => [new PointerActivationConstraints.Distance({ value: 5 })],
  }),
  KeyboardSensor,
];

export default function SubsectionSettings({ subsection, index, sectionTitle, sectionType, defaultLabels, gridColumnsInput }) {
  const dispatch = useDispatch();
  const [subsectionIsOpen, setSubsectionIsOpen] = useState(false);
  const { ref, handleRef } = useSortable({ id: subsection.id, index, sensors: settingsSensors });
  const didDrag = useRef(false);
  const ExpandIcon = subsectionIsOpen ? MdExpandLess : MdExpandMore;

  const fields = useSelector(state => state.resume.present.fields.byId);
  const usedLabels = new Set(subsection.fieldIds.map(id => fields[id]?.label));
  const missingLabels = defaultLabels?.filter(label => label !== "Custom Field" && !usedLabels.has(label));
  const [isAddingField, setIsAddingField] = useState(false);

  const handleAddField = async (label) => {
    setIsAddingField(true);
    try {
      const fieldData = await addFieldToApi(subsection.id, label);
      if (fieldData) dispatch(addField({ fieldData }));
    } finally {
      setIsAddingField(false);
    }
  };

  const handleFieldDrop = ({ canceled, operation }) => {
    const { source, target } = operation;
    if (canceled || !source || !target) return;

    const toFieldId = subsection.fieldIds[source.index];
    if (toFieldId == null || source.id === toFieldId) return;

    dispatch(dndReorderFields({
      subsectionId: subsection.id,
      fromFieldId: source.id,
      toFieldId,
    }));
  };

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
    <div ref={ref} className={styles.subsectionContainerDiv}>
      <p ref={handleRef} className={styles.subsectionSettingsHeader} tabIndex={0} aria-label={`Reorder subsection ${index + 1}`}>
        <MdDragIndicator aria-hidden="true" />
        Subsection {index + 1}
        <button
          type="button"
          aria-label={`${subsectionIsOpen ? "Collapse" : "Expand"} subsection ${index + 1}`}
          aria-expanded={subsectionIsOpen}
          onClick={() => setSubsectionIsOpen(open => !open)}
        >
          <ExpandIcon aria-hidden="true" />
        </button>
      </p>
      {subsectionIsOpen && (
        <>
          <DragDropProvider
            sensors={settingsSensors}
            onDragStart={() => { didDrag.current = true; }}
            onDragEnd={handleFieldDrop}
          >
            <div
              onPointerDownCapture={() => { didDrag.current = false; }}
              onClickCapture={(event) => {
                if (didDrag.current && event.detail > 0) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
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
          </DragDropProvider>
          <div className={styles.subsectionSettingsRowWrapper}>
            {missingLabels?.length ? (
              <select
                className={styles.addButton}
                aria-label={`Add field to subsection ${index + 1}`}
                disabled={isAddingField}
                value=""
                onChange={event => handleAddField(event.target.value === "custom" ? undefined : event.target.value)}
              >
                <option value="" disabled>+ Add Field</option>
                {missingLabels.map(label => <option key={label}>{label}</option>)}
                <option value="custom">{sectionType === "skills" ? "Add another skill" : "Custom Field"}</option>
              </select>
            ) : (
              <button type="button" className={styles.addButton} disabled={!missingLabels || isAddingField} onClick={() => handleAddField()}>
                {sectionType === "skills" ? "+ Add another skill" : "+ Add Field"}
              </button>
            )}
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
