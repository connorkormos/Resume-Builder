import React, { useEffect, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { useDispatch, useSelector } from "react-redux";
import SubsectionSettings from "./SubsectionSettings.jsx";

import { updateSection, setSectionWidth, deleteSection, dndReorderSubsections } from "@/store/resumeSlice.js";
import { resolveContentWidths, getColumnWidthLimits } from "@/utils/resumeLayout.js";


import styles from "./SettingsModal.module.css";

const SectionSettings = ({ handleAddSubsection, definitions }) => {
  const dispatch = useDispatch();
  const [isAddingSubsection, setIsAddingSubsection] = useState(false);
  const [widthDraft, setWidthDraft] = useState(null);

  const activeSectionIds = useSelector((state) => state.resume.present.activeSectionIds);
  const section = useSelector(
    (state) => state.resume.present.sections.byId[activeSectionIds?.[0]],
  );
  const subsectionsById = useSelector((state) => state.resume.present.subsections.byId);
  const sectionsById = useSelector((state) => state.resume.present.sections.byId);
  const container = useSelector((state) => state.resume.present.containers.byId[section?.containerId]);
  const sectionId = section?.id;
  const sectionDisplay = section?.layout?.display;

  useEffect(() => {
    if (sectionId == null || sectionDisplay === "grid") return;
    dispatch(updateSection({
      id: sectionId,
      layout: { display: "grid", grid: { columns: 1 } },
    }));
  }, [dispatch, sectionId, sectionDisplay]);

  if (!section) {
    return null;
  }

  const isRow = container?.type === 'row';
  const sectionIds = container?.sectionIds.filter(id => sectionsById[id]) ?? [];
  const widths = isRow ? resolveContentWidths(sectionsById, sectionIds) : {};
  const widthLimits = isRow
    ? getColumnWidthLimits({ trackIds: sectionIds, widthsById: widths }, section.id)
    : null;
  const widthInput = widthDraft?.sectionId === section.id && widthDraft?.containerId === container?.id
    ? widthDraft.value : null;

  const addSubsection = async () => {
    setIsAddingSubsection(true);
    try {
      await handleAddSubsection(section.id);
    } finally {
      setIsAddingSubsection(false);
    }
  };

  const hideOrShowHeading = () => {
    const newShowHeadingValue = !section.showHeading;
    dispatch(
      updateSection({
        id: section.id,
        showHeading: newShowHeadingValue,
      }),
    );
  };

  const gridColumnsInput = section.layout?.display === "grid"
    ? section.layout?.grid?.columns ?? 1
    : 1;

  const updateColumnCount = (newColumnCount) => {
    if (newColumnCount < 1) return;
    dispatch(
      updateSection({
        id: section.id,
        layout: {
          grid: {
            columns: newColumnCount,
          },
        },
      }),
    );
  };

  const updateHeadingPlacement = (newPlacement) => {
    if (newPlacement === (section.layout?.heading?.side ?? "top")) return;

    // Set alignment only when placement changes; later text formatting stays independent.
    const textAlign = newPlacement === "left" || newPlacement === "right"
      ? newPlacement
      : "center";
    dispatch(
      updateSection({
        id: section.id,
        value: section.value?.map(block => ({ ...block, textAlign })),
        layout: {
          heading: {
            side: newPlacement
          }
        },
      }),
    );
  };

  const updateHeadingAlignment = (newAlignment) => {
    if (newAlignment === (section.layout?.heading?.alignment ?? "flex-start")) return;
    dispatch(
      updateSection({
        id: section.id,
        layout: {
          heading: {
            alignment: newAlignment
          }
        },
      }),
    );
  };

  const handleSubsectionDrop = ({ canceled, operation }) => {
    const { source, target } = operation;
    if (canceled || !source || !target) return;

    const toSubsectionId = section.subsectionIds[source.index];
    if (toSubsectionId == null || source.id === toSubsectionId) return;

    dispatch(dndReorderSubsections({ fromSubsectionId: source.id, toSubsectionId }));
  };

  return (
    <div className={styles.settingsModalWrapper}>
      <h2 className={styles.settingsModalHeader}>{section.label} Section Settings:</h2>
      {widthLimits && (
        <form
          className={styles.settingsModalRow}
          onSubmit={event => {
            event.preventDefault();
            const value = Number(widthInput ?? widths[section.id]);
            if (!Number.isFinite(value) || value < widthLimits.min || value > widthLimits.max) return;
            dispatch(setSectionWidth({ id: section.id, value }));
            setWidthDraft(null);
          }}
        >
          <label className={styles.settingsModalLabel} htmlFor={`section-width-${section.id}`}>Width</label>
          <input
            className={`${styles.settingsModalWidthInput} inputMain`}
            id={`section-width-${section.id}`}
            type="number"
            min={widthLimits.min}
            max={widthLimits.max}
            step="any"
            required
            value={widthInput ?? widths[section.id]}
            onChange={event => setWidthDraft({ sectionId: section.id, containerId: container.id, value: event.target.value })}
          />
          <span className={styles.percentSpan}>%</span>
          <button type="submit" className="buttonMain">Apply</button>
        </form>
      )}
      <div className={styles.settingsModalGroup}>
        <label className={styles.settingsModalRow} htmlFor="hideOrShowHeading">
          Show {section.label} Heading:
          <input
            id="hideOrShowHeading"
            type="checkbox"
            checked={section.showHeading}
            onChange={() => hideOrShowHeading()}
          />
        </label>
        {section.showHeading === true && (
          <div className={styles.sectionHeadingLayoutDropdownsWrapper}>
            <label className={styles.sectionHeadingLayoutRow} htmlFor="sectionHeadingPlacement">
              Heading Placement:
              <select
                id="sectionHeadingPlacement"
                className="inputMain"
                value={section.layout?.heading?.side ?? "top"}
                onChange={(e) => updateHeadingPlacement(e.target.value)}
              >
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </label>
            {(section.layout?.heading?.side === 'left' || section.layout?.heading?.side === 'right') && (
              <label className={styles.sectionHeadingLayoutRow} htmlFor="sectionHeadingAlignment">
                Heading Alignment:
                <select
                  id="sectionHeadingAlignment"
                  className="inputMain"
                  value={section.layout?.heading?.alignment ?? "flex-start"}
                  onChange={(e) => updateHeadingAlignment(e.target.value)}
                >
                  <option value="flex-start">Top</option>
                  <option value="center">Middle</option>
                  <option value="flex-end">Bottom</option>
                </select>
              </label>
            )}
          </div>
        )}
      </div>
      <div className={styles.settingsModalGroup}>
        <h3>Advanced Orientation:</h3>

        <label htmlFor="flex-direction-select" className={styles.settingsModalRow}>
          Columns Per Subsection:
          <div className={styles.settingsModalRow}>

            <button className="buttonMain" onClick={() => updateColumnCount(gridColumnsInput - 1)}>
              -
            </button>
            <input
              className={`${styles.settingsModalColumnCountInput} inputMain`}
              type="number"
              value={gridColumnsInput}
              onChange={(e) => {
                updateColumnCount(Number(e.target.value));
              }}
            />
            <button className="buttonMain" onClick={() => updateColumnCount(gridColumnsInput + 1)}>
              +
            </button>
          </div>
        </label>
      </div>
      <DragDropProvider onDragEnd={handleSubsectionDrop}>
        <div className={styles.subsectionSettingsWrapper}>
          {section.subsectionIds.map((subsectionId, index) => (
            <SubsectionSettings
              key={subsectionId}
              subsection={subsectionsById[subsectionId]}
              index={index}
              defaultLabels={(definitions?.[section.type] ?? definitions?.custom)?.fields}
              sectionType={section.type}
              sectionTitle={section.title}
              gridColumnsInput={gridColumnsInput}
            />
          ))}
        </div>
      </DragDropProvider>
      <div className={styles.subsectionSettingsRowWrapper}>
        <button
          type="button"
          className={styles.addButton}
          disabled={isAddingSubsection}
          onClick={addSubsection}
        >
          {isAddingSubsection ? "Adding…" : "+ Add Subsection"}
        </button>
      </div>
      <button
        type="button"
        className={styles.settingsModalDeleteButtonMain}
        onClick={() => dispatch(deleteSection(section.id))}
      >
        Delete Section
      </button>
    </div>
  );
};

export default SectionSettings;
