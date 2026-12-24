import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { EmptyState } from './ui';

ChartJS.register(ArcElement, Tooltip, Legend);

function PieChart({ attempted = 0, notAttempted = 0 }) {
  const safeAttempted = Math.max(0, Number(attempted) || 0);
  const safeNotAttempted = Math.max(0, Number(notAttempted) || 0);
  const hasData = safeAttempted > 0 || safeNotAttempted > 0;

  if (!hasData) {
    return (
      <EmptyState
        title="No activity yet"
        description="Complete your first quiz to visualize attempted vs. remaining tests."
        className="h-[245px] py-6"
      />
    );
  }

  const pieData = {
    labels: ['Attempted', 'Remaining'],
    datasets: [
      {
        label: 'Quizzes',
        data: [safeAttempted, safeNotAttempted],
        backgroundColor: ['#4F46E5', '#CBD5E1'],
        hoverBackgroundColor: ['#4338CA', '#94A3B8'],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 5,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 18,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          color: '#475569',
          font: {
            family: "'Plus Jakarta Sans', 'Inter', sans-serif",
            size: 12,
            weight: 600,
          },
        },
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#FFFFFF',
        bodyColor: '#F8FAFC',
        padding: 10,
        cornerRadius: 10,
        displayColors: true,
      },
    },
  };

  return (
    <div className="h-[245px] w-full">
      <Doughnut data={pieData} options={pieOptions} />
    </div>
  );
}

export { PieChart };
