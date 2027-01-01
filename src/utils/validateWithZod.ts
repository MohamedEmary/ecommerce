import type { ZodType } from 'zod';

export function validateWithZod<T extends object>(schema: ZodType<T>) {
  return (values: T): Record<string, string> => {
    const result = schema.safeParse(values);
    if (result.success) {
      return {};
    }
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = issue.path.length > 0 ? String(issue.path[0]) : '_form';
      if (!(field in errors)) {
        errors[field] = issue.message;
      }
    }
    return errors;
  };
}
