import React from "react";
import { useDispatch, useSelector } from "react-redux";
import SubsectionSettings from "./SubsectionSettings.jsx.jsx";

import { updateSection } from "@/store/resumeSlice.js";


import styles from "./SettingsModal.module.css";

const SectionSettings = () => {
  const dispatch = useDispatch();

  const activeSectionIds = useSelector((state) => state.resume.present.activeSectionIds);
  const section = useSelector(
    (state) => state.resume.present.sections.byId[activeSectionIds?.[0]],
  );

  if (!section) {
    return null;
  }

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

  return (
    <div className={styles.settingsModalWrapper}>
      <h2 className={styles.settingsModalHeader}>{section.label} Section Settings:</h2>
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

        </label>

      </div>
      <SubsectionSettings section={section} gridColumnsInput={gridColumnsInput} />
    </div>
  );
};

export default SectionSettings;
