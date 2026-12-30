import { describe, expect, it } from 'vitest';
import {
  EMPTY_CONTACT_FORM,
  firstErrorField,
  validateContactForm,
} from './contact';

const valid = {
  ...EMPTY_CONTACT_FORM,
  name: 'Alex Rivera',
  email: 'alex@example.com',
  subject: 'New project',
  message: 'Hello, I would like to talk about a new web project.',
};

describe('validateContactForm', () => {
  it('accepts a valid form', () => {
    expect(validateContactForm(valid)).toEqual({});
  });

  it('reports empty fields', () => {
    const errors = validateContactForm(EMPTY_CONTACT_FORM);
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.message).toBeTruthy();
    expect(errors.subject).toBeUndefined();
  });

  it('rejects short names and messages after trimming', () => {
    const errors = validateContactForm({ ...valid, name: ' A ', message: '   short   ' });
    expect(errors.name).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });

  it('rejects invalid emails', () => {
    expect(validateContactForm({ ...valid, email: 'not-an-email' }).email).toBeTruthy();
    expect(validateContactForm({ ...valid, email: 'a@b' }).email).toBeTruthy();
  });

  it('enforces max lengths', () => {
    const errors = validateContactForm({
      ...valid,
      name: 'a'.repeat(81),
      subject: 's'.repeat(121),
      message: 'm'.repeat(5001),
    });
    expect(errors.name).toBeTruthy();
    expect(errors.subject).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });

  it('returns the first field in form order', () => {
    const errors = validateContactForm({ ...EMPTY_CONTACT_FORM, email: 'bad' });
    expect(firstErrorField(errors)).toBe('name');
    expect(firstErrorField({ message: 'x', subject: 'y' })).toBe('subject');
    expect(firstErrorField({})).toBeNull();
  });
});
