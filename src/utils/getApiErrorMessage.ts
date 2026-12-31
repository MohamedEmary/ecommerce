import type { AxiosError } from 'axios';
import type { ApiErrorBody } from '../types/models';

const DEFAULT_ERROR_MESSAGE = 'Unable to reach the server. Please try again.';

export function getApiErrorMessage(error: AxiosError<ApiErrorBody>): string {
  const fieldMessage = error.response?.data?.errors?.msg;
  if (fieldMessage) {
    return fieldMessage;
  }
  const apiMessage = error.response?.data?.message;
  if (apiMessage) {
    return apiMessage;
  }
  return DEFAULT_ERROR_MESSAGE;
}
