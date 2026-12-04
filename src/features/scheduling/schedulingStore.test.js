import { describe, it, expect, beforeEach } from 'vitest';
import {
  SPEED_OPTIONS,
  selectActiveDraft,
  selectActiveInput,
  selectStep,
  selectSteps,
  useSchedulingStore,
} from './schedulingStore.js';
import { SCHEDULERS } from './engine/index.js';

const initialState = useSchedulingStore.getState();

function resetStore() {
  useSchedulingStore.setState({
    ...initialState,
    inputsByAlgo: { ...initialState.inputsByAlgo },
    draftsByAlgo: { ...initialState.draftsByAlgo },
    stepsByAlgo: { ...initialState.stepsByAlgo },
    threeDNotice: null,
  });
}

function state() {
  return useSchedulingStore.getState();
}

beforeEach(resetStore);

describe('schedulingStore defaults', () => {
  it('starts on FCFS with a generated trace and no playback', () => {
    const s = state();

    expect(s.algoId).toBe('fcfs');
    expect(s.stepsByAlgo.fcfs.length).toBeGreaterThan(1);
    expect(s.stepIdx).toBe(0);
    expect(s.playing).toBe(false);
    expect(s.selectedPid).toBeNull();
    expect(s.editorOpen).toBe(false);
    expect(s.inputError).toBeNull();
    expect(SPEED_OPTIONS).toContain(s.speed);
  });

  it('falls back to 2D without WebGL and persists the code language default', () => {
    expect(state().viewMode).toBe('2d');
    expect(state().lang).toBe('js');
  });

  it('builds inputs, drafts and traces for every scheduler id', () => {
    const s = state();

    expect(Object.keys(s.inputsByAlgo).sort()).toEqual(Object.keys(SCHEDULERS).sort());
    expect(Object.keys(s.stepsByAlgo).sort()).toEqual(Object.keys(SCHEDULERS).sort());
    for (const id of Object.keys(SCHEDULERS)) {
      expect(s.stepsByAlgo[id].length).toBeGreaterThan(1);
      expect(s.draftsByAlgo[id].rows.length).toBeGreaterThan(0);
    }
  });
});

describe('algorithm and workload actions', () => {
  it('setAlgo switches scheduler and resets playback and selection', () => {
    state().seek(2);
    state().selectPid('P1');
    state().setAlgo('round-robin');

    expect(state().algoId).toBe('round-robin');
    expect(state().stepIdx).toBe(0);
    expect(state().playing).toBe(false);
    expect(state().selectedPid).toBeNull();

    state().setAlgo('not-a-scheduler');
    expect(state().algoId).toBe('round-robin');
  });

  it('setProcessCount stores the count and randomizes a workload of that size', () => {
    state().setProcessCount(5);

    expect(state().processCount).toBe(5);
    expect(selectActiveInput(state()).processes).toHaveLength(5);
    expect(selectActiveDraft(state()).rows).toHaveLength(5);
    expect(state().stepIdx).toBe(0);
    expect(state().playing).toBe(false);
  });

  it('randomize keeps the active scheduler options and rebuilds the trace', () => {
    state().setAlgo('round-robin');
    state().setDraftOption('quantum', '6');
    const before = state().stepsByAlgo['round-robin'];

    state().randomize(3);

    expect(selectActiveInput(state()).processes).toHaveLength(3);
    expect(selectActiveInput(state()).quantum).toBe(6);
    expect(state().stepsByAlgo['round-robin']).not.toBe(before);
    expect(state().stepsByAlgo['round-robin'].length).toBeGreaterThan(1);
  });

  it('toggleEditor flips the editor drawer', () => {
    expect(state().editorOpen).toBe(false);
    state().toggleEditor();
    expect(state().editorOpen).toBe(true);
    state().toggleEditor();
    expect(state().editorOpen).toBe(false);
  });
});

describe('draft editing actions', () => {
  it('setRowField edits one cell and clears a previous error', () => {
    const pid = selectActiveDraft(state()).rows[0].pid;
    state().setRowField(0, 'arrival', 'not-a-number');
    state().applyDraft();
    expect(state().inputError).toEqual({ key: 'errors.invalidArrival', params: { pid } });

    state().setRowField(0, 'burst', '9');

    expect(selectActiveDraft(state()).rows[0].burst).toBe('9');
    expect(state().inputError).toBeNull();
  });

  it('addProcess appends a unique pid and refuses to exceed the maximum', () => {
    const startCount = selectActiveDraft(state()).rows.length;
    state().addProcess();

    const rows = selectActiveDraft(state()).rows;
    expect(rows).toHaveLength(startCount + 1);
    expect(new Set(rows.map((row) => row.pid)).size).toBe(rows.length);

    while (selectActiveDraft(state()).rows.length < state().maxProcesses) {
      state().addProcess();
    }
    state().addProcess();
    expect(selectActiveDraft(state()).rows).toHaveLength(state().maxProcesses);
    expect(state().inputError).toEqual({ key: 'errors.maxProcesses' });
  });

  it('removeProcess deletes a row and keeps at least one process', () => {
    const before = selectActiveDraft(state()).rows;
    state().removeProcess(0);
    expect(selectActiveDraft(state()).rows).toHaveLength(before.length - 1);

    while (selectActiveDraft(state()).rows.length > 1) {
      state().removeProcess(0);
    }
    state().removeProcess(0);
    expect(selectActiveDraft(state()).rows).toHaveLength(1);
    expect(state().inputError).toEqual({ key: 'errors.minProcesses' });
  });

  it('setDraftOption commits a valid quantum and regenerates the trace', () => {
    state().setAlgo('round-robin');
    const before = state().stepsByAlgo['round-robin'];

    state().setDraftOption('quantum', '7');

    expect(selectActiveDraft(state()).quantum).toBe('7');
    expect(selectActiveInput(state()).quantum).toBe(7);
    expect(state().stepsByAlgo['round-robin']).not.toBe(before);
  });

  it('setDraftOption rejects an out-of-range quantum without changing the input', () => {
    state().setAlgo('round-robin');
    const before = selectActiveInput(state()).quantum;

    state().setDraftOption('quantum', '0');

    expect(selectActiveDraft(state()).quantum).toBe('0');
    expect(selectActiveInput(state()).quantum).toBe(before);
  });

  it('setDraftOption commits both MLFQ quanta', () => {
    state().setAlgo('mlfq');

    state().setDraftOption('mlfqQ0', '6');
    state().setDraftOption('mlfqQ1', '12');

    expect(selectActiveInput(state()).mlfqQuanta).toEqual([6, 12]);
  });

  it('setPreemptive commits the priority preemption mode', () => {
    state().setAlgo('priority');
    expect(selectActiveInput(state()).preemptive).toBe(false);

    state().setPreemptive(true);

    expect(selectActiveInput(state()).preemptive).toBe(true);
    expect(selectActiveDraft(state()).preemptive).toBe(true);
  });

  it('applyDraft commits a valid workload and resets playback', () => {
    state().setRowField(0, 'burst', '9');
    state().seek(2);

    const applied = state().applyDraft();

    expect(applied).toBe(true);
    expect(selectActiveInput(state()).processes[0].burst).toBe(9);
    expect(state().stepIdx).toBe(0);
    expect(state().playing).toBe(false);
    expect(state().inputError).toBeNull();
  });

  it('applyDraft rejects invalid cells and reports an i18n error', () => {
    state().setRowField(0, 'burst', '0');

    const applied = state().applyDraft();

    expect(applied).toBe(false);
    expect(state().inputError).toEqual({
      key: 'errors.invalidBurst',
      params: { pid: selectActiveDraft(state()).rows[0].pid },
    });
  });

  it('applyDraft rejects an invalid scheduler option before touching the input', () => {
    state().setAlgo('mlfq');
    const before = selectActiveInput(state());
    state().setDraftOption('mlfqQ0', '0');

    const applied = state().applyDraft();

    expect(applied).toBe(false);
    expect(state().inputError).toEqual({ key: 'errors.invalidMlfqQuanta' });
    expect(selectActiveInput(state())).toBe(before);
  });
});

describe('playback actions', () => {
  it('togglePlay starts, pauses and restarts from the beginning at the end', () => {
    state().togglePlay();
    expect(state().playing).toBe(true);
    state().togglePlay();
    expect(state().playing).toBe(false);

    const total = selectSteps(state()).length;
    state().seek(total - 1);
    state().togglePlay();
    expect(state().playing).toBe(true);
    expect(state().stepIdx).toBe(0);
  });

  it('next and prev clamp to the trace and stop playback', () => {
    state().togglePlay();
    state().next();
    expect(state().playing).toBe(false);
    expect(state().stepIdx).toBe(1);

    state().prev();
    expect(state().stepIdx).toBe(0);
    state().prev();
    expect(state().stepIdx).toBe(0);
  });

  it('seek clamps out-of-range indexes', () => {
    const total = selectSteps(state()).length;

    state().seek(9999);
    expect(state().stepIdx).toBe(total - 1);

    state().seek(-5);
    expect(state().stepIdx).toBe(0);
    expect(state().playing).toBe(false);
  });

  it('resetPlayback clears playback and selection, jumpToEnd lands on the last step', () => {
    state().seek(2);
    state().selectPid('P1');
    state().resetPlayback();

    expect(state().stepIdx).toBe(0);
    expect(state().playing).toBe(false);
    expect(state().selectedPid).toBeNull();

    state().jumpToEnd();
    expect(state().stepIdx).toBe(selectSteps(state()).length - 1);
    expect(state().playing).toBe(false);
  });

  it('advanceTo clamps the index and stops at the final step', () => {
    const total = selectSteps(state()).length;

    state().advanceTo(1);
    expect(state().stepIdx).toBe(1);
    expect(state().playing).toBe(true);

    state().advanceTo(total + 10);
    expect(state().stepIdx).toBe(total - 1);
    expect(state().playing).toBe(false);
  });

  it('setSpeed stores supported multipliers', () => {
    state().setSpeed(2);
    expect(state().speed).toBe(2);
  });
});

describe('selection, language, info tab and view mode', () => {
  it('selectPid toggles the same pid off and replaces a different pid', () => {
    state().selectPid('P1');
    expect(state().selectedPid).toBe('P1');

    state().selectPid('P2');
    expect(state().selectedPid).toBe('P2');

    state().selectPid('P2');
    expect(state().selectedPid).toBeNull();
  });

  it('setLang accepts supported languages only', () => {
    state().setLang('python');
    expect(state().lang).toBe('python');

    state().setLang('ruby');
    expect(state().lang).toBe('python');
  });

  it('setInfoTab switches between overview and compare', () => {
    state().setInfoTab('compare');
    expect(state().infoTab).toBe('compare');
    state().setInfoTab('overview');
    expect(state().infoTab).toBe('overview');
  });

  it('setViewMode persists the mode, clears the notice and ignores unknown modes', () => {
    state().setThreeDNotice({ key: 'visualizer.notice.webgl' });
    state().setViewMode('3d');

    expect(state().viewMode).toBe('3d');
    expect(state().threeDNotice).toBeNull();

    state().setViewMode('isometric');
    expect(state().viewMode).toBe('3d');
  });

  it('setThreeDNotice stores and clears the notice', () => {
    state().setThreeDNotice({ key: 'visualizer.notice.contextLost', retry: true });
    expect(state().threeDNotice).toEqual({ key: 'visualizer.notice.contextLost', retry: true });

    state().setThreeDNotice(null);
    expect(state().threeDNotice).toBeNull();
  });
});

describe('selectors', () => {
  it('selectStep clamps to the visible trace', () => {
    const steps = selectSteps(state());

    expect(selectStep({ ...state(), stepIdx: -3 })).toBe(steps[0]);
    expect(selectStep({ ...state(), stepIdx: 9999 })).toBe(steps[steps.length - 1]);
  });

  it('selectors follow the active algorithm after a switch', () => {
    state().setAlgo('sjf');

    expect(selectSteps(state())).toBe(state().stepsByAlgo.sjf);
    expect(selectActiveInput(state())).toBe(state().inputsByAlgo.sjf);
    expect(selectActiveDraft(state())).toBe(state().draftsByAlgo.sjf);
  });
});
