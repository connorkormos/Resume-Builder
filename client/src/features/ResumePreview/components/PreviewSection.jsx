import SectionBorder from "@/pages/ResumeEditorPage/features/ResumePaper/components/SectionBorder";
import RichText from "./RichText";
import PreviewSubsection from "./PreviewSubsection";

export default function PreviewSection({
  section,
  container,
  resume,
  presentation,
}) {
  const layout = resume.layout;
  const styling = {
    resumeStyling: resume.styling,
    containerStyling: container.styling,
    sectionStyling: section.styling,
  };
  const subsections = section.subsectionIds
    .map((id) => resume.subsections.byId[id])
    .filter(Boolean);
  const side = section.layout?.heading?.side ?? "top";
  const isSideHeading = side === "left" || side === "right";
  const headingGap = layout.gap?.header || "0rem";
  const headingFirst = side === "top" || side === "left";
  const gapMargin = {
    top: "marginBottom", bottom: "marginTop",
    left: "marginRight", right: "marginLeft",
  }[side];
  const heading = section.showHeading !== false && section.value && (
    <div
      data-section-heading={section.id}
      data-heading-container-id={section.containerId}
      data-heading-side={side}
      data-heading-share-width={container.type === "column"}
      style={{
        [gapMargin]: isSideHeading ? `calc(${headingGap} * 2)` : headingGap,
        ...(isSideHeading && {
          flex: "0 0 auto", width: "var(--section-heading-width, auto)",
          alignSelf: section.layout?.heading?.alignment ?? "flex-start",
        }),
      }}
    >
      <RichText value={section.value} styling={styling} gap={layout.gap} noWrap={isSideHeading} />
    </div>
  );
  return (
    <div style={presentation.style} data-section-id={section.id}>
      <div style={isSideHeading ? { display: "flex", alignItems: "flex-start" } : undefined}>
        {headingFirst && heading}
        <div data-section-content style={isSideHeading ? { flex: "1 1 0", minWidth: 0 } : undefined}>
          {subsections.map((subsection, index) => (
            <PreviewSubsection
              key={subsection.id}
              subsection={subsection}
              section={section}
              resume={resume}
              styling={styling}
              isLast={index === subsections.length - 1}
            />
          ))}
        </div>
        {!headingFirst && heading}
      </div>
      {["top", "bottom", "left", "right"].map(
        (side) =>
          section.styling?.border?.[side] && (
            <SectionBorder
              key={side}
              sectionBorder={section.styling.border[side]}
              borderSide={side}
            />
          ),
      )}
    </div>
  );
}
