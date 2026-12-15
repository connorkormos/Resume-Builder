import { useRef } from 'react';
import useSharedHeadingWidths from '@/features/Slate/hooks/useSharedHeadingWidths.js';
import { resolveResumePresentation } from '@/utils/resumePresentation.js';
import PreviewContainer from './PreviewContainer';

export default function PreviewPaper({ resume }) {
  const paperRef = useRef(null);
  const pageRefMap = useRef(new Map([[0, paperRef]]));
  useSharedHeadingWidths(pageRefMap);

  const presentation = resolveResumePresentation(resume);
  const normalizedResume = { ...resume, layout: presentation.resumeLayout };
  return (
    <div ref={paperRef} data-resume-paper style={presentation.pageStyle}>
      {presentation.containerIds.map(id => (
        <PreviewContainer
          key={id}
          container={resume.containers.byId[id]}
          resume={normalizedResume}
          presentation={presentation.containersById[id]}
          sectionPresentations={presentation.sectionsById}
        />
      ))}
    </div>
  );
}
