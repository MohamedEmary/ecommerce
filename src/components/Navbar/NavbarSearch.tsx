import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { useProducts } from '@/context/Products/productsContext';

interface NavbarSearchProps {
  onSubmitted?: () => void;
  className?: string;
}

export default function NavbarSearch({ onSubmitted, className }: NavbarSearchProps) {
  const { data, setSearchRes } = useProducts();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = query.toLowerCase().trim();
    const filteredProducts = (data ?? []).filter(
      (product) =>
        product.title.toLowerCase().includes(normalized) ||
        (product.brand?.name.toLowerCase().includes(normalized) ?? false),
    );
    setSearchRes(filteredProducts);
    onSubmitted?.();
    void navigate('/search');
  }

  return (
    <search className={`relative ${className ?? ''}`}>
      <form onSubmit={handleSubmit}>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search products and brands"
          placeholder="Search 50+ products & brands..."
          className="h-10 rounded-full border-border bg-muted pl-10 pr-4 text-sm placeholder:text-secondary-foreground"
        />
      </form>
    </search>
  );
}
