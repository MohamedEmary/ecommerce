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
import { useAuth } from '@/context/Auth/authContext';
import { EGYPT_PHONE_REGEX, emailSchema, strongPasswordSchema } from '@/utils/formSchemas';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { validateWithZod } from '@/utils/validateWithZod';

const REGISTER_SCHEMA = z
  .object({
    name: z.string().trim().min(1, 'Name is required').min(3, 'Name must be at least 3 characters'),
    email: emailSchema,
    password: strongPasswordSchema,
    rePassword: z.string().min(1, 'Confirm password is required'),
    phone: z
      .string()
      .min(1, 'Phone number is required')
      .regex(EGYPT_PHONE_REGEX, 'Phone number is not valid (01012345678)'),
  })
  .refine((data) => data.password === data.rePassword, {
    message: 'Passwords do not match',
    path: ['rePassword'],
  });

export default function Register() {
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { setUserToken } = useAuth();
  const navigate = useNavigate();

  function handleRegister(data: {
    name: string;
    email: string;
    password: string;
    rePassword: string;
    phone: string;
  }) {
    setIsLoading(true);
    setErr(null);
    apiClient
      .post<{ message?: string; token?: string }>('/auth/signup', {
        ...data,
        name: data.name.trim(),
        email: data.email.trim(),
      })
      .then((res) => {
        setIsLoading(false);
        const token = res.data.token;
        if (res.data.message === 'success' && typeof token === 'string' && token.length > 0) {
          setErr(null);
          toast.success('Account created successfully');
          setUserToken(token);
          localStorage.setItem('authToken', token);
          void navigate('/');
          return;
        }
        setErr('Unable to create account. Please try again.');
      })
      .catch((error: unknown) => {
        toast.error('Please try again');
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', rePassword: '', phone: '' },
    onSubmit: handleRegister,
    validate: validateWithZod(REGISTER_SCHEMA),
  });

  return (
    <AuthShell
      pageTitle="Register"
      title="Create account"
      description="Join for fast checkout, order tracking, and saved wishlists."
      footer={
        <p className="text-secondary-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      {err && <FormAlert message={err} />}
      <form method="post" noValidate className="space-y-4" onSubmit={formik.handleSubmit}>
        <FormField
          id="name"
          name="name"
          label="Name"
          autoComplete="name"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.name}
          error={formik.touched.name && formik.errors.name}
        />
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
          autoComplete="new-password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.password}
          error={formik.touched.password && formik.errors.password}
        />
        <FormField
          id="rePassword"
          name="rePassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.rePassword}
          error={formik.touched.rePassword && formik.errors.rePassword}
        />
        <FormField
          id="phone"
          name="phone"
          type="tel"
          label="Phone number (01012345678)"
          autoComplete="tel"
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
            'Register'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
