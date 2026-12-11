import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckSquare,
  Eye,
  EyeOff,
  FileCheck2,
  Loader2,
  Lock,
  User,
} from 'lucide-react';

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [data, setData] = useState({
    Username: '',
    Password: '',
  });

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setData((currData) => ({
      ...currData,
      [name]: value,
    }));
  };

  const handleSubmit_ = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const response = await axios.post('https://qnex.onrender.com/loginUser', data, {
        withCredentials: true,
      });

      if (!response.data.flag) {
        setMsg(response.data.message || 'Invalid credentials');
        setOpen(true);
        return;
      } else if (response.data.login === 'true') {
        Cookies.set('login', response.data.login);
        Cookies.set('username', response.data.username);
        Cookies.set('name', response.data.name);
        navigate('/dashboard');
        return;
      } else {
        setMsg('Login before you proceed');
        setOpen(true);
      }
      setData({ Username: '', Password: '' });
    } catch (err) {
      console.error(err);
      setMsg('Unable to sign in right now. Please try again.');
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const action = (
    <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
      <CloseIcon fontSize="small" />
    </IconButton>
  );

  const featurePills = [
    { label: 'Tests', icon: <CheckSquare className="h-3.5 w-3.5 text-[#2B7DE9]" /> },
    { label: 'Review', icon: <FileCheck2 className="h-3.5 w-3.5 text-[#2B7DE9]" /> },
    { label: 'Analytics', icon: <BarChart3 className="h-3.5 w-3.5 text-[#2B7DE9]" /> },
    { label: 'AI Tutor', icon: <Bot className="h-3.5 w-3.5 text-[#2B7DE9]" /> },
  ];

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F7FB] px-4 py-10 sm:px-6 lg:px-12"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20% 30%, rgba(59, 130, 246, 0.08), transparent 50%)',
      }}
    >
      <div className="qnex-dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-12 lg:flex-row lg:items-center lg:justify-between">
        {/* Left Brand & Value Column (55% on desktop) */}
        <section className="w-full space-y-6 lg:w-[55%]" aria-label="QNeX welcome">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2B7DE9] to-[#1D63DC] text-xl font-extrabold text-white shadow-[0_6px_18px_rgba(43,125,233,0.3)]">
              Q
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#2B7DE9]">
              QNEX WORKSPACE
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#0F172A] lg:text-5xl">
              Smart test management for focused learning.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[#475569]">
              Create AI-assisted assessments, practice with instant feedback, and organize every quiz in one polished workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {featurePills.map((pill) => (
              <span
                key={pill.label}
                className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#334155] shadow-xs"
              >
                {pill.icon}
                <span>{pill.label}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Right Auth Card (45% on desktop) */}
        <section className="flex w-full justify-center lg:w-[45%] lg:justify-end">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
            <div className="flex justify-end">
              <p className="text-xs font-medium text-[#64748B]">
                New to QNeX?{' '}
                <Link
                  to="/signup"
                  className="font-bold text-[#2B7DE9] transition-colors hover:text-[#1D63DC] hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2B7DE9]">
                WELCOME BACK
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#0F172A]">Login</h2>
            </div>

            <form onSubmit={handleSubmit_} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-semibold text-[#334155]"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-username"
                    type="text"
                    name="Username"
                    value={data.Username}
                    onChange={handleInputChange}
                    placeholder="Enter your username"
                    autoComplete="username"
                    required
                    className="qnex-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334155]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="Password"
                    value={data.Password}
                    onChange={handleInputChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="qnex-input pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#64748B] transition-colors hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="qnex-btn-primary group mt-2 w-full py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#94A3B8]">
              Secure workspace session • Powered by QNeX
            </p>
          </div>
        </section>
      </div>

      <Snackbar
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        action={action}
      >
        <Alert variant="filled" severity="error" sx={{ width: '100%' }}>
          {msg}
        </Alert>
      </Snackbar>
    </div>
  );
}

export { Login };
