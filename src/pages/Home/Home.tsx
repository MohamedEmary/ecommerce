import { useState } from 'react';
import BrandStrip from '@/components/BrandStrip/BrandStrip';
import CategoryGrid from '@/components/CategoryGrid/CategoryGrid';
import Products from '@/components/Products/Products';
import PromoBanner from '@/components/PromoBanner/PromoBanner';
import StoreHero from '@/components/StoreHero/StoreHero';
import TrustStrip from '@/components/TrustStrip/TrustStrip';
import { BRAND } from '@/config/brand';

export default function Home() {
  const [activeFilter, setActiveFilter] = useState('All');

  function scrollToCatalog(nextFilter: string) {
    setActiveFilter(nextFilter);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <title>{BRAND.name}</title>
      <StoreHero
        onShopBestsellers={() => scrollToCatalog('All')}
        onShopSale={() => scrollToCatalog('On Sale')}
      />
      <TrustStrip />
      <CategoryGrid />
      <Products activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      <PromoBanner onShopSale={() => scrollToCatalog('On Sale')} />
      <BrandStrip />
    </>
  );
}
