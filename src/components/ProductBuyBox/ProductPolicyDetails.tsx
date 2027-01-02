import { RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { BRAND, formatEgp } from '@/config/brand';

const POLICY_PERKS = [
  {
    icon: Truck,
    title: 'Free Express Shipping',
    description: `Orders over ${formatEgp(BRAND.freeShippingThreshold)} arrive in 1-3 business days.`,
  },
  {
    icon: RotateCcw,
    title: '30-Day Easy Returns',
    description: 'Free doorstep exchange or full refund. Cash on delivery available.',
  },
  {
    icon: ShieldCheck,
    title: 'Authenticity Guarantee',
    description: 'Verified original products sourced from authorized partners.',
  },
];

export default function ProductPolicyDetails({ description }: ProductPolicyDetailsProps) {
  return (
    <>
      <div className="divide-y divide-border border-y border-border">
        {POLICY_PERKS.map(({ icon: Icon, title, description: perkText }) => (
          <div key={title} className="flex items-start gap-3 py-3.5">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em]">
                {title}
              </p>
              <p className="text-xs text-secondary-foreground">{perkText}</p>
            </div>
          </div>
        ))}
      </div>

      <Accordion type="single" collapsible defaultValue="description">
        <AccordionItem value="description">
          <AccordionTrigger>Product Description</AccordionTrigger>
          <AccordionContent>{description ?? 'No description available.'}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping & Delivery</AccordionTrigger>
          <AccordionContent>
            Standard delivery takes 1-3 business days across Egypt. Express shipping is free on
            orders over {formatEgp(BRAND.freeShippingThreshold)}.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns & Exchanges</AccordionTrigger>
          <AccordionContent>
            Return unused items within 30 days for an exchange or full refund.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}

interface ProductPolicyDetailsProps {
  description?: string;
}
