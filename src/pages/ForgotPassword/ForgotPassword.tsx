import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { apiClient } from '@/api/client';
import AuthShell from '@/components/AuthShell/AuthShell';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { emailSchema } from '@/utils/formSchemas';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

const FORGOT_PASSWORD_SCHEMA = z.object({
  email: emailSchema,
});

export default function ForgotPassword() {
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  function handleForgotPassword(data: { email: string }) {
    setIsLoading(true);
    setErr(null);

    apiClient
      .post<{ statusMsg?: string }>('/auth/forgotPasswords', data)
      .then((res) => {
        setIsLoading(false);
        if (res.data.statusMsg === 'success') {
          setErr(null);
          toast.success('An email has been sent to you!');
          localStorage.setItem('email', data.email);
          void navigate('verifyCode');
          return;
        }
        setErr('Unable to send reset code. Please try again.');
      })
      .catch((error: unknown) => {
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { email: '' },
    onSubmit: handleForgotPassword,
    validate: validateWithZod(FORGOT_PASSWORD_SCHEMA),
  });

  return (
    <AuthShell
      pageTitle="Forgot Password"
      title="Forgot password"
      description="Enter your email address and we will send a 6-digit verification code."
      footer={
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to login
        </Link>
      }
    >
      {err && <FormAlert message={err} />}
      <form method="post" noValidate className="space-y-4" onSubmit={formik.handleSubmit}>
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email address"
          autoComplete="email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.email}
          error={formik.touched.email && formik.errors.email}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span className="sr-only">Submitting...</span>
            </>
          ) : (
            'Reset Password'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
