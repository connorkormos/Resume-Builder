import styles from './ProfileSlateField.module.css';

import { useSlate } from 'slate-react';

import { toggleMark, isMarkActive } from '@/features/Slate/helpers/marks.js';

import { FaLink } from "react-icons/fa6";
import { MdFormatListBulleted } from "react-icons/md";
import { BiRightIndent, BiLeftIndent } from "react-icons/bi";

export default function ProfileFieldToolbar({ field }) {

    const editor = useSlate();
    return (
        <div className={styles.profileFieldToolbarContainer}>
            <span id={`profile-field-${field.id}`} className={styles.profileFieldToolbarLabel}>{field.label}:</span>
            <div className={styles.profileFieldToolbarWrapper}>
                <div className={styles.profileFieldToolbarButtonGroup}>
                    <button
                        type="button"
                        className={styles.profileFieldToolbarButton}
                        aria-label="Bold"
                        aria-pressed={isMarkActive(editor, 'bold')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'bold')}
                    >
                        <strong>B</strong>
                    </button>
                    <button
                        type="button"
                        className={styles.profileFieldToolbarButton}
                        aria-label="Italic"
                        aria-pressed={isMarkActive(editor, 'italic')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'italic')}
                    >
                        <em>I</em>
                    </button>
                    <button
                        type="button"
                        className={styles.profileFieldToolbarButton}
                        aria-label="Underline"
                        aria-pressed={isMarkActive(editor, 'underline')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'underline')}
                    >
                        <u>U</u>
                    </button>
                </div>
                <div className={styles.profileFieldButtonGroupSpacer}></div>
                <div className={styles.profileFieldToolbarButtonGroup}>
                    <button className={styles.profileFieldToolbarButton} aria-label="Add Link">
                        <FaLink />
                    </button>
                </div>
                <div className={styles.profileFieldButtonGroupSpacer}></div>
                <div className={styles.profileFieldToolbarButtonGroup}>
                    <button className={styles.profileFieldToolbarButton} aria-label="Bulleted List">
                        <MdFormatListBulleted />
                    </button>
                    <button className={styles.profileFieldToolbarButton} aria-label="Increase Indent">
                        <BiRightIndent />
                    </button>
                    <button className={styles.profileFieldToolbarButton} aria-label="Decrease Indent">
                        <BiLeftIndent />
                    </button>
                </div>
            </div>
        </div>
    )
}