import React, { useState } from 'react';
import RenderElement from '@/features/Slate/RenderElement.jsx';
import Leaf from '@/features/Slate/renderLeaf.jsx';

import { createEditor } from 'slate';
import { Slate, Editable, withReact } from 'slate-react';

import styles from './ProfileSlateField.module.css';
import ProfileFieldToolbar from './ProfileFieldToolbar';

const renderElement = (props) => (
    <RenderElement {...props} type={props.element.type} />
);

const renderLeaf = (props) => (
    <Leaf {...props} isProfileField />
);

export default function ProfileSlateField({ field, value, onFieldChange }) {
    const [editor] = useState(() => {
        const editor = withReact(createEditor());
        // Keep pasted content plain until the profile supports rich formatting.
        editor.insertData = editor.insertTextData;
        return editor;
    });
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
