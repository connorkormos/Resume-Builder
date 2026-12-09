import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FaPlus } from "react-icons/fa6";
import { MdBorderAll, MdArrowDropDown } from "react-icons/md";

import { setResume } from '@/store/resumeSlice';

import { addContainerToApi } from '@/services/resumeServices';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import TextFormatDropdown from '../../TextFormatting/shared/TextFormatDropdown';

import styles from '../Toolbar.module.css';

export default function AddContainer() {
    const isMobile = useMediaQuery('(max-width: 768px)');

    const reduxResume = useSelector(state => state.resume.present);
    const dispatch = useDispatch();

    const [showContainerDropdown, setShowContainerDropdown] = useState(false);

    const handleAddContainer = async (type) => {
        if (reduxResume.containers.allIds.length >= 10) {
            alert('Resumes cannot have more than 10 containers.');
            return;
        }

        const updatedResume = await addContainerToApi(reduxResume, type);
        if (updatedResume) dispatch(setResume(updatedResume));
    };

    const dropdownOptions = [
        {
            value: 'row',
            styling: { display: "flex", flexDirection: "column", gap: "0.5rem", width: 'max-content' },
            elements: [
                <button
                    // data-toolbar-label="Add Row"
                    onClick={() => handleAddContainer('row')}
                    className="buttonMain"
                    style={{ width: '100%' }}
                >
                    Add Row
                </button>,
                <button
                    // data-toolbar-label="Add Column"
                    onClick={() => handleAddContainer('column')}
                    className="buttonMain"
                    style={{ width: '100%' }}
                >
                    Add Column
                </button>
            ]
        },
        // {
        //     value: 'column',
        //     elements: [
        //     ]
        // }
    ];

    return (
        // <div data-toolbar-label="Add Container">
        <div style={{ width: 'max-content', height: 'max-content', display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <button
                data-toolbar-label="Add Container"
                // aria-label="Add Container"
                data-id="open-close-dropdown-button"
                aria-expanded={showContainerDropdown}
                className={`buttonMain ${styles.containerButton}`}
                onClick={() => setShowContainerDropdown(!showContainerDropdown)}
            >
                <FaPlus style={{ scale: "1.1" }} />
                <MdArrowDropDown style={{ marginRight: "-0.5rem" }} />
            </button>
            {showContainerDropdown && (
                <TextFormatDropdown
                    isOpen={showContainerDropdown}
                    setIsOpen={setShowContainerDropdown}
                    dropdownOptions={dropdownOptions}
                />
            )}
        </div>
    );
};