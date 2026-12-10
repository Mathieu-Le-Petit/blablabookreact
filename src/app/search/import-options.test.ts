import { describe, expect, it } from 'vitest';
import { parisMidnight, todayInParis, validateImportOptions } from './import-options';

const today = '2026-12-10';

describe('validateImportOptions', () => {
  it('accepts a shelf without a date', () => {
    expect(validateImportOptions({ shelf: 'want_to_read' }, today)).toBeNull();
    expect(validateImportOptions({ shelf: 'reading' }, today)).toBeNull();
  });

  it('rejects an unknown shelf', () => {
    expect(validateImportOptions({ shelf: 'nope' as never }, today)).toBe('Étagère inconnue.');
  });

  it('requires a date, or unknown, for « Lu »', () => {
    expect(validateImportOptions({ shelf: 'read' }, today)).toBe(
      'Indiquez la date de lecture, ou cochez « Je ne sais plus ».'
    );
    expect(validateImportOptions({ shelf: 'read', readDate: 'unknown' }, today)).toBeNull();
  });

  it('rejects a date that does not exist', () => {
    expect(validateImportOptions({ shelf: 'read', readDate: '2026-02-30' }, today)).toBe(
      'Cette date n’existe pas.'
    );
    expect(validateImportOptions({ shelf: 'read', readDate: 'garbage' }, today)).toBe(
      'Cette date n’existe pas.'
    );
  });

  it('rejects a future date but accepts today', () => {
    expect(validateImportOptions({ shelf: 'read', readDate: '2026-12-11' }, today)).toBe(
      'La date de lecture ne peut pas être dans le futur.'
    );
    expect(validateImportOptions({ shelf: 'read', readDate: today }, today)).toBeNull();
  });

  it('rejects a date with another shelf', () => {
    const message = 'Une date de lecture ne va qu’avec l’étagère « Lu ».';
    expect(validateImportOptions({ shelf: 'reading', readDate: '2026-01-01' }, today)).toBe(message);
    expect(validateImportOptions({ shelf: 'want_to_read', readDate: 'unknown' }, today)).toBe(message);
  });
});

describe('todayInParis', () => {
  it('uses the Paris day', () => {
    expect(todayInParis(new Date('2026-12-10T23:30:00Z'))).toBe('2026-12-11');
    expect(todayInParis(new Date('2026-12-10T12:00:00Z'))).toBe('2026-12-10');
  });
});

describe('parisMidnight', () => {
  it('is correct in winter and summer', () => {
    expect(parisMidnight('2026-12-11')).toBe('2026-12-10T23:00:00.000Z');
    expect(parisMidnight('2026-07-14')).toBe('2026-07-13T22:00:00.000Z');
  });

  it('is correct on DST change days', () => {
    expect(parisMidnight('2026-03-29')).toBe('2026-03-28T23:00:00.000Z');
    expect(parisMidnight('2026-10-25')).toBe('2026-10-24T22:00:00.000Z');
  });
});
