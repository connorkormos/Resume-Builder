import styles from './ProfileSlateField.module.css';
import { FaLink } from "react-icons/fa6";
import { MdFormatListBulleted } from "react-icons/md";
import { BiRightIndent, BiLeftIndent } from "react-icons/bi";

export default function ProfileFieldToolbar({ field }) {
    return (
        <div className={styles.profileFieldToolbarContainer}>
            <span id={`profile-field-${field.id}`} className={styles.profileFieldToolbarLabel}>{field.label}:</span>
            <div className={styles.profileFieldToolbarWrapper}>
                <div className={styles.profileFieldToolbarButtonGroup}>
                    <button className={styles.profileFieldToolbarButton} aria-label="Bold">
                        <strong>B</strong>
                    </button>
                    <button className={styles.profileFieldToolbarButton} aria-label="Italic">
                        <em>I</em>
                    </button>
                    <button className={styles.profileFieldToolbarButton} aria-label="Underline">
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