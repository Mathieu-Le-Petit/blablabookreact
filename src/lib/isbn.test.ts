import { describe, expect, it } from 'vitest';
import { parseIsbn, toIsbn10 } from './isbn';

describe('parseIsbn', () => {
  it('accepts an ISBN-13', () => expect(parseIsbn('9782070612758')).toBe('9782070612758'));
  it('ignores hyphens and spaces', () => {
    expect(parseIsbn('978-2-07-036822-8')).toBe('9782070368228');
    expect(parseIsbn(' 978 2 07 036822 8 ')).toBe('9782070368228');
  });
  it('converts an ISBN-10, X included', () => {
    expect(parseIsbn('207036822X')).toBe('9782070368228');
    expect(parseIsbn('2-07-036822-X')).toBe('9782070368228');
    expect(parseIsbn('207036822x')).toBe('9782070368228');
    expect(parseIsbn('2070612759')).toBe('9782070612758');
  });
  it('accepts 979', () => expect(parseIsbn('9791032102534')).toBe('9791032102534'));
  it('rejects bad check digits', () => {
    expect(parseIsbn('9782070612759')).toBeNull();
    expect(parseIsbn('2070368223')).toBeNull();
  });
  it('rejects EAN-13 that are not books, and text', () => {
    expect(parseIsbn('3017620422003')).toBeNull(); // a valid grocery EAN
    expect(parseIsbn('Dune')).toBeNull();
    expect(parseIsbn('')).toBeNull();
  });
});

describe('toIsbn10', () => {
  it('converts 978', () => expect(toIsbn10('9782070368228')).toBe('207036822X'));
  it('has no ISBN-10 for 979', () => expect(toIsbn10('9791032102534')).toBeNull());
});
