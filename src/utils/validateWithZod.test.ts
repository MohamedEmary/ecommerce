import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { validateWithZod } from './validateWithZod';

const SAMPLE_SCHEMA = z
  .object({
    email: z.string().min(1, 'Email is required').pipe(z.email('Email is not valid')),
    password: z.string().min(1, 'Password is required').min(8, 'Password too short'),
    confirmPassword: z.string().min(1, 'Confirm is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

describe('validateWithZod', () => {
  const validate = validateWithZod(SAMPLE_SCHEMA);

  it('returns an empty object when input is valid', () => {
    expect(
      validate({
        email: 'user@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      }),
    ).toEqual({});
  });

  it('keeps the first error message per field', () => {
    expect(
      validate({
        email: '',
        password: 'short',
        confirmPassword: 'short',
      }),
    ).toEqual({
      email: 'Email is required',
      password: 'Password too short',
    });
  });

  it('maps cross-field refine errors to the configured path', () => {
    expect(
      validate({
        email: 'user@example.com',
        password: 'password123',
        confirmPassword: 'different123',
      }),
    ).toEqual({
      confirmPassword: 'Passwords do not match',
    });
  });
});
