import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  ArrowRight,
  Calendar,
  FileCheck2,
  Hash,
  Search,
  Sparkles,
} from 'lucide-react';
import { AppShell } from './AppShell';

function ReviewTest() {
  const navigate = useNavigate();
  const [test, setTest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `https://qnex.onrender.com/reviewTest/${Cookies.get('username')}`,
          { withCredentials: true }
        );
        if (!active) return;
        setTest(Array.isArray(response.data.Tests) ? response.data.Tests : []);
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const handleTestReview = async (test_id) => {
    const username = Cookies.get('username');
    try {
      await axios.get(`https://qnex.onrender.com/reviewTest/${username}/${test_id}`);
    } catch (err) {
      console.error(err.message);
    }
    navigate(`/reviewtest/${username}/${test_id}`, { state: test_id });
  };

  const filteredTests = test.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.testTitle || '').toLowerCase().includes(q) ||
      (item.test_id || '').toLowerCase().includes(q)
    );
  });

  return (
    <AppShell
      title="Review Test"
      subtitle="Performance archive — inspect past attempts and citation-backed explanations"
    >
      <div className="space-y-6">
        {/* Top Filter & Summary Strip */}
        <div className="qnex-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2B7DE9]">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Completed Assessments</h2>
              <p className="text-xs text-[#64748B]">
                {test.length} submission{test.length === 1 ? '' : 's'} recorded in your workspace
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by quiz title or ID..."
              className="qnex-input pl-10"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="qnex-card flex animate-pulse items-center justify-between p-6">
                <div className="space-y-3">
                  <div className="h-4 w-44 rounded bg-[#E2E8F0]" />
                  <div className="h-3 w-28 rounded bg-[#F1F5F9]" />
                  <div className="h-8 w-28 rounded-full bg-[#E2E8F0]" />
                </div>
                <div className="h-20 w-20 rounded-full bg-[#F1F5F9]" />
              </div>
            ))}
          </div>
        ) : filteredTests.length === 0 ? (
          <div className="qnex-card flex flex-col items-center justify-center p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2B7DE9]">
              <Sparkles className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0F172A]">
              {test.length === 0 ? 'No Completed Tests Found' : 'No matching tests'}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {test.length === 0
                ? 'Take an assessment first to unlock score breakdowns and AI tutor explanations.'
                : 'Try clearing your search filter or entering another quiz ID.'}
            </p>
            {test.length === 0 && (
              <Link to="/attendTest" className="qnex-btn-primary mt-5 rounded-full px-6">
                <span>Attend a Test</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredTests.map(({ test_id, testTitle, attemptedOn, totalScore, score }, i) => {
              const safeTotal = Number(totalScore) || 1;
              const safeScore = Number(score) || 0;
              const pct = Math.round((safeScore / safeTotal) * 100);
              const ringColor = pct >= 75 ? '#2DD4BF' : pct >= 45 ? '#3B82F6' : '#FB7185';

              return (
                <article
                  key={`${test_id}-${i}`}
                  className="qnex-card-interactive flex items-center justify-between gap-5 p-6"
                >
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div>
                      <h3 className="line-clamp-1 text-base font-bold text-[#0F172A]">
                        {testTitle}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-semibold text-[#2563EB]">
                          <Hash className="h-3 w-3" />
                          {test_id}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                          {attemptedOn}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleTestReview(test_id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#2563EB] active:scale-[0.98]"
                      >
                        <span>Review Test</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="h-20 w-20 shrink-0">
                    <CircularProgressbar
                      value={pct}
                      text={`${safeScore}/${safeTotal}`}
                      styles={buildStyles({
                        textSize: '22px',
                        textColor: '#0F172A',
                        pathColor: ringColor,
                        trailColor: '#E2E8F0',
                      })}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export { ReviewTest };
