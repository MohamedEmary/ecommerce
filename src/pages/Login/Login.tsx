import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { apiClient } from '@/api/client';
import AuthShell from '@/components/AuthShell/AuthShell';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/Auth/authContext';
import { emailSchema } from '@/utils/formSchemas';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

const DEMO_CREDENTIALS = { email: 'demo1@demo.com', password: '123456@demo' };

const LOGIN_SCHEMA = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export default function Login() {
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { setUserToken } = useAuth();
  const navigate = useNavigate();

  function handleLogin(data: { email: string; password: string }) {
    setIsLoading(true);
    setErr(null);
    apiClient
      .post<{ message?: string; token?: string }>('/auth/signin', data)
      .then((res) => {
        setIsLoading(false);
        const token = res.data.token;
        if (res.data.message === 'success' && typeof token === 'string' && token.length > 0) {
          setUserToken(token);
          localStorage.setItem('authToken', token);
          setErr(null);
          void navigate('/');
          return;
        }
        setErr('Unable to sign in. Please try again.');
      })
      .catch((error: unknown) => {
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    onSubmit: handleLogin,
    validate: validateWithZod(LOGIN_SCHEMA),
  });

  return (
    <AuthShell
      pageTitle="Login"
      title="Welcome back"
      description="Sign in to access your bag, wishlist, and faster checkout."
      footer={
        <p className="text-secondary-foreground">
          New here?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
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
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.password}
          error={formik.touched.password && formik.errors.password}
        />

        <div className="flex justify-end">
          <Link to="/forgotPassword" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <Button type="submit" size="lg" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Submitting...</span>
              </>
            ) : (
              'Login'
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isLoading}
            onClick={() => handleLogin(DEMO_CREDENTIALS)}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Submitting...</span>
              </>
            ) : (
              'Login as guest'
            )}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
