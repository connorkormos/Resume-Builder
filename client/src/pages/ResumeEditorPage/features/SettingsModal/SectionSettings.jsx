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

  return (
    <div className={styles.settingsModalWrapper}>
      <h2 className={styles.settingsModalHeader}>{section.label} Settings:</h2>
      <div className="flexRow">
        <label className="flexRow" htmlFor="hideOrShowHeading">
          Show Section {section.label} Heading:
          <input
            id="hideOrShowHeading"
            type="checkbox"
            checked={section.showHeading}
            onChange={() => hideOrShowHeading()}
          />
        </label>
      </div>
        <label className="flexRow" htmlFor="sectionHeadingPlacement">
          Section Heading Placement:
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
      <div className="flexColumn">
        <h3>Advanced Orientation:</h3>
        <label htmlFor="flex-direction-select" className="flexRow">
          Columns:
          <button className="buttonMain" onClick={() => updateColumnCount(gridColumnsInput - 1)}>
            -
          </button>
          <input
            className="inputMain"
            type="number"
            value={gridColumnsInput}
            onChange={(e) => {
              updateColumnCount(Number(e.target.value));
            }}
            style={{ width: "3rem" }}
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
