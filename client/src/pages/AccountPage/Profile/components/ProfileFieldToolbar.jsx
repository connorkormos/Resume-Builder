import React, { useState } from "react";

import { useSlate } from 'slate-react';

import Links from '@/pages/ResumeEditorPage/features/TextFormatting/Links';

import { toggleMark, isMarkActive } from '@/features/Slate/helpers/marks.js';
import { isBlockActive } from "@/features/Slate/helpers/blocks";
import { toggleList } from "@/features/Slate/helpers/listBehavior";

import { MdFormatListBulleted } from "react-icons/md";
import { BiRightIndent, BiLeftIndent } from "react-icons/bi";

import styles from './ProfileSlateField.module.css';

export default function ProfileFieldToolbar({ field }) {
    const editor = useSlate();

    return (
        <div className={styles.profileFieldToolbarContainer}>
            <span id={`profile-field-${field.id}`} className={styles.profileFieldLabel}>{field.label}:</span>
            <div className={styles.profileFieldToolbarWrapper}>
                <div className={styles.toolbarButtonGroup}>
                    <button
                        type="button"
                        className={styles.toolbarButton}
                        aria-label="Bold"
                        aria-pressed={isMarkActive(editor, 'bold')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'bold')}
                    >
                        <strong>B</strong>
                    </button>
                    <button
                        type="button"
                        className={styles.toolbarButton}
                        aria-label="Italic"
                        aria-pressed={isMarkActive(editor, 'italic')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'italic')}
                    >
                        <em>I</em>
                    </button>
                    <button
                        type="button"
                        className={styles.toolbarButton}
                        aria-label="Underline"
                        aria-pressed={isMarkActive(editor, 'underline')}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleMark(editor, 'underline')}
                    >
                        <u>U</u>
                    </button>
                </div>
                <div className={styles.profileFieldButtonGroupSpacer}></div>
                <div className={styles.toolbarButtonGroup}>
                    <button
                        type='button'
                        className={styles.toolbarButton}
                        aria-label="Bulleted List"
                        aria-pressed={isBlockActive(editor, "unordered-list")}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleList(editor, "unordered-list")}
                    >
                        <MdFormatListBulleted />
                    </button>
                    <button
                        type='button'
                        className={styles.toolbarButton}
                        aria-label="Increase Indent"
                    >
                        <BiRightIndent />
                    </button>
                    <button
                        type='button'
                        className={styles.toolbarButton}
                        aria-label="Decrease Indent"
                    >
                        <BiLeftIndent />
                    </button>
                </div>
                <div className={styles.profileFieldButtonGroupSpacer}></div>
                <Links editor={editor} styles={styles} />
            </div>
        </div>
    )
}