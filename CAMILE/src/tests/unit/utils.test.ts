/**
 * Unit Tests – Utility functions
 */
import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  generateId,
  truncate,
  isValidEmail,
  isValidPhone,
  isValidPincode,
  isValidMeasurement,
  validateUploadFile,
  cmToInches,
  inchesToCm,
  sanitizeText,
} from '@/utils';

describe('formatCurrency', () => {
  it('formats INR correctly', () => {
    const result = formatCurrency(1149);
    expect(result).toContain('1,149');
  });
  it('formats zero', () => {
    expect(formatCurrency(0)).toBeTruthy();
  });
});

describe('generateId', () => {
  it('generates unique IDs', () => {
    const a = generateId();
    const b = generateId();
    expect(a).not.toBe(b);
  });
  it('applies prefix', () => {
    expect(generateId('session')).toMatch(/^session_/);
  });
});

describe('truncate', () => {
  it('truncates long strings', () => {
    expect(truncate('Hello World', 8)).toBe('Hello...');
  });
  it('leaves short strings intact', () => {
    expect(truncate('Hi', 10)).toBe('Hi');
  });
});

describe('isValidEmail', () => {
  it('validates correct email', () => expect(isValidEmail('a@b.com')).toBe(true));
  it('rejects invalid email', () => expect(isValidEmail('notanemail')).toBe(false));
});

describe('isValidPhone', () => {
  it('validates Indian mobile', () => expect(isValidPhone('9876543210')).toBe(true));
  it('rejects short number', () => expect(isValidPhone('12345')).toBe(false));
  it('rejects non-Indian start', () => expect(isValidPhone('1234567890')).toBe(false));
});

describe('isValidPincode', () => {
  it('validates 6-digit pin', () => expect(isValidPincode('560001')).toBe(true));
  it('rejects 5-digit pin', () => expect(isValidPincode('56000')).toBe(false));
});

describe('isValidMeasurement', () => {
  it('validates cm measurement', () => expect(isValidMeasurement(80, 'cm')).toBe(true));
  it('rejects out-of-range cm', () => expect(isValidMeasurement(200, 'cm')).toBe(false));
  it('validates inches measurement', () => expect(isValidMeasurement(32, 'inches')).toBe(true));
});

describe('validateUploadFile', () => {
  it('accepts valid image', () => {
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });
    expect(validateUploadFile(file).valid).toBe(true);
  });
  it('rejects invalid type', () => {
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    expect(validateUploadFile(file).valid).toBe(false);
  });
  it('rejects oversized file', () => {
    const file = new File([new Uint8Array(6 * 1024 * 1024)], 'big.jpg', { type: 'image/jpeg' });
    expect(validateUploadFile(file, 5).valid).toBe(false);
  });
});

describe('unit conversion', () => {
  it('converts cm to inches correctly', () => {
    expect(cmToInches(76)).toBeCloseTo(29.9, 0);
  });
  it('converts inches to cm correctly', () => {
    expect(inchesToCm(30)).toBeCloseTo(76.2, 0);
  });
});

describe('sanitizeText', () => {
  it('escapes HTML characters', () => {
    expect(sanitizeText('<script>alert("xss")</script>')).not.toContain('<script>');
  });
});
