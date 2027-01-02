import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      return;
    }
    toast.success('Thanks for joining! Watch your inbox for 10% off.');
    setEmail('');
  }

  return (
    <form onSubmit={handleSubscribe} className="mt-5 flex max-w-sm gap-2">
      <Input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-label="Newsletter email address"
        placeholder="Enter your email"
        className="h-10 border-background/20 bg-background/10 text-background placeholder:text-background/50"
      />
      <Button type="submit" className="h-10 px-5">
        Join
      </Button>
    </form>
  );
}
