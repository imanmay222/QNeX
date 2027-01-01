import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Layers,
  PlayCircle,
  PlusSquare,
  Sparkles,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { PieChart } from './PieChart';
import { BarGraph } from './BarGraph';
import { Badge, Button, Card, CountUp, EmptyState, Skeleton } from './ui';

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
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const QUICK_ACTIONS = [
  {
    title: 'Create Test',
    desc: 'Build a structured quiz manually.',
    to: '/createTest',
    icon: PlusSquare,
    iconBg: 'bg-[#EEF2FF] text-[#4F46E5]',
  },
  {
    title: 'Generate with AI',
    desc: 'Draft questions from a topic prompt.',
    to: '/createTest?mode=ai',
    icon: Sparkles,
    iconBg: 'bg-[#F0F9FF] text-[#0284C7]',
  },
  {
    title: 'Attend Test',
    desc: 'Launch a timed quiz with a Test ID.',
    to: '/attendTest',
    icon: PlayCircle,
    iconBg: 'bg-[#ECFDF5] text-[#059669]',
  },
  {
    title: 'Review History',
    desc: 'Inspect scores and answer breakdowns.',
    to: '/reviewTest',
    icon: ClipboardCheck,
    iconBg: 'bg-[#F1F5F9] text-[#334155]',
  },
];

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

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      const username = Cookies.get('username');
      try {
        const [statsRes, testsRes] = await Promise.all([
          axios.post('http://localhost:8080/getData', { username }, { withCredentials: true }),
          axios.get(`http://localhost:8080/reviewTest/${username}`),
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
    if (test_id) Cookies.set('test_id', test_id);
    if (username) Cookies.set('username', username);
    try {
      await axios.get(`http://localhost:8080/reviewTest/${username}/${test_id}`);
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
    <AppShell
      title={`Welcome back, ${userName}`}
      subtitle="Your assessment workspace at a glance."
      headerRight={
        <Badge tone="default" className="py-1.5 px-3 font-medium">
          <Calendar className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
          <span className="font-mono text-[11px]">{getFormattedDate()}</span>
        </Badge>
      }
    >
      <div className="space-y-6">
        {/* 1. Quick Actions */}
        <section aria-label="Quick actions" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} to={action.to} className="group block">
                <Card interactive className="flex h-full flex-col justify-between p-4.5">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${action.iconBg}`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-[#94A3B8] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#4F46E5]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4">
                    <h2 className="text-sm font-bold text-[#0F172A]">{action.title}</h2>
                    <p className="mt-0.5 text-xs text-[#64748B]">{action.desc}</p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </section>

        {/* 2. KPI Metrics Strip (wired to /getData -> { Q, T }) */}
        <section aria-label="Workspace statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {loading ? (
            [0, 1, 2].map((idx) => (
              <Card key={idx} className="p-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-2.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-xl" />
                </div>
              </Card>
            ))
          ) : (
            <>
              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">Tests Attempted</p>
                  <p className="mt-1.5 font-mono text-3xl font-bold tracking-tight text-[#0F172A]">
                    <CountUp value={attemptedCount} />
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
              </Card>

              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">Tests Remaining</p>
                  <p className="mt-1.5 font-mono text-3xl font-bold tracking-tight text-[#0F172A]">
                    <CountUp value={remainingCount} />
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                  <ClipboardList className="h-5 w-5" aria-hidden="true" />
                </span>
              </Card>

              <Card className="flex items-center justify-between p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-[#64748B]">Total Quizzes</p>
                    <Badge tone="primary" className="font-mono text-[10px]">
                      {completionRate}%
                    </Badge>
                  </div>
                  <p className="mt-1.5 font-mono text-3xl font-bold tracking-tight text-[#0F172A]">
                    <CountUp value={totalQuizzes} />
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F9FF] text-[#0284C7]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
              </Card>
            </>
          )}
        </section>

        {/* 3. Analytics & Recent Attempts */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="flex flex-col p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Completion Ratio</h2>
                <p className="text-xs text-[#64748B]">Attempted vs. remaining pool</p>
              </div>
              <Badge tone="primary">Live</Badge>
            </div>
            {loading ? (
              <div className="flex h-[245px] items-center justify-center">
                <Skeleton className="h-44 w-44 rounded-full" />
              </div>
            ) : (
              <PieChart attempted={attemptedCount} notAttempted={remainingCount} />
            )}
          </Card>

          <Card className="flex flex-col p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#0F172A]">Recent Attempts</h2>
                <Badge tone="mono">{Array.isArray(test) ? test.length : 0}</Badge>
              </div>
              <Link
                to="/attendTest"
                className="text-xs font-semibold text-[#4F46E5] transition-colors hover:text-[#4338CA]"
              >
                Attend quiz →
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-[#F1F5F9] p-3.5"
                  >
                    <div className="space-y-2">
                      <Skeleton className="h-3.5 w-44" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                    <Skeleton className="h-8 w-20 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : Array.isArray(test) && test.length > 0 ? (
              <div className="max-h-[270px] divide-y divide-[#F1F5F9] overflow-y-auto pr-1">
                {test.map(({ testTitle, test_id, score, totalScore, attemptedOn }, i) => {
                  const pct =
                    Number(totalScore) > 0
                      ? Math.round(((Number(score) || 0) / Number(totalScore)) * 100)
                      : 0;
                  const scoreTone = pct >= 75 ? 'success' : pct >= 45 ? 'primary' : 'danger';

                  return (
                    <div
                      key={`${test_id}-${i}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                          {testTitle}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          <span className="font-mono text-[11px] font-medium text-[#475569]">
                            {test_id}
                          </span>
                          {score !== undefined && totalScore !== undefined && (
                            <Badge tone={scoreTone} className="font-mono text-[10px]">
                              {score}/{totalScore}
                            </Badge>
                          )}
                          {attemptedOn && (
                            <span className="font-mono text-[11px] text-[#94A3B8]">
                              {attemptedOn}
                            </span>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => reviewTest(test_id)}
                        className="shrink-0"
                      >
                        Review
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No attempts recorded yet"
                description="Enter a Test ID to complete your first assessment and unlock score breakdowns."
                className="flex-1 py-8"
                action={
                  <Link to="/attendTest">
                    <Button variant="primary" size="sm">
                      <span>Take your first test</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                }
              />
            )}
          </Card>
        </section>

        {/* 4. Monthly Progress */}
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Monthly Progress</h2>
              <p className="text-xs text-[#64748B]">Completed assessments over the last 4 months</p>
            </div>
            <Badge tone="mono">4M</Badge>
          </div>
          {loading ? <Skeleton className="h-[245px] w-full rounded-xl" /> : <BarGraph barData_={testData} />}
        </Card>
      </div>
    </AppShell>
  );
}

export { Dashboard };
