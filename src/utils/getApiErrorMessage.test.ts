import { describe, expect, it } from 'vitest';
import { getApiErrorMessage } from './getApiErrorMessage';

describe('getApiErrorMessage', () => {
  it('prefers nested errors.msg over generic message', () => {
    const error = {
      isAxiosError: true,
      response: { data: { message: 'fail', errors: { msg: 'Invalid email' } } },
    };

    expect(getApiErrorMessage(error)).toBe('Invalid email');
  });

  it('reads first message when errors is an array', () => {
    const error = {
      isAxiosError: true,
      response: { data: { message: 'fail', errors: [{ msg: 'Bad phone' }] } },
    };

    expect(getApiErrorMessage(error)).toBe('Bad phone');
  });

  it('returns top-level message when errors.msg is absent', () => {
    const error = {
      isAxiosError: true,
      response: { data: { message: 'Incorrect email or password' } },
    };

    expect(getApiErrorMessage(error)).toBe('Incorrect email or password');
  });

  it('returns fallback text when response is missing or error is non-Axios', () => {
    expect(getApiErrorMessage({ isAxiosError: true })).toBe(
      'Unable to reach the server. Please try again.',
    );
    expect(getApiErrorMessage(new Error('Network'))).toBe(
      'Unable to reach the server. Please try again.',
    );
    expect(getApiErrorMessage(null)).toBe('Unable to reach the server. Please try again.');
  });
});
