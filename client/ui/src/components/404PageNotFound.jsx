import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { AuthBackground, Badge, Button, Card } from './ui';

const NotFoundPage = () => {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <AuthBackground />
      <Card className="qnex-page-enter relative z-10 w-full max-w-md border-white/70 bg-white/85 p-8 text-center backdrop-blur-xl">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="mt-4">
          <Badge tone="mono">ERROR 404</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-[-0.03em] text-[#0F172A]">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          The route or assessment session you requested does not exist. Head back to your QNeX workspace.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link to="/dashboard">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              <span>Dashboard</span>
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">
              <span>Login</span>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default NotFoundPage;
