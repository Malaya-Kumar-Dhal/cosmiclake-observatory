import { describe, expect, it } from 'vitest';
import { celest, dayText, num, numberText, queryString, text } from './services';

describe('scientific presentation', () => {
  it('keeps unknown measurements distinct from zero', () => {
    expect(numberText(null,'km')).toBe('—');
    expect(numberText(0,'km')).toBe('0 km');
    expect(num('NaN')).toBeNull();
  });
  it('preserves a Gaia identifier as text', () => {
    expect(text('137338008856938880')).toBe('137338008856938880');
  });
  it('uses right ascension from +x toward +z and declination from +y', () => {
    expect(celest(0,0)).toEqual([1,0,0]);
    expect(celest(90,0)[2]).toBeCloseTo(1);
    expect(celest(0,90)[1]).toBeCloseTo(1);
  });
  it('preserves the day of a UTC timestamp', () => {
    expect(dayText('2024-05-12T17:55:00Z')).toBe('2024-05-12');
  });
  it('encodes user filters and keeps false and zero', () => {
    expect(queryString({q:'Kepler & sun',hazardous:false,minimum:0,empty:''})).toBe('?q=Kepler+%26+sun&hazardous=false&minimum=0');
  });
});
