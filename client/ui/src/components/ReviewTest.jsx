import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Hash, Search } from 'lucide-react';
import { AppShell } from './AppShell';
import { Badge, Button, Card, EmptyState, Input, ScoreRing, Skeleton } from './ui';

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
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8080/reviewTest/${Cookies.get('username')}`,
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
    if (test_id) Cookies.set('test_id', test_id);
    if (username) Cookies.set('username', username);
    try {
      await axios.get(`http://localhost:8080/reviewTest/${username}/${test_id}`);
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
      title="Review History"
      subtitle="Inspect past attempts, score percentages, and question-by-question breakdowns."
      headerRight={
        <div className="w-full sm:w-64">
          <Input
            id="review-search"
            type="text"
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or Test ID..."
            aria-label="Search completed tests"
          />
        </div>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((idx) => (
            <Card key={idx} className="flex items-center justify-between gap-5 p-6">
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-8 w-24 rounded-lg" />
              </div>
              <Skeleton className="h-20 w-20 rounded-full" />
            </Card>
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            title={test.length === 0 ? 'No completed tests yet' : 'No matching assessments'}
            description={
              test.length === 0
                ? 'Take a quiz with a Test ID to unlock detailed score analytics and answer reviews.'
                : 'Try adjusting your search query or clearing the filter.'
            }
            action={
              test.length === 0 ? (
                <Link to="/attendTest">
                  <Button variant="primary" size="sm">
                    <span>Attend a test</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Showing <strong className="font-mono text-[#0F172A]">{filteredTests.length}</strong> of{' '}
              <strong className="font-mono text-[#0F172A]">{test.length}</strong> assessment
              {test.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTests.map(({ test_id, testTitle, attemptedOn, totalScore, score }, i) => {
              const safeTotal = Number(totalScore) || 1;
              const safeScore = Number(score) || 0;
              const pct = Math.round((safeScore / safeTotal) * 100);

              return (
                <Card
                  key={`${test_id}-${i}`}
                  interactive
                  className="flex items-center justify-between gap-5 p-6"
                >
                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <h2 className="truncate text-base font-bold text-[#0F172A]">
                        {testTitle}
                      </h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge tone="mono">
                          <Hash className="h-3 w-3 text-[#4F46E5]" aria-hidden="true" />
                          {test_id}
                        </Badge>
                        {attemptedOn && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#64748B]">
                            <Calendar className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                            {attemptedOn}
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleTestReview(test_id)}
                      className="group"
                    >
                      <span>View breakdown</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </div>

                  <ScoreRing
                    value={pct}
                    size={78}
                    strokeWidth={7}
                    label={`${safeScore}/${safeTotal}`}
                    sublabel={`${pct}%`}
                  />
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export { ReviewTest };
