import React, { useState } from 'react';

import { createEditor } from 'slate';
import { withHistory } from 'slate-history';
import { Slate, Editable, withReact } from 'slate-react';

import { useHotKeys } from '@/hooks/useHotKeys.js';
import { withLists } from '@/features/Slate/helpers/withLists';

import RenderElement from '@/features/Slate/RenderElement.jsx';
import Leaf from '@/features/Slate/renderLeaf.jsx';

import ProfileFieldToolbar from './ProfileFieldToolbar';

import styles from './ProfileSlateField.module.css';

const renderElement = (props) => (
    <RenderElement {...props} type={props.element.type} />
);

const renderLeaf = (props) => (
    <Leaf {...props} isProfileField />
);

export default function ProfileSlateField({ field, value, onFieldChange }) {
    const [editor] = useState(() => {
        const editor = withReact(withHistory(withLists(createEditor())));
        // Keep pasted content plain until the profile supports rich formatting.
        editor.insertData = editor.insertTextData;
        return editor;
    });
    const handleKeyDown = useHotKeys('profile', { editor });
    const [initialValue] = useState(() => value.length
        ? structuredClone(value)
        : [{ type: 'paragraph', children: [{ text: '' }] }]
    );

    return (
        <div className={styles.profileSlateFieldContainer}>
            <Slate
                editor={editor}
                initialValue={initialValue}
                onValueChange={(nextValue) => onFieldChange(field, nextValue)}
            >
            <ProfileFieldToolbar field={field} />
                <Editable
                    onKeyDown={handleKeyDown}
                    aria-labelledby={`profile-field-${field.id}`}
                    className={styles.editor}
                    placeholder={field.label}
                    renderElement={renderElement}
                    renderLeaf={renderLeaf}
                />
            </Slate>
        </div>
    );
}
