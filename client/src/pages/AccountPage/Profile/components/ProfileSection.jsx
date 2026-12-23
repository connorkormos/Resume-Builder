import React, { useState } from 'react';

import { MdExpandMore } from "react-icons/md";

import { useMediaQuery } from '@/hooks/useMediaQuery';

import ProfileSlateField from './ProfileSlateField';

import styles from '../Profile.module.css';

export default function ProfileSection({ section, saving, fieldChanges = {}, onFieldChange, onAddSubsection, onDeleteSection, onDeleteSubsection, openSections, setOpenSections }) {
    const isMobile = useMediaQuery('(max-width: 768px)');
    const [hasOpened, setHasOpened] = useState(false);

    if (!section) {
        return null;
    }

    const isOpen = openSections.includes(section.id);

    return (
        <div className={styles.profileSectionWrapper}>
            <div className={styles.profileSectionHeader}>
                <h2 className={styles.profileSectionTitle}>{section.label}</h2>
                <span className={styles.toggleSectionButton} type="button" onClick={() => {
                    setHasOpened(true);
                    setOpenSections(isOpen ? [] : [section.id]);
                }}>
                    <MdExpandMore className={styles.toggleShowSectionButton} />
                    {/* {openSections.includes(section.id) ? 'Collapse' : 'Expand'} */}
                </span>
                <button className={styles.deleteSectionButton} type="button" disabled={saving} onClick={() => onDeleteSection(section.id)}>
                    Delete {!isMobile && 'Section'}
                </button>
            </div>
            {/* Keep initialized editors mounted so collapsing preserves their Slate history. */}
            {hasOpened && (section.subsections ?? []).map((subsection, index) => {
                return (
                    <div key={subsection.id} className={styles.profileSubsectionWrapper} hidden={!isOpen}>
                        <div className={styles.profileSubsectionHeader}>
                            <h2>Subsection {index + 1}</h2>
                            {/* <button className={styles.deleteSubsectionButton} type="button" onClick={() => onDeleteSubsection(section.id, subsection.id, index + 1)}>
                                Delete Subsection
                            </button> */}
                        </div>
                        {(subsection.fields ?? []).map((field) => (
                            <ProfileSlateField
                                key={field.id}
                                field={field}
                                value={fieldChanges[field.id]?.value ?? field.value}
                                onFieldChange={onFieldChange}
                            />
                        ))}
                        {/* Render subsection content here */}
                        <>
                            {/* <div className={styles.subsectionButtonsWrapper}> */}
                            <button className={styles.deleteSubsectionButton} type="button" disabled={saving} onClick={() => onDeleteSubsection(section.id, subsection.id, index + 1)}>
                                Delete {!isMobile && 'Subsection'}
                            </button>
                            {/* </div> */}
                        </>
                    </div>
                );
            })}
            {isOpen && (
                <button
                    className={styles.addSubsectionButton}
                    type="button"
                    disabled={saving}
                    onClick={() => onAddSubsection(section.id)}
                >
                    + Add {!isMobile && 'Subsection'}
                </button>
            )}

        </div>
    );
}
