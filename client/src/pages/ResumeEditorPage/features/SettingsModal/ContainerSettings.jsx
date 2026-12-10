import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { deleteContainer } from '@/store/resumeSlice.js';
import { configureContainer, moveContainer, setColumnWidth } from '@/store/resumeSlice.js';
import { planContainerMove, resolveResumeLayout, getColumnWidthLimits, ROW_CONTENT_TRACK } from '@/utils/resumeLayout.js';
import useContainerSections from '../../hooks/useContainerSections';
import styles from './SettingsModal.module.css';

export default function ContainerSettings({ containerId, definitions }) {
  const dispatch = useDispatch();
  const resume = useSelector(state => state.resume.present);
  const section = resume.sections.byId[resume.activeSectionIds[0]];
  const container = resume.containers.byId[containerId ?? section?.containerId];
  const [widthInput, setWidthInput] = useState(null);
  const { availableSections, addSectionToContainer, isAdding } = useContainerSections(container, definitions);
  if (!container) return null;
  const containers = resume.containers;
  const layout = resolveResumeLayout({ containersById: containers.byId, orderedContainerIds: containers.allIds, rowContentWidth: resume.layout.rowContentWidth });
  const isRow = container.type === 'row';
  const widthLimits = getColumnWidthLimits(layout, container.id);
  const canMove = direction => planContainerMove(containers, container.id, direction) !== null;
  const changeType = selection => {
    setWidthInput(null);
    dispatch(configureContainer({
      id: container.id,
      type: selection === 'sidebar' ? 'column' : selection,
      spanFullPage: selection === 'sidebar',
    }));
  };
  return (
    <div className={styles.settingsModalWrapper}>
      <h2 className={styles.settingsModalHeader}>Container Settings</h2>
      <div className={styles.settingsModalRow}>
        <label className={styles.settingsModalLabel}>
          Container Type
        </label>
        <select
          value={!isRow && container.spanFullPage ? 'sidebar' : container.type}
          onChange={event => changeType(event.target.value)}
        >
          <option value="row">Row</option>
          <option value="column">Column</option>
          <option value="sidebar">Sidebar</option>
        </select>
      </div>
      {/* <p>{isRow
        ? 'Rows sit above or below the columns and span the width between sidebars. Sections inside stack vertically.'
        : 'Columns sit side by side. Sections inside stack vertically.'}</p> */}
      <div className={styles.settingsModalRow}>
        <button
          type="button"
          className="buttonMain"
          disabled={!canMove(-1)}
          onClick={() => dispatch(moveContainer({ id: container.id, direction: -1 }))}
        >
          {isRow ? '↑ Move Up' : '← Move Left'}
        </button>
        <button
          type="button"
          className="buttonMain"
          disabled={!canMove(1)}
          onClick={() => dispatch(moveContainer({ id: container.id, direction: 1 }))}
        >
          {isRow ? '↓ Move Down' : 'Move Right →'}
        </button>
      </div>
      {!isRow && <>
        <form
          className={styles.settingsModalRow}
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(widthInput ?? layout.widthsById[container.id]);
            if (!Number.isFinite(value) || value < widthLimits.min || value > widthLimits.max) return;
            dispatch(setColumnWidth({ id: container.id, value }));
            setWidthInput(null);
          }}
        >
          {/* <label className={styles.settingsModalLabel} htmlFor={`column-width-${container.id}`}>Column width (%) */}
          <label className={styles.settingsModalLabel} htmlFor={`column-width-${container.id}`}>Width
          </label>
          <input
            className={`${styles.settingsModalWidthInput} inputMain`}
            id={`column-width-${container.id}`}
            type="number"
            min={widthLimits.min}
            max={widthLimits.max}
            step="any"
            required
            value={widthInput ?? Number(layout.widthsById[container.id].toFixed(1))}
            onChange={event => setWidthInput(event.target.value)}
          />
          <span className={styles.percentSpan}>%</span>
          <button type="submit" className="buttonMain">Apply</button>
        </form>
        {/* <p>{widthLimits.neighborId == null
          ? 'A single column fills 100% of the page width.'
          : `${widthLimits.neighborId === ROW_CONTENT_TRACK ? 'Adjusts the space for stacked rows.' : 'Adjusts the neighboring column.'} Available range: ${Number(widthLimits.min.toFixed(2))}%–${Number(widthLimits.max.toFixed(2))}%.`}</p>
         <label>Automatic width
          <input type="checkbox" checked={container.layout?.width?.auto ?? false}
            onChange={event => dispatch(updateContainer({ id: container.id, layout: { width: { auto: event.target.checked } } }))} />
        </label> */}
      </>}
      <div className={styles.settingsModalRow}>
        <select
          aria-label="Add New Section"
          value=""
          disabled={isAdding || availableSections.length === 0}
          onChange={event => addSectionToContainer(event.target.value)}
        >
          <option value="" disabled>Add New Section</option>
          {availableSections.map(({ type, label }) => (
            <option key={type} value={type}>{label}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className={styles.settingsModalDeleteButtonMain}
        onClick={() => dispatch(deleteContainer(container.id))}
      >
        Delete Container
      </button>
    </div>
  );
}
