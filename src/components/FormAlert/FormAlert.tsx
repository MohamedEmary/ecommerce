interface FormAlertProps {
  message: string;
}

export default function FormAlert({ message }: FormAlertProps) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-200"
    >
      <i className="fa-solid fa-circle-exclamation shrink-0" aria-hidden="true"></i>
      <span>{message}</span>
    </div>
  );
}
