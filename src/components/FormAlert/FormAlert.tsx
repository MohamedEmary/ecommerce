import { AlertCircle } from 'lucide-react';

interface FormAlertProps {
  message: string;
}

export default function FormAlert({ message }: FormAlertProps) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-center gap-2.5 rounded-lg border border-destructive/25 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive"
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
