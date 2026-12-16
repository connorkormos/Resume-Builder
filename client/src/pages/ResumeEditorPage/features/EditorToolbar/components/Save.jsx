import { useState } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { saveResumeToApi } from "@/services/resumeServices";

import { PiFloppyDiskFill } from "react-icons/pi";

import styles from "../Toolbar.module.css";

export default function Save({ isMobile }) {
  const resume = useSelector((state) => state.resume.present);

  const [notice, setNotice] = useState(null);

  const saveResume = async (event) => {
    const toolbar = event.currentTarget.closest(`.${styles.toolbarContainer}`);
    const resumeIsSaved = await saveResumeToApi(resume);
    if (!resumeIsSaved) return;

    setNotice(previous => ({ toolbar, key: (previous?.key ?? 0) + 1 }));
  };

  return (
    <>
      <button
        data-toolbar-label="Save Resume"
        className={`buttonMain ${styles.saveCopyButton}`}
        onClick={saveResume}
      >
        <PiFloppyDiskFill style={{ scale: 1.2 }} />
      </button>
      {notice && createPortal(
        <div
          role="status"
          className={styles.saveNotice}
          onAnimationEnd={() => setNotice(null)}
        >
          Resume Saved Successfully!
        </div>,
        notice.toolbar,
        notice.key,
      )}
    </>
  );
}
