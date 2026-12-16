import {
  getCascadedFontSize,
  getCascadedLineHeight,
} from "@/features/Slate/helpers/leafHelpers";
import React from "react";

import { getFaIcon } from "@/lib/iconLibrary";

const Leaf = ({
  attributes,
  children,
  leaf,
  isProfileField = false,
  resumeStyling = {},
  containerStyling = {},
  sectionStyling = {},
  subsectionStyling = {},
  fieldStyling = {},
}) => {

  const stylingObj = {
    //  display: "inline-block",
    // fontSize: `${fontSize}px`,
    // lineHeight,
    color: leaf.color,
    backgroundColor: leaf.highlightColor,
  };

  if (!isProfileField) {
    const stylingContext = {
      resumeStyling,
      containerStyling,
      sectionStyling,
      subsectionStyling,
      fieldStyling,
      leafStyling: leaf,
    };

    stylingObj.fontSize = `${getCascadedFontSize(stylingContext)}px`;
    stylingObj.lineHeight = getCascadedLineHeight(stylingContext);
  }

  let styledChildren = children;

  if (leaf.bold) {
    styledChildren = <strong>{styledChildren}</strong>;
  }

  if (leaf.italic) {
    styledChildren = <em>{styledChildren}</em>;
  }

  if (leaf.underline) {
    styledChildren = <u>{styledChildren}</u>;
  }

  if (leaf.strikeThrough) {
    styledChildren = <s>{styledChildren}</s>;
  }

  if (leaf.link) {
    stylingObj.cursor = "pointer";
    styledChildren = (
      <a
        target="_blank"
        href={leaf.link}
        style={{
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.25em",
        }}
      >
        {/* <LinkIcon
          aria-hidden='true'
          style={{
            fontSize: '0.9em',
            flexShrink: 0
          }}
        /> */}
        {styledChildren}
      </a>
    );
  }

  //   ! Previous Icon Insertion/Rendering Behavior
  //   if (leaf.icon) {
  //     const Icon = getFaIcon(leaf.icon);

  //     if (!Icon) {
  //       return (
  //         <span {...attributes} style={stylingObj}>
  //           {styledChildren}
  //         </span>
  //       );
  //     }

  //     return (
  //       <span
  //         {...attributes}
  //         style={{ ...stylingObj, display: "inline-flex", alignItems: "center" }}
  //       >
  //         <Icon style={{ fontSize: "1em", marginRight: "0.5em" }} />
  //         {/* {React.createElement(Icon, {
  //           style: { fontSize: '1em', marginRight: '0.5em' },
  //         })} */}
  //         {styledChildren}
  //       </span>
  //     );
  //   }

  return (
    <span {...attributes} style={{ ...stylingObj }}>
      {styledChildren}
      {/* <span id='draggable' style={{position: 'absolute', height: '150%', width: '150%', top: '-25%', left: '-25%', cursor: 'all-scroll'}}></span> */}
    </span>
  );
};

export default Leaf;
