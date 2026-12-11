import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

function PieChart({ attempted = 0, notAttempted = 0 }) {
  const safeAttempted = Math.max(0, Number(attempted) || 0);
  const safeNotAttempted = Math.max(0, Number(notAttempted) || 0);
  const hasData = safeAttempted > 0 || safeNotAttempted > 0;

  if (!hasData) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center">
        <div className="h-24 w-24 rounded-full border-[10px] border-[#E2E8F0]" />
        <p className="mt-3 text-xs font-semibold text-[#64748B]">
          No assessment activity recorded yet
        </p>
      </div>
    );
  }

  const pieData = {
    labels: ['Test Attempted', 'Test Not Attempted'],
    datasets: [
      {
        label: 'Tests',
        data: [safeAttempted, safeNotAttempted],
        backgroundColor: ['#3B82F6', '#FB7185'],
        hoverBackgroundColor: ['#2563EB', '#F43F5E'],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '58%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 18,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 10,
          boxHeight: 10,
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
