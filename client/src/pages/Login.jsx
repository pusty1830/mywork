import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { APP_NAME, APP_SUBTITLE, APP_INITIAL } from '../branding.js';
import { NAV_BY_KEY } from '../navigation.js';

export default function Login() {
  const { user, loginGoogle, loginEmail, registerEmail } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const homePath = NAV_BY_KEY.dashboard.path;
  if (user) return <Navigate to={homePath} replace />;

  async function handleGoogle() {
    try {
      setBusy(true);
      await loginGoogle();
      navigate(homePath);
    } catch (e) {
      toast.error(e.message || 'Google sign-in failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setBusy(true);
      if (mode === 'register') {
        await registerEmail(form.email, form.password, form.name);
        toast.success('Account created');
      } else {
        await loginEmail(form.email, form.password);
        toast.success('Welcome back');
      }
      navigate(homePath);
    } catch (e) {
      toast.error(e.message?.replace('Firebase: ', '') || 'Auth failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-bg">
      <div className="w-full max-w-sm animate-slideUp">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/15 text-accent text-2xl font-bold mb-3">{APP_INITIAL}</div>
          <h1 className="text-2xl font-bold">{APP_NAME}</h1>
          <p className="text-sm text-muted mt-1">{APP_SUBTITLE}</p>
        </div>

        <button
          onClick={handleGoogle}
          disabled={busy}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-card border border-border hover:border-accent/40 press disabled:opacity-50"
        >
          <FcGoogle className="text-xl" />
          <span className="text-sm font-medium">Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] text-muted font-mono">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <Field icon={<FiUser />} type="text" placeholder="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          )}
          <Field icon={<FiMail />} type="email" placeholder="Email" required value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Field icon={<FiLock />} type="password" placeholder="Password" required value={form.password} onChange={(v) => setForm({ ...form, password: v })} />

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-accent text-bg font-semibold press disabled:opacity-50"
          >
            {busy ? '...' : mode === 'register' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="w-full mt-4 text-xs text-muted hover:text-accent"
        >
          {mode === 'login' ? "No account yet? Create one" : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}

function Field({ icon, type, placeholder, value, onChange, required }) {
  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">{icon}</div>
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-10 pr-3 py-3 rounded-xl bg-card border border-border focus:outline-none focus:border-accent/60 text-sm placeholder:text-muted"
      />
    </div>
  );
}
