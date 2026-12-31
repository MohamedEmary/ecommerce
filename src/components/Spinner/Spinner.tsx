import { Loader2 } from 'lucide-react';

export default function Spinner() {
  return (
    <output className="flex min-h-[160px] w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
      <span className="sr-only">Loading...</span>
    </output>
  );
}
