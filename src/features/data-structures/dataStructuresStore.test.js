import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SPEED,
  getCommandHistory,
  operationsFor,
  selectViewState,
  useDataStructuresStore,
} from './dataStructuresStore.js';

const store = () => useDataStructuresStore.getState();

describe('data structures store', () => {
  beforeEach(() => {
    store().initialize('array');
  });

  it('seeds an empty-able structure on initialize', () => {
    expect(store().structureId).toBe('array');
    expect(store().state.values.length).toBeGreaterThan(0);
    expect(store().stepIdx).toBe(-1);
    expect(store().playing).toBe(false);
    expect(store().speed).toBe(DEFAULT_SPEED);
  });

  it('runs a command, snapshots its trace and shows the final step', () => {
    store().clear();
    const before = getCommandHistory().length;

    store().runCommand('insert', { value: '42', index: '0' });

    expect(store().state.values).toEqual(['42']);
    expect(store().steps.length).toBeGreaterThan(0);
    expect(store().stepIdx).toBe(store().steps.length - 1);
    expect(getCommandHistory().length).toBe(before + 1);
    expect(store().drafts).toEqual({ value: '', index: '' });
  });

  it('keeps exactly one command bus execution per command', () => {
    const before = getCommandHistory().length;
    store().runCommand('insert', { value: '1' });
    store().runCommand('insert', { value: '2' });
    expect(getCommandHistory().length).toBe(before + 2);
  });

  it('reports validation errors without changing the state', () => {
    const before = store().state.values.length;
    store().runCommand('insert', { value: '' });

    expect(store().notice?.type).toBe('error');
    expect(store().notice?.key).toContain('invalidValue');
    expect(store().state.values).toHaveLength(before);
    expect(store().steps).toEqual([]);
  });

  it('selects operations and resets playback', () => {
    store().selectOperation('search');
    expect(store().operation).toBe('search');
    expect(store().stepIdx).toBe(-1);
  });

  it('steps forward, backward and seeks within bounds', () => {
    store().runCommand('insert', { value: '7' });
    const total = store().steps.length;

    store().seek(0);
    store().next();
    expect(store().stepIdx).toBe(1);
    store().prev();
    expect(store().stepIdx).toBe(0);
    store().seek(999);
    expect(store().stepIdx).toBe(total - 1);
    store().seek(-5);
    expect(store().stepIdx).toBe(-1);
  });

  it('pauses when advancing past the final step', () => {
    store().runCommand('insert', { value: '7' });
    const total = store().steps.length;
    store().seek(total - 2);
    store().play();

    store().next();
    expect(store().stepIdx).toBe(total - 1);
    store().next();
    expect(store().playing).toBe(false);
    expect(store().stepIdx).toBe(total - 1);
  });

  it('restarts from the beginning when playing an exhausted trace', () => {
    store().runCommand('insert', { value: '7' });
    store().seek(store().steps.length - 1);
    store().play();
    expect(store().stepIdx).toBe(0);
  });

  it('renders the active step snapshot, falling back to the final state', () => {
    store().clear();
    store().runCommand('insert', { value: '1' });
    store().runCommand('insert', { value: '2' });

    expect(selectViewState(store()).values).toEqual(['1', '2']);
    store().seek(0);
    expect(selectViewState(store()).values.length).toBeLessThan(2);
    store().seek(-1);
    expect(selectViewState(store()).values).toEqual(['1', '2']);
  });

  it('clamps speed to the supported multipliers', () => {
    store().setSpeed(2);
    expect(store().speed).toBe(2);
    store().setSpeed(9);
    expect(store().speed).toBe(DEFAULT_SPEED);
  });

  it('persists only supported code languages', () => {
    store().setLang('cpp');
    expect(store().lang).toBe('cpp');
    store().setLang('ruby');
    expect(store().lang).toBe('cpp');
  });

  it('switches linked-list variants and keeps their values', () => {
    store().initialize('linked-list', 'singly');
    const size = store().state.values.length;

    store().setVariant('doubly');
    expect(store().variant).toBe('doubly');
    expect(store().state.values).toHaveLength(size);
    expect(store().operation).toBe('insertHead');

    store().setVariant('ordered');
    expect(store().operation).toBe('insertOrdered');
    const numbers = store().state.values.map(Number);
    expect([...numbers].sort((a, b) => a - b)).toEqual(numbers);
  });

  it('offers the ordered variant its own operations', () => {
    expect(operationsFor('linked-list', 'singly')).toContain('insertAt');
    expect(operationsFor('linked-list', 'ordered')).not.toContain('insertAt');
    expect(operationsFor('linked-list', 'ordered')).toContain('insertOrdered');
  });

  it('clears the structure and resets to an empty trace', () => {
    store().clear();
    expect(store().state.values).toEqual([]);
    expect(store().stepIdx).toBe(store().steps.length - 1);
    store().reset();
    expect(store().stepIdx).toBe(-1);
  });
});
