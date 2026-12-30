import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Logo } from '../components/Logo';
import { api, getErrorMessage } from '../lib/api';
import type { ApiSuccess } from '../types/api';
import type { User } from '../types/user';
import { useAuth } from '../auth/useAuth';

type LoginForm = {
  email: string;
  password: string;
};

type LoginErrors = {
  email?: string;
  password?: string;
};

function validate(form: LoginForm): LoginErrors {
  const errors: LoginErrors = {};

  if (!form.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    errors.email = 'Enter a valid email';
  }

  // Login only checks the password is there. Length rules belong on Register (Day 7).
  if (!form.password) {
    errors.password = 'Password is required';
  }

  return errors;
}


export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate();
  const location = useLocation();

  // Where were they trying to go? ProtectedRoute puts a string here.
  const from = (location.state as { from?: string } | null)?.from ?? '/projects';

  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError(null);

    try {
      const res = await api.post<ApiSuccess<{ user: User; accessToken: string }>>(
        '/auth/login',
        form,
      );

      login(res.data.data.user,res.data.data.accessToken)
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
      >
        <Logo />
        <h1 className="mt-4 mb-6 text-xl font-semibold text-gray-900">Log in</h1>

        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}

        <label className="mt-4 mb-1 block text-sm font-medium text-gray-700" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        />
        {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}

        <Link
          to="/forgot-password"
          className="mt-2 block text-right text-xs font-medium text-teal-700 hover:underline"
        >
          Forgot password?
        </Link>

        {serverError && (
          <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
