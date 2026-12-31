import { Search } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { useProducts } from '@/context/Products/productsContext';

interface NavbarSearchProps {
  onSubmitted?: () => void;
  className?: string;
}

export default function NavbarSearch({ onSubmitted, className }: NavbarSearchProps) {
  const { data, setSearchRes } = useProducts();
  const navigate = useNavigate();

  function handleKeyUp(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') {
      return;
    }
    const query = event.currentTarget.value.toLowerCase().trim();
    const filteredProducts = (data ?? []).filter(
      (product) =>
        product.title.toLowerCase().includes(query) ||
        (product.brand?.name.toLowerCase().includes(query) ?? false),
    );
    setSearchRes(filteredProducts);
    onSubmitted?.();
    void navigate('/search');
  }

  return (
    <div className={`relative ${className ?? ''}`}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        aria-label="Search products and brands"
        placeholder="Search 50+ products & brands..."
        onKeyUp={handleKeyUp}
        className="h-10 rounded-full bg-muted pl-10 pr-4 text-sm border-border"
      />
    </div>
  );
}
