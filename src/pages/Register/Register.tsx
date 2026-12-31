import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { apiClient } from '@/api/client';
import AuthShell from '@/components/AuthShell/AuthShell';
import FormAlert from '@/components/FormAlert/FormAlert';
import FormField from '@/components/FormField/FormField';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/Auth/authContext';
import type { ApiErrorBody } from '@/types/models';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const REGISTER_SCHEMA = Yup.object({
  name: Yup.string().required('Name is required').min(3, 'Name must be at least 3 characters'),
  email: Yup.string().required('Email is required').email('Email is not valid'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters long')
    .matches(/[A-Za-z]/, 'Password must contain at least one letter')
    .matches(/\d/, 'Password must contain at least one number')
    .matches(/[!@#$%^&*(),.?":{}|<>+\-_]/, 'Password must contain at least one special character')
    .required('Password is required'),
  rePassword: Yup.string()
    .required('Confirm password is required')
    .oneOf([Yup.ref('password')], 'Passwords do not match'),
  phone: Yup.string()
    .required('Phone number is required')
    .matches(/^01[0-2|5]{1}[0-9]{8}$/, 'Phone number is not valid (123-456-7890)'),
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
      .post<{ message: string; token: string }>('/auth/signup', data)
      .then((res) => {
        setErr(null);
        toast.success('Account created successfully');
        setUserToken(res.data.token);
        localStorage.setItem('authToken', res.data.token);
        setIsLoading(false);
        if (res.data.message === 'success') {
          void navigate('/login');
        }
      })
      .catch((error: AxiosError<ApiErrorBody>) => {
        toast.error('Please try again');
        setIsLoading(false);
        setErr(getApiErrorMessage(error));
      });
  }

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', rePassword: '', phone: '' },
    onSubmit: handleRegister,
    validationSchema: REGISTER_SCHEMA,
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
      <form method="post" className="space-y-4" onSubmit={formik.handleSubmit}>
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
          label="Phone number (123-456-7890)"
          autoComplete="tel"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.phone}
          error={formik.touched.phone && formik.errors.phone}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Register'}
        </Button>
      </form>
    </AuthShell>
  );
}
