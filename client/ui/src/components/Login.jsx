import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  User,
} from 'lucide-react';
import { AuthBackground, Button, Input, useToast } from './ui';

function Login() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [data, setData] = useState({
    Username: '',
    Password: '',
  });

  const triggerError = (message) => {
    setErrorMsg(message);
    setShakeKey((k) => k + 1);
    toast(message, 'error');
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    if (errorMsg) setErrorMsg('');
    setData((currData) => ({
      ...currData,
      [name]: value,
    }));
  };

  const handleSubmit_ = async (event) => {
    event.preventDefault();
    if (loading) return;

    if (!data.Username.trim() || !data.Password) {
      triggerError('Please enter both your username and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axios.post('http://localhost:8080/loginUser', data, {
        withCredentials: true,
      });

      if (!response.data.flag) {
        triggerError(response.data.message || 'Invalid credentials');
        return;
      } else if (response.data.login === 'true') {
        Cookies.set('login', response.data.login);
        Cookies.set('username', response.data.username);
        Cookies.set('name', response.data.name);
        toast(`Welcome back, ${response.data.name || response.data.username}.`, 'success');
        navigate('/dashboard');
        return;
      } else {
        triggerError('Login before you proceed');
      }
      setData({ Username: '', Password: '' });
    } catch (err) {
      console.error(err);
      triggerError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const highlights = [
    {
      icon: CheckCircle2,
      title: 'Distraction-free testing',
      desc: 'Focused exam mode with keyboard shortcuts and live timers.',
    },
    {
      icon: Sparkles,
      title: 'AI-assisted authoring',
      desc: 'Generate structured quizzes quickly from a topic prompt.',
    },
    {
      icon: BarChart3,
      title: 'Clear score breakdowns',
      desc: 'Track attempts over time and review every answer side by side.',
    },
  ];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-10">
      <AuthBackground />

      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial Brand Showcase */}
        <section className="space-y-7 lg:col-span-6" aria-label="QNeX overview">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] backdrop-blur-md">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#4F46E5] text-xs font-extrabold text-white">
              Q
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#334155]">
              QNEX WORKSPACE
            </span>
          </div>

          <div className="space-y-3.5">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-[#0F172A] sm:text-[46px]">
              Assessments crafted for{' '}
              <span className="text-[#4F46E5]">deep focus.</span>
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-[#475569]">
              Build crisp quizzes, run timed practice sessions, and review every result in a calm, high-contrast workspace.
            </p>
          </div>

          <div className="hidden space-y-4 pt-2 sm:block">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/75 text-[#4F46E5] shadow-xs backdrop-blur-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                    <p className="text-xs text-[#64748B]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Elevated Frosted Auth Card */}
        <section className="flex w-full justify-center lg:col-span-6 lg:justify-end">
          <div
            key={shakeKey}
            className={`w-full max-w-[420px] rounded-2xl border border-white/70 bg-white/85 p-7 shadow-[0_24px_60px_-22px_rgba(15,23,42,0.18),0_2px_6px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:p-8 ${
              shakeKey > 0 ? 'qnex-shake' : 'qnex-page-enter'
            }`}
          >
            {/* Sliding Login / Sign Up Switcher */}
            <div className="relative grid grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]/80 p-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1 top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-lg bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-transform duration-200 ease-out"
                style={{ transform: 'translateX(0%)' }}
              />
              <span className="relative z-10 py-2 text-center text-xs font-bold text-[#0F172A]">
                Login
              </span>
              <Link
                to="/signup"
                className="relative z-10 py-2 text-center text-xs font-semibold text-[#64748B] transition-colors hover:text-[#0F172A]"
              >
                Sign Up
              </Link>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-bold tracking-[-0.025em] text-[#0F172A]">
                Welcome back
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Sign in with your QNeX username to continue.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit_} className="mt-5 space-y-4" noValidate>
              <Input
                id="login-username"
                label="Username"
                icon={User}
                type="text"
                name="Username"
                value={data.Username}
                onChange={handleInputChange}
                placeholder="Enter your username"
                autoComplete="username"
                required
              />

              <Input
                id="login-password"
                label="Password"
                icon={Lock}
                type={showPassword ? 'text' : 'password'}
                name="Password"
                value={data.Password}
                onChange={handleInputChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="rounded-lg p-1 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="group mt-1 w-full"
              >
                <span>{loading ? 'Signing in...' : 'Sign in to QNeX'}</span>
                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-[#64748B]">
              New to QNeX?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#4F46E5] transition-colors hover:text-[#4338CA] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export { Login };
