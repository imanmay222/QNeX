import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {
  Award,
  CheckCircle2,
  Edit3,
  Layers,
  Loader2,
  Lock,
  Mail,
  Save,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { AppShell } from './AppShell';

function Settings() {
  const navigate = useNavigate();

  useEffect(() => {
    const auth = async () => {
      try {
        const login = Cookies.get('login');
        const response = await axios.post(
          'https://qnex.onrender.com/authenticate',
          { login },
          { withCredentials: true }
        );
        if (response.data.flag === 'false') {
          navigate('/');
        }
      } catch (err) {
        console.error(err.message);
      }
    };
    auth();
  }, [navigate]);

  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [severity, setSeverity] = useState('info');
  const [name, setName] = useState(Cookies.get('name') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState({ attempted: 0, totalQuizzes: 0, avgScore: 0 });
  const usernameHandle = Cookies.get('username') || 'learner';

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const username = Cookies.get('username');
      try {
        const [userRes, dataRes, testsRes] = await Promise.all([
          axios.post('https://qnex.onrender.com/userData', { username }, { withCredentials: true }),
          axios.post('https://qnex.onrender.com/getData', { username }, { withCredentials: true }),
          axios.get(`https://qnex.onrender.com/reviewTest/${username}`),
        ]);

        if (!active) return;

        const details = userRes.data?.data_;
        if (Array.isArray(details) && details[0]) {
          setName(details[0].name || '');
          setEmail(details[0].email || '');
          setPassword('');
        }

        const attempted = Math.max(0, Number(dataRes.data?.T) || 0);
        const totalQuizzes = Math.max(0, Number(dataRes.data?.Q) || 0);
        const tests = Array.isArray(testsRes.data?.Tests) ? testsRes.data.Tests : [];
        const avg = tests.length
          ? Math.round(
              tests.reduce((acc, t) => acc + ((Number(t.score) || 0) / (Number(t.totalScore) || 1)) * 100, 0) /
                tests.length
            )
          : 0;
        setStats({ attempted, totalQuizzes, avgScore: avg });
      } catch (err) {
        console.error(err);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const handleToggleEditOrSave = async () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    if (saving) return;
    setSaving(true);
    try {
      const username = Cookies.get('username');
      await axios.post(
        'https://qnex.onrender.com/deleteUser',
        { username },
        { withCredentials: true }
      );

      const response = await axios.post(
        'https://qnex.onrender.com/saveUser',
        { Name: name, Email: email, Password: password },
        { withCredentials: true }
      );

      const preUserName = response.data?.userCookie;
      let updateMsg = response.data?.message || 'Profile updated successfully';
      let updateFlag = response.data?.flag || 'success';

      if (preUserName) {
        const updateUsername = await axios.post(
          'https://qnex.onrender.com/updateReviewUser',
          { preUserName, username },
          { withCredentials: true }
        );
        updateMsg = updateUsername.data?.message || updateMsg;
        updateFlag = updateUsername.data?.flag || updateFlag;
      }

      if (response.data?.name) {
        Cookies.set('name', response.data.name);
      }
      if (response.data?.username) {
        Cookies.set('username', response.data.username);
      }

      setMsg(updateMsg);
      setSeverity(updateFlag);
      setOpen(true);
      setIsEditing(false);
      setPassword('');
    } catch (err) {
      console.error(err);
      setMsg('Unable to update profile right now.');
      setSeverity('error');
      setOpen(true);
    } finally {
      setSaving(false);
    }
  };

  const action = (
    <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
      <CloseIcon fontSize="small" />
    </IconButton>
  );

  return (
    <AppShell
      title="Profile"
      subtitle="Manage your QNeX identity and track learning readiness"
    >
      <div className="space-y-6">
        {/* Profile Header Card */}
        <section className="qnex-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2B7DE9] to-[#1D63DC] text-2xl font-extrabold text-white shadow-sm">
              {(name || usernameHandle).charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-[#0F172A]">{name || 'QNeX Learner'}</h2>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                  Active Workspace
                </span>
              </div>
              <p className="mt-0.5 text-sm font-medium text-[#64748B]">@{usernameHandle}</p>
              {email && <p className="mt-0.5 text-xs text-[#94A3B8]">{email}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#334155]">
            <Shield className="h-4 w-4 text-[#2DD4BF]" />
            <span>Authenticated Session</span>
          </div>
        </section>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Account & Security Form Card */}
          <section className="qnex-card p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b border-[#F1F5F9] pb-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">Account & Security</h3>
                <p className="text-xs text-[#64748B]">
                  Update your display name, email address, or account password
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleEditOrSave}
                disabled={saving}
                className={
                  isEditing
                    ? 'inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#059669] disabled:opacity-60'
                    : 'qnex-btn-primary px-4 py-2 text-xs'
                }
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : isEditing ? (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Profile</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="profile-name"
                    type="text"
                    name="username"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!isEditing}
                    className="qnex-input pl-10 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-email" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="profile-email"
                    type="text"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!isEditing}
                    className="qnex-input pl-10 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-password" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="profile-password"
                    type="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isEditing ? 'Enter new password' : '••••••••••••'}
                    disabled={!isEditing}
                    className="qnex-input pl-10 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Learning Snapshot & Future AI Mastery Card */}
          <section className="space-y-6 lg:col-span-5">
            <div className="qnex-card p-6">
              <h3 className="text-base font-semibold text-[#0F172A]">Learning Snapshot</h3>
              <p className="mt-0.5 text-xs text-[#64748B]">Your live assessment metrics</p>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                  <CheckCircle2 className="mx-auto h-4 w-4 text-[#3B82F6]" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#0F172A]">{stats.attempted}</p>
                  <p className="text-[11px] font-medium text-[#64748B]">Attempted</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                  <Award className="mx-auto h-4 w-4 text-[#2DD4BF]" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#0F172A]">{stats.avgScore}%</p>
                  <p className="text-[11px] font-medium text-[#64748B]">Avg Score</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                  <Layers className="mx-auto h-4 w-4 text-[#6366F1]" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#0F172A]">{stats.totalQuizzes}</p>
                  <p className="text-[11px] font-medium text-[#64748B]">Quizzes</p>
                </div>
              </div>
            </div>

            <div className="qnex-card border-[#E0E7FF] bg-gradient-to-br from-[#FFFFFF] to-[#EEF2FF]/60 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold text-[#4F46E5]">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Mastery Readiness
                </span>
                <span className="text-[11px] font-semibold text-[#64748B]">RAG Ready</span>
              </div>

              <h3 className="mt-3 text-base font-bold text-[#0F172A]">
                Topic Mastery & AI Recommendations
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Adaptive mini-quizzes and citation-backed weak-spot drills will appear here as your knowledge base grows.
              </p>

              <div className="mt-4 space-y-2.5">
                {[
                  { topic: 'Core Concepts Recall', pct: Math.min(100, Math.max(35, stats.avgScore || 72)) },
                  { topic: 'Problem Solving Speed', pct: Math.min(100, Math.max(40, (stats.attempted || 2) * 18)) },
                ].map((bar) => (
                  <div key={bar.topic}>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-[#334155]">
                      <span>{bar.topic}</span>
                      <span>{bar.pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#6366F1]"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/createTest"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#C7D2FE] bg-white px-4 py-2.5 text-xs font-bold text-[#4F46E5] transition hover:bg-[#EEF2FF]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Create Practice Quiz with AI</span>
              </Link>
            </div>
          </section>
        </div>
      </div>

      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={action}
      >
        <Alert variant="filled" severity={severity}>
          {msg}
        </Alert>
      </Snackbar>
    </AppShell>
  );
}

export default Settings;
