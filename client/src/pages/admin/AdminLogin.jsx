import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Bus, Lock, Mail } from 'lucide-react';
import Field from '../../components/Field';
import { Spinner } from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { EMAIL_REGEX, errorMessage } from '../../utils/helpers';

export default function AdminLogin() {
  useDocumentTitle('Owner Login');
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (admin) return <Navigate to={location.state?.from || '/admin'} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = {};
    if (!EMAIL_REGEX.test(email.trim())) found.email = 'Enter a valid email address.';
    if (password.length < 6) found.password = 'Password must be at least 6 characters.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Login failed.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-glow">
            <Bus className="h-7 w-7" />
          </span>
          <h1 className="text-3xl font-extrabold !text-white">Owner Dashboard</h1>
          <p className="mt-1 text-white/70">Sign in to manage AMP TRAVELS</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl bg-white p-8 shadow-2xl">
          {serverError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>
          )}
          <Field label="Email" htmlFor="email" error={errors.email}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="email" type="email" autoComplete="username" className={`input !pl-10 ${errors.email ? 'input-error' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="password" type="password" autoComplete="current-password" className={`input !pl-10 ${errors.password ? 'input-error' : ''}`} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </Field>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading && <Spinner className="h-4 w-4 !text-white" />} {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/60">
          <Link to="/" className="hover:text-brand-400">&larr; Back to website</Link>
        </p>
      </div>
    </div>
  );
}
