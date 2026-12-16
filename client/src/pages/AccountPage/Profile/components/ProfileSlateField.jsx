import React, { useMemo, useState, useCallback } from 'react';
import RenderElement from '@/features/Slate/RenderElement.jsx';
import Leaf from '@/features/Slate/renderLeaf.jsx';

import { createEditor } from 'slate';
import { Slate, Editable, withReact } from 'slate-react';

import styles from './ProfileSlateField.module.css';


const renderElement = (props) => (
    <RenderElement {...props} type={props.element.type} />
);

const renderLeaf = (props) => (
    <Leaf {...props} isProfileField />
);

export default function ProfileSlateField({ field }) {
    const editor = useMemo(() => withReact(createEditor()), []);

    const initialValue = [
        {
            type: 'paragraph',
            children: [{ text: '' }],
        },
    ];

    const [value, setValue] = useState(initialValue);

    return (
        <div className={styles.profileSlateFieldContainer}>
            <Slate
                editor={editor}
                initialValue={initialValue}
                onChange={(nextValue) => setValue(nextValue)}
            >
                <Editable
                    placeholder={field?.label ?? "Enter some rich text..."}
                    renderElement={renderElement}
                    renderLeaf={renderLeaf}
                // renderElement={({ attributes, children, element }) => {
                //     switch (element.type) {
                //         case 'code':
                //             return (
                //                 <pre {...attributes}>
                //                     <code>{children}</code>
                //                 </pre>
                //             );
                //         default:
                //             return <p {...attributes}>{children}</p>;
                //     }
                // }}
                // renderLeaf={({ attributes, children, leaf }) => {
                //     let content = children;
                //     if (leaf.bold) content = <strong>{content}</strong>;
                //     if (leaf.italic) content = <em>{content}</em>;
                //     return <span {...attributes}>{content}</span>;
                // }}
                />
            </Slate>
        </div>
    );
}
