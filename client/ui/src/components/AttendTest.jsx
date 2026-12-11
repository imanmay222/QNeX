import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AppShell } from './AppShell';

function AttendTest() {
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
  const [severity, setSeverity] = useState('error');
  const [loading, setLoading] = useState(false);
  const [testId, setTestId] = useState('');

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setTestId(text.trim());
    } catch {
      setMsg('Clipboard access unavailable. Please type or paste manually.');
      setSeverity('info');
      setOpen(true);
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!testId.trim() || loading) {
      if (!testId.trim()) {
        setMsg('Please enter a valid Quiz ID.');
        setSeverity('error');
        setOpen(true);
      }
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`https://qnex.onrender.com/findtest/${testId.trim()}`);
      if (response.data.find) {
        navigate(`/Test/${testId.trim()}`, { state: response.data.find });
      } else {
        setMsg('Test ID not found!');
        setSeverity('error');
        setOpen(true);
      }
    } catch (err) {
      console.error(err);
      setMsg('Unable to look up Test ID. Please try again.');
      setSeverity('error');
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

  return (
    <AppShell
      title="Attend Test"
      subtitle="Join a live assessment with your Quiz ID"
    >
      <div className="flex min-h-[calc(100vh-190px)] items-center justify-center py-8">
        <div className="qnex-card w-full max-w-lg p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2B7DE9]">
              <KeyRound className="h-6 w-6" />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#2B7DE9]">
                Quiz Lobby
              </span>
              <h2 className="text-xl font-bold text-[#0F172A]">Enter Quiz ID</h2>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            Paste the quiz code shared by your instructor or generated in your Create Test studio to launch a focused exam session.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="testId" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Quiz ID
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="testId"
                  value={testId}
                  onChange={(e) => setTestId(e.target.value)}
                  placeholder="e.g., QNX12345"
                  className="qnex-input font-semibold tracking-wide"
                />
                <button
                  type="button"
                  onClick={handlePaste}
                  className="qnex-btn-secondary shrink-0 px-3.5"
                  title="Paste from clipboard"
                >
                  <ClipboardPaste className="h-4 w-4 text-[#2B7DE9]" />
                  <span className="hidden sm:inline">Paste</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="qnex-btn-primary group w-full py-3"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Quiz ID...</span>
                </>
              ) : (
                <>
                  <span>Start Assessment</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[#F1F5F9] pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-xs font-medium text-[#475569]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
              <span>Instant question palette</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-xs font-medium text-[#475569]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#6366F1]" />
              <span>Socratic AI hint drawer</span>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#94A3B8]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Direct answers stay locked in Tutor Mode during active exams</span>
          </p>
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

export { AttendTest };
