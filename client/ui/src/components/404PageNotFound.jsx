import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-4 py-12 text-[#0F172A]">
      <div className="qnex-card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2B7DE9]">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#2B7DE9]">
          Error 404
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#0F172A]">Page Not Found</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          The page or quiz session you requested could not be located. Return to your QNeX workspace to continue.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/dashboard" className="qnex-btn-primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Link>
          <Link to="/" className="qnex-btn-secondary">
            <span>Go to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
