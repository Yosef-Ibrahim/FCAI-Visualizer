import { beforeEach, describe, expect, it } from 'vitest';
import { useFileManagementStore } from './fileManagementStore.js';

describe('fileManagementStore', () => {
  beforeEach(() => {
    useFileManagementStore.setState(useFileManagementStore.getInitialState(), true);
  });

  it('initializes with the IS321 preset and syncs drafts on row selection', () => {
    const state = useFileManagementStore.getState();
    expect(state.fileState.metrics.liveCount).toBe(5);
    expect(state.selectedRowIdx).toBe(1);
    expect(state.draftSearchPk).toBe('ANG3795');

    state.selectRow(0);
    const updated = useFileManagementStore.getState();
    expect(updated.selectedRowIdx).toBe(0);
    expect(updated.draftSearchPk).toBe('LON2312');
    expect(updated.draftUpdate.composer).toBe('PROKOFIEV');
  });

  it('surfaces validation errors without corrupting file state', () => {
    const store = useFileManagementStore.getState();
    const beforeBytes = store.fileState.metrics.totalBytes;

    store.setInsertDraft('pk', '');
    store.runInsert();

    const after = useFileManagementStore.getState();
    expect(after.notice?.type).toBe('error');
    expect(after.notice?.key).toBe('fileManagement:errors.missingFields');
    expect(after.fileState.metrics.totalBytes).toBe(beforeBytes);
    expect(after.steps).toHaveLength(0);
  });

  it('drives playback stepping, view switches, and preset reset cleanly', () => {
    const store = useFileManagementStore.getState();
    store.runDeleteSelected();

    let state = useFileManagementStore.getState();
    expect(state.steps.length).toBeGreaterThan(1);
    expect(state.stepIdx).toBe(0);
    expect(state.playing).toBe(true);

    state.next();
    expect(useFileManagementStore.getState().stepIdx).toBe(1);
    expect(useFileManagementStore.getState().playing).toBe(false);

    state.prev();
    expect(useFileManagementStore.getState().stepIdx).toBe(0);

    state.seek(state.steps.length - 1);
    expect(useFileManagementStore.getState().stepIdx).toBe(state.steps.length - 1);

    state.resetPlayback();
    expect(useFileManagementStore.getState().stepIdx).toBe(0);

    state.setSecondaryView('flat');
    expect(useFileManagementStore.getState().secondaryView).toBe('flat');

    state.resetPreset();
    state = useFileManagementStore.getState();
    expect(state.fileState.metrics.deletedCount).toBe(0);
    expect(state.steps).toHaveLength(0);
    expect(state.stepIdx).toBe(-1);
  });
});
