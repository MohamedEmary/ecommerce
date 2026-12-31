import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { apiClient } from '@/api/client';
import AuthShell from '@/components/AuthShell/AuthShell';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

const VERIFY_CODE_SCHEMA = z.object({
  resetCode: z
    .string()
    .min(1, 'Code is required')
    .regex(/^[0-9]{6}$/, 'Code must be 6 digits'),
});

export default function VerifyCode() {
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  function handleResetCode(data: { resetCode: string }) {
    setIsLoading(true);
    setErr(null);

    apiClient
      .post<{ status?: string }>('/auth/verifyResetCode', data)
      .then((res) => {
        setIsLoading(false);
        if (res.data.status === 'Success') {
          setErr(null);
          void navigate('resetPassword');
          return;
        }
        setErr('Reset code could not be verified. Please try again.');
      })
      .catch((error: unknown) => {
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { resetCode: '' },
    onSubmit: handleResetCode,
    validate: validateWithZod(VERIFY_CODE_SCHEMA),
  });

  return (
    <AuthShell
      pageTitle="Verify Code"
      title="Verify code"
      description="Please enter the 6 digit code we sent via email."
    >
      {err && <FormAlert message={err} />}
      <form method="post" noValidate className="space-y-4" onSubmit={formik.handleSubmit}>
        <FormField
          id="resetCode"
          name="resetCode"
          label="6 Digit Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.resetCode}
          error={formik.touched.resetCode && formik.errors.resetCode}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span className="sr-only">Submitting...</span>
            </>
          ) : (
            'Submit'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
