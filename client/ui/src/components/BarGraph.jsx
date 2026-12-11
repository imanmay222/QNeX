import React from 'react';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function BarGraph({ barData_ = {} }) {
  const entries = Object.entries(barData_ || {});
  const labels = entries.length
    ? entries.map(([monthNum]) => MONTHS[Number(monthNum) - 1] || `M${monthNum}`)
    : ['—', '—', '—', '—'];
  const values = entries.length ? entries.map(([, val]) => Number(val) || 0) : [0, 0, 0, 0];

  const barData = {
    labels,
    datasets: [
      {
        label: 'No. of Tests Attempted',
        data: values,
        backgroundColor: '#2DD4BF',
        hoverBackgroundColor: '#14B8A6',
        borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: false,
        maxBarThickness: 44,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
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
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: '#64748B',
          font: {
            family: "'Plus Jakarta Sans', 'Inter', sans-serif",
            size: 12,
            weight: 600,
          },
        },
      },
      y: {
        beginAtZero: true,
        border: {
          display: false,
        },
        grid: {
          color: '#F1F5F9',
        },
        ticks: {
          stepSize: 1,
          precision: 0,
          color: '#64748B',
          font: {
            family: "'Plus Jakarta Sans', 'Inter', sans-serif",
            size: 12,
          },
        },
      },
    },
  };

  return (
    <div className="h-[245px] w-full">
      <Bar data={barData} options={barOptions} />
    </div>
  );
}

export { BarGraph };
