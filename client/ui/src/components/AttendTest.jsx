import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardPaste,
  Clock,
  Keyboard,
  KeyRound,
  LayoutGrid,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { Badge, Button, Card, Input, useToast } from './ui';

function AttendTest() {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const auth = async () => {
      try {
        const login = Cookies.get('login');
        const response = await axios.post(
          'http://localhost:8080/authenticate',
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

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [testId, setTestId] = useState('');

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTestId(text.trim());
        setErrorMsg('');
      }
    } catch {
      toast('Clipboard access unavailable. Please type or paste manually.', 'info');
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (loading) return;

    const trimmed = testId.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a valid Test ID.');
      toast('Please enter a valid Test ID.', 'error');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axios.get(`http://localhost:8080/findtest/${trimmed}`);
      if (response.data.find) {
        navigate(`/Test/${trimmed}`, { state: response.data.find });
      } else {
        setErrorMsg(response.data.message || 'Test ID not found.');
        toast('Test ID not found!', 'error');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Unable to look up Test ID. Please try again.');
      toast('Unable to look up Test ID. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Attend Test"
      subtitle="Enter a Test ID to launch a distraction-free exam session."
    >
      <div className="flex min-h-[calc(100vh-260px)] items-center justify-center py-4">
        <Card className="w-full max-w-lg p-7 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Join assessment</h2>
                <p className="text-xs text-[#64748B]">Paste your shareable quiz code below.</p>
              </div>
            </div>
            <Badge tone="mono">FOCUS</Badge>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="testId"
                className="mb-1.5 block text-xs font-semibold text-[#334155]"
              >
                Test ID
              </label>
              <div className="flex gap-2">
                <Input
                  id="testId"
                  type="text"
                  mono
                  value={testId}
                  onChange={(e) => {
                    setTestId(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  error={errorMsg}
                  placeholder="e.g., QNX4821"
                  wrapperClassName="flex-1"
                  autoComplete="off"
                />
                <Button
                  variant="secondary"
                  onClick={handlePaste}
                  title="Paste Test ID from clipboard"
                  aria-label="Paste Test ID from clipboard"
                  className="h-[42px] shrink-0"
                >
                  <ClipboardPaste className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
                  <span className="hidden sm:inline">Paste</span>
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="group w-full"
            >
              <span>{loading ? 'Verifying Test ID...' : 'Start Assessment'}</span>
              {!loading && (
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              )}
            </Button>
          </form>

          <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[#F1F5F9] pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2 text-[11px] font-medium text-[#475569]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
              <span>Live timer</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2 text-[11px] font-medium text-[#475569]">
              <Keyboard className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
              <span>Keys A / B / C</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2 text-[11px] font-medium text-[#475569]">
              <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
              <span>Quick jump</span>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

export { AttendTest };
