import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ToastProvider } from './components/ui';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { Dashboard } from './components/Dashboard';
import { CreateTest } from './components/CreateTest';
import { ReviewTest } from './components/ReviewTest';
import { AttendTest } from './components/AttendTest';
import { Test } from './components/Test';
import { TestReview } from './components/TestReview';
import Settings from './components/Settings';
import NotFoundPage from './components/404PageNotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />,
  },
  {
    path: '/signup',
    element: <Signup />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/createTest',
    element: <CreateTest />,
  },
  {
    path: '/reviewTest',
    element: <ReviewTest />,
  },
  {
    path: '/attendTest',
    element: <AttendTest />,
  },
  {
    path: '/Test/:id',
    element: <Test />,
  },
  {
    path: '/reviewtest/:username/:id',
    element: <TestReview />,
  },
  {
    path: '/settings',
    element: <Settings />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}

export default App;
