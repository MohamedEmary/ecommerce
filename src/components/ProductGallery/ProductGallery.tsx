import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface ProductGalleryProps {
  images: string[];
  title: string;
  discountPercent: number | null;
}

export default function ProductGallery({ images, title, discountPercent }: ProductGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi]);

  function scrollTo(index: number) {
    emblaApi?.scrollTo(index);
    setSelectedIndex(index);
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-muted">
        {discountPercent !== null && (
          <Badge variant="sale" className="absolute left-4 top-4 z-10">
            -{discountPercent}% OFF
          </Badge>
        )}
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {images.map((src, index) => (
              <div key={`${src}-${index}`} className="aspect-[3/4] min-w-0 flex-[0_0_100%] bg-card">
                <img
                  src={src}
                  alt={`${title} ${index + 1}`}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  loading={index === 0 ? undefined : 'lazy'}
                  className="h-full w-full object-contain object-center"
                />
              </div>
            ))}
          </div>
        </div>
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => emblaApi?.scrollPrev()}
              className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-xs hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => emblaApi?.scrollNext()}
              className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-xs hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((src, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                aria-label={`View image ${index + 1}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => scrollTo(index)}
                className={`aspect-[3/4] overflow-hidden rounded-lg border bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive ? 'border-2 border-primary' : 'border-border hover:border-foreground/40'
                }`}
              >
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  fetchPriority="low"
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
