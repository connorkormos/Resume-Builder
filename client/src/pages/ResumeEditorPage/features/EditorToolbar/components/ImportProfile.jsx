import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdArrowDropDown } from 'react-icons/md';
import TextFormatDropdown from '../../TextFormatting/shared/TextFormatDropdown';

import { useSelector, useDispatch } from 'react-redux';

import { updateField } from "@/store/resumeSlice";
import { updateProfile } from "@/store/userSlice";

import { getUserProfile } from '@/services/profileServices';
import { matchProfileFields, replaceResumeFieldValue } from '../helpers/importProfileHelpers';
import ImportProfileModal from './ImportProfileModal';

export default function ImportProfile() {

    const dispatch = useDispatch();
    const profiles = useSelector((state) => state.user.profiles) ?? [];
    const [dropdownIsOpen, setDropdownIsOpen] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [importError, setImportError] = useState('');
    const importRequest = useRef(0);
    const reduxResume = useSelector((state) => state.resume.present);

    const [unmatchedFields, setUnmatchedFields] = useState([]);
    const [showUnmatchedFieldsModal, setShowUnmatchedFieldsModal] = useState(false);
    const [manualMatchSessionId, setManualMatchSessionId] = useState(null);

    useEffect(() => () => {
        importRequest.current += 1;
    }, []);

    const importProfileSections = (profileSections) => {
        const { matchedFields, unmatchedProfileFields } = matchProfileFields(profileSections, reduxResume);
        const historyGroup = `profile-import:${crypto.randomUUID()}`;
        for (const { resumeField, profileField } of matchedFields) {
            const value = replaceResumeFieldValue(resumeField.value, profileField);
            dispatch({ ...updateField({ id: resumeField.id, value }), meta: { historyGroup } });
        }

        setUnmatchedFields(unmatchedProfileFields);
        setShowUnmatchedFieldsModal(unmatchedProfileFields.length > 0);
        if (unmatchedProfileFields.length > 0) {
            setManualMatchSessionId(crypto.randomUUID());
        }
    }

    const handleProfileSelect = async (profileId) => {
        if (!profileId || isImporting) return;
        const requestId = ++importRequest.current;
        setDropdownIsOpen(false);
        setIsImporting(true);
        setImportError('');
        try {
            const profile = await getUserProfile(profileId);
            if (requestId !== importRequest.current) return;
            if (!profile || !Array.isArray(profile.sections)) {
                setImportError('Unable to import this profile. Please try again.');
                return;
            }
            dispatch(updateProfile(profile));
            importProfileSections(profile.sections);
        } catch {
            if (requestId === importRequest.current) {
                setImportError('Unable to import this profile. Please try again.');
            }
        } finally {
            if (requestId === importRequest.current) {
                setIsImporting(false);
            }
        }
    };

    if (profiles.length === 0) {
        return <Link className="buttonMain" to="/account/profile/create">Create a Profile</Link>;
    }

    return (
        <>
            <div onKeyDown={(event) => {
                if (event.key === 'Escape') setDropdownIsOpen(false);
            }}>
                <button
                    type="button"
                    className="buttonMain"
                    data-id="open-close-dropdown-button"
                    aria-expanded={dropdownIsOpen}
                    onClick={() => setDropdownIsOpen(!dropdownIsOpen)}
                    disabled={isImporting}
                    aria-busy={isImporting}
                >
                    {isImporting ? 'Importing…' : 'Import Profile'}
                    <MdArrowDropDown style={{ marginLeft: '0.25rem', marginRight: '-0.25rem' }} />
                </button>
                {dropdownIsOpen && (
                    <TextFormatDropdown
                        isOpen={dropdownIsOpen}
                        setIsOpen={setDropdownIsOpen}
                        wrapperStyling={{ flexDirection: 'column', width: 'max-content' }}
                        containerStyling={{ maxHeight: '20rem', overflowY: 'auto' }}
                        dropdownOptions={profiles.map((profile) => (
                            <button
                                key={profile.id}
                                type="button"
                                className="buttonMain"
                                style={{ width: '100%', justifyContent: 'flex-start' }}
                                onClick={() => handleProfileSelect(profile.id)}
                            >
                                {profile.title || 'Untitled Profile'}
                            </button>
                        ))}
                    />
                )}
                {importError && <span role="alert">{importError}</span>}
            </div>
            {showUnmatchedFieldsModal && (
                <ImportProfileModal
                    key={`${reduxResume.id}:${manualMatchSessionId}`}
                    sessionId={manualMatchSessionId}
                    unmatchedFields={unmatchedFields}
                    onClose={() => setShowUnmatchedFieldsModal(false)}
                />
            )}
        </>
    );
}
