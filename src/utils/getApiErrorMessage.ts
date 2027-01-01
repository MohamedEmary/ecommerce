import axios from 'axios';
import type { ApiErrorBody } from '../types/models';

const DEFAULT_ERROR_MESSAGE = 'Unable to reach the server. Please try again.';

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return DEFAULT_ERROR_MESSAGE;
  }
  const errors = error.response?.data?.errors;
  const fieldMessage = Array.isArray(errors) ? errors[0]?.msg : errors?.msg;
  if (fieldMessage) {
    return fieldMessage;
  }
  const apiMessage = error.response?.data?.message;
  if (apiMessage) {
    return apiMessage;
  }
  return DEFAULT_ERROR_MESSAGE;
}
