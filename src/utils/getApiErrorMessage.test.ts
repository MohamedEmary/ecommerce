import type { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import type { ApiErrorBody } from '../types/models';
import { getApiErrorMessage } from './getApiErrorMessage';

describe('getApiErrorMessage', () => {
  it('prefers nested errors.msg over generic message', () => {
    const error = {
      response: { data: { message: 'fail', errors: { msg: 'Invalid email' } } },
    } as AxiosError<ApiErrorBody>;

    expect(getApiErrorMessage(error)).toBe('Invalid email');
  });

  it('returns top-level message when errors.msg is absent', () => {
    const error = {
      response: { data: { message: 'Incorrect email or password' } },
    } as AxiosError<ApiErrorBody>;

    expect(getApiErrorMessage(error)).toBe('Incorrect email or password');
  });

  it('returns fallback text when response is missing', () => {
    const error = {} as AxiosError<ApiErrorBody>;

    expect(getApiErrorMessage(error)).toBe('Unable to reach the server. Please try again.');
  });
});
