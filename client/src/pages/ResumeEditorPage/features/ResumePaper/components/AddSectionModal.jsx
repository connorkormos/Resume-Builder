import React from "react";
import { useSelector } from "react-redux";
import useSectionDefinitions from "../../../hooks/useSectionDefinitions";
import useContainerSections from "../../../hooks/useContainerSections";
import styles from "./AddSectionModal.module.css";

export default function AddSectionModal({ container, show, onClose }) {

    const reduxSectionsById = useSelector(state => state.resume.present.sections.byId);
    const reduxContainer = useSelector(state => state.resume.present.containers.byId[container.id]);
    const definitions = useSectionDefinitions();
    const { availableSections, addSectionToContainer, isAdding } = useContainerSections(container, definitions);

    const containerSections = reduxContainer.sectionIds
        .map(id => reduxSectionsById[id])
        .filter(Boolean);

    const addAndClose = async (type) => {
        await addSectionToContainer(type);
        onClose();
    };

    if (!show) return null;

    return (
        <>
            <div className={styles.addSectionModalContainer}>
                <button className={styles.closeButton} onClick={onClose}><span>X</span></button>
                <div className={styles.addSectionModalContent}>
                    {containerSections.length > 0 && (

                        <div className={styles.addSectionToContainerColumn}>
                            <h3>Add Subsections</h3>
                            {containerSections.map(section => (
                                <button
                                    key={section.id}
                                    className={styles.addSectionToContainerButton}
                                    disabled={isAdding}
                                    onClick={() => addAndClose(section.type)}

                                >
                                    + {section.label}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className={styles.addSectionToContainerColumn}>
                        <h3>Add New Section</h3>
                        {availableSections.map(section => (
                            <button
                                key={section.type}
                                className={styles.addSectionToContainerButton}
                                disabled={isAdding}
                                onClick={() => addAndClose(section.type)}
                            >
                                + {section.label}
                            </button>
                        ))}
                        {availableSections.length === 0 && (
                            <p>All section types are already in use.</p>
                        )}
                        {/* <button className={styles.addSectionToContainerButton}> */}
                        {/* + New Section */}
                        {/* </button> */}
                    </div>
                </div>
            </div>
        </>
    );
}
