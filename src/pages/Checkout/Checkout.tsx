import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import { apiClient, getCheckoutReturnUrl } from '@/api/client';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { BRAND } from '@/config/brand';
import { EGYPT_PHONE_REGEX } from '@/utils/formSchemas';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

function isSafeCheckoutUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'checkout.stripe.com' || parsed.hostname.endsWith('.stripe.com'))
    );
  } catch {
    return false;
  }
}

const CHECKOUT_SCHEMA = z.object({
  city: z
    .string()
    .trim()
    .min(1, 'Address is required')
    .min(3, 'Address must be at least 3 characters'),
  details: z.string(),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(EGYPT_PHONE_REGEX, 'Phone number is not valid (01234567891)'),
});

export default function Checkout() {
  const [isLoading, setIsLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { id } = useParams();

  function handleCheckout(data: { city: string; details: string; phone: string }) {
    if (!id) {
      setErr('Missing cart ID. Please return to your bag.');
      return;
    }
    setIsLoading(true);
    setErr(null);

    void apiClient
      .post<{ status?: string; session?: { url?: string } }>(
        `/orders/checkout-session/${id}`,
        { ...data, city: data.city.trim() },
        {
          params: { url: getCheckoutReturnUrl() },
        },
      )
      .then((response) => {
        setIsLoading(false);
        const sessionUrl = response.data.session?.url;
        if (response.data.status === 'success' && sessionUrl && isSafeCheckoutUrl(sessionUrl)) {
          window.location.href = sessionUrl;
          return;
        }
        setErr('Unable to start checkout session. Please try again.');
      })
      .catch((error: unknown) => {
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { city: '', details: '', phone: '' },
    onSubmit: handleCheckout,
    validate: validateWithZod(CHECKOUT_SCHEMA),
  });

  return (
    <>
      <title>{`Checkout | ${BRAND.name}`}</title>
      <div className="container py-12">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight">
              Checkout
            </h1>
          </CardHeader>
          <CardContent>
            {err && <FormAlert message={err} />}
            <form method="post" noValidate className="space-y-4" onSubmit={formik.handleSubmit}>
              <FormField
                id="details"
                name="details"
                label="Details"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.details}
                error={formik.touched.details && formik.errors.details}
              />
              <FormField
                id="city"
                name="city"
                label="Address*"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.city}
                error={formik.touched.city && formik.errors.city}
              />
              <FormField
                id="phone"
                name="phone"
                type="tel"
                label="Phone Number*"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.phone}
                error={formik.touched.phone && formik.errors.phone}
              />
              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span className="sr-only">Submitting...</span>
                  </>
                ) : (
                  'Checkout'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
