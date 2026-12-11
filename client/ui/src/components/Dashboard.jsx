import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { PieChart } from './PieChart';
import { BarGraph } from './BarGraph';

function countAttemptedTests(tests = []) {
  const attemptedTestList = {};
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  for (let i = currentMonth; i > currentMonth - 4; i--) {
    if (i < 1) {
      attemptedTestList[12 + i] = 0;
    } else {
      attemptedTestList[i] = 0;
    }
  }

  for (let i = 0; i < tests.length; i++) {
    if (!tests[i]?.attemptedOn) continue;
    const date = tests[i].attemptedOn.split('-');
    const year = parseInt(date[0], 10);
    const month = parseInt(date[1], 10);

    if (
      (year === currentYear || year === currentYear - 1) &&
      ((currentMonth - 3 < 1 && month - 12 >= currentMonth - 3 && month - 12 <= currentMonth) ||
        (month >= currentMonth - 3 && month <= currentMonth))
    ) {
      if (attemptedTestList[month] !== undefined) {
        attemptedTestList[month] += 1;
      }
    }
  }
  return attemptedTestList;
}

function getFormattedDate() {
  const date = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function Dashboard() {
  const [attempted, setAttempted] = useState(0);
  const [totalAvailablePool, setTotalAvailablePool] = useState(0);
  const [test, setTest] = useState([]);
  const [testData, setTestData] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userName = Cookies.get('name') || 'Learner';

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
    const loadDashboard = async () => {
      setLoading(true);
      const username = Cookies.get('username');
      try {
        const [statsRes, testsRes] = await Promise.all([
          axios.post('https://qnex.onrender.com/getData', { username }, { withCredentials: true }),
          axios.get(`https://qnex.onrender.com/reviewTest/${username}`),
        ]);

        if (!active) return;

        const attemptedVal = Number(statsRes.data?.T) || 0;
        const totalPoolVal = Number(statsRes.data?.Q) || 0;
        setAttempted(attemptedVal);
        setTotalAvailablePool(totalPoolVal);

        const testsArr = Array.isArray(testsRes.data?.Tests) ? testsRes.data.Tests : [];
        setTest(testsArr);
        setTestData(countAttemptedTests(testsArr));
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const reviewTest = async (test_id) => {
    const username = Cookies.get('username');
    try {
      await axios.get(`https://qnex.onrender.com/reviewTest/${username}/${test_id}`);
      navigate(`/reviewtest/${username}/${test_id}`, { state: test_id });
    } catch (err) {
      console.error(err);
      navigate(`/reviewtest/${username}/${test_id}`, { state: test_id });
    }
  };

  const attemptedCount = Math.max(0, Number(attempted) || 0);
  const remainingCount = Math.max(0, (Number(totalAvailablePool) || 0) - attemptedCount);
  const totalQuizzes = Math.max(0, Number(totalAvailablePool) || 0);
  const completionRate =
    totalQuizzes > 0 ? Math.min(100, Math.round((attemptedCount / totalQuizzes) * 100)) : 0;

  return (
    <AppShell title="Dashboard" subtitle="Workspace overview">
      <div className="space-y-6">
        {/* 1. Welcome Banner Card */}
        <section className="qnex-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Welcome Back, {userName}!
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Track your assessment progress, revisit completed quizzes, and stay ahead of your study goals.
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#334155] sm:self-auto">
            <Calendar className="h-4 w-4 text-[#2B7DE9]" />
            <span>{getFormattedDate()}</span>
          </div>
        </section>

        {/* 2. KPI Metric Strip */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {loading ? (
            [0, 1, 2].map((idx) => (
              <div key={idx} className="qnex-card animate-pulse p-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-2.5">
                    <div className="h-3 w-28 rounded bg-[#E2E8F0]" />
                    <div className="h-8 w-14 rounded bg-[#E2E8F0]" />
                  </div>
                  <div className="h-11 w-11 rounded-xl bg-[#F1F5F9]" />
                </div>
              </div>
            ))
          ) : (
            <>
              <div className="qnex-card-interactive flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Tests Attempted
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                    {attemptedCount}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#3B82F6]">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
              </div>

              <div className="qnex-card-interactive flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Tests Available
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                    {remainingCount}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#14B8A6]">
                  <ClipboardList className="h-6 w-6" />
                </span>
              </div>

              <div className="qnex-card-interactive flex items-center justify-between p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Total Quizzes
                    </p>
                    <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold text-[#6366F1]">
                      {completionRate}% done
                    </span>
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                    {totalQuizzes}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#6366F1]">
                  <Layers className="h-6 w-6" />
                </span>
              </div>
            </>
          )}
        </section>

        {/* 3. Middle Analytics & Activity Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Card — Attempt Overview */}
          <div className="qnex-card flex flex-col p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#0F172A]">Attempt Overview</h3>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                Live Ratio
              </span>
            </div>
            {loading ? (
              <div className="flex h-[245px] animate-pulse items-center justify-center">
                <div className="h-44 w-44 rounded-full bg-[#F1F5F9]" />
              </div>
            ) : (
              <PieChart attempted={attemptedCount} notAttempted={remainingCount} />
            )}
          </div>

          {/* Right Card — Tests Attempted List */}
          <div className="qnex-card flex flex-col p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-semibold text-[#0F172A]">Tests Attempted</h3>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                  {Array.isArray(test) ? test.length : 0}
                </span>
              </div>
              <Link
                to="/attendTest"
                className="text-xs font-semibold text-[#2B7DE9] transition-colors hover:text-[#1D63DC]"
              >
                + Take New Test
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex animate-pulse items-center justify-between rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="h-4 w-48 rounded bg-[#E2E8F0]" />
                    <div className="h-7 w-24 rounded-full bg-[#E2E8F0]" />
                  </div>
                ))}
              </div>
            ) : Array.isArray(test) && test.length > 0 ? (
              <div className="max-h-[300px] divide-y divide-[#F1F5F9] overflow-y-auto pr-1">
                {test.map(({ testTitle, test_id, score, totalScore, attemptedOn }, i) => (
                  <div
                    key={`${test_id}-${i}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors first:pt-1 last:pb-1 hover:bg-[#F8FAFC]/80"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#3B82F6]">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-medium text-[#1E293B]">
                          {testTitle}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                          {score !== undefined && totalScore !== undefined && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
                              <Award className="h-3 w-3 text-[#2DD4BF]" />
                              Score: {score}/{totalScore}
                            </span>
                          )}
                          {attemptedOn && <span>• {attemptedOn}</span>}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => reviewTest(test_id)}
                      className="shrink-0 rounded-full bg-[#3B82F6] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:bg-[#2563EB] active:scale-[0.98]"
                    >
                      Review Test
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#3B82F6]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                  No tests attempted yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-[#64748B]">
                  Enter a quiz code to complete your first assessment and unlock detailed analytics.
                </p>
                <Link to="/attendTest" className="qnex-btn-primary mt-4 rounded-full px-5 py-2 text-xs">
                  <span>Take Your First Test</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 4. Bottom Row */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Card — Brand & Quote Card */}
          <div className="qnex-card flex flex-col items-center justify-center p-8 text-center lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B7DE9] to-[#1D63DC] text-base font-extrabold text-white shadow-sm">
                Q
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-[#2B7DE9]">
                QNeX
              </span>
            </div>

            <blockquote className="mt-4 max-w-sm text-sm italic leading-relaxed text-[#475569]">
              “Learning is not attained by chance, it must be sought for with ardor and attended to with diligence.”
            </blockquote>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1 text-xs font-semibold text-[#334155]">
                Attempted: {attemptedCount}
              </span>
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1 text-xs font-semibold text-[#334155]">
                Total Quizzes: {totalQuizzes}
              </span>
            </div>
          </div>

          {/* Right Card — Monthly Progress */}
          <div className="qnex-card flex flex-col p-6 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#0F172A]">Monthly Progress</h3>
              <span className="text-xs font-medium text-[#94A3B8]">Last 4 months</span>
            </div>
            {loading ? (
              <div className="h-[245px] animate-pulse rounded-xl bg-[#F8FAFC]" />
            ) : (
              <BarGraph barData_={testData} />
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export { Dashboard };
