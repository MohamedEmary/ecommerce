import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { apiClient } from '@/api/client';
import AuthShell from '@/components/AuthShell/AuthShell';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/Auth/authContext';
import { strongPasswordSchema } from '@/utils/formSchemas';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

const RESET_PASSWORD_SCHEMA = z.object({
  email: z.string(),
  newPassword: strongPasswordSchema,
});

export default function ResetPassword() {
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { setUserToken } = useAuth();
  const navigate = useNavigate();

  function handleReset(data: { email: string; newPassword: string }) {
    setIsLoading(true);
    setErr(null);
    apiClient
      .put<{ token?: string }>('/auth/resetPassword', data)
      .then((res) => {
        setIsLoading(false);
        const token = res.data.token;
        if (res.status === 200 && typeof token === 'string' && token.length > 0) {
          setErr(null);
          toast.success('Password has been reset successfully');
          localStorage.removeItem('email');
          setUserToken(token);
          localStorage.setItem('authToken', token);
          void navigate('/');
          return;
        }
        setErr('Unable to reset password. Please try again.');
      })
      .catch((error: unknown) => {
        toast.error('Something went wrong, please try again');
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: {
      email: localStorage.getItem('email') ?? '',
      newPassword: '',
    },
    onSubmit: handleReset,
    validate: validateWithZod(RESET_PASSWORD_SCHEMA),
  });

  return (
    <AuthShell
      pageTitle="Reset Password"
      title="Reset password"
      description="Choose a strong password with at least 8 characters, a number, and a symbol."
    >
      {err && <FormAlert message={err} />}
      <form method="post" className="space-y-4" onSubmit={formik.handleSubmit}>
        <FormField
          id="newPassword"
          name="newPassword"
          type="password"
          label="New Password"
          autoComplete="new-password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.newPassword}
          error={formik.touched.newPassword && formik.errors.newPassword}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit'}
        </Button>
      </form>
    </AuthShell>
  );
}
