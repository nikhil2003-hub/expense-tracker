/**
 * BudgetChart Component
 * Renders Chart.js Bar chart (monthly spending) and Doughnut chart (category distribution)
 */
import React, { useEffect, useRef, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { CATEGORIES, CHART_DEFAULTS } from '../utils/constants';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Generate gradient for bar chart
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {string} color - Base color
 * @returns {CanvasGradient} Gradient
 */
const createGradient = (ctx, color) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, `${color}CC`);
  gradient.addColorStop(1, `${color}15`);
  return gradient;
};

/**
 * Monthly Bar Chart Component
 */
const MonthlyBarChart = ({ data }) => {
  const chartRef = useRef(null);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [{
          label: 'Monthly Spending',
          data: [],
          borderRadius: 8,
        }],
      };
    }

    return {
      labels: data.map(d => d.label),
      datasets: [
        {
          label: 'Monthly Spending',
          data: data.map(d => d.total),
          backgroundColor: (ctx) => createGradient(ctx.chart.ctx, '#3b82f6'),
          borderColor: '#3b82f6',
          borderWidth: 0,
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 48,
        },
      ],
    };
  }, [data]);

  const options = useMemo(() => ({
    responsive: CHART_DEFAULTS.RESPONSIVE,
    maintainAspectRatio: CHART_DEFAULTS.MAINTAIN_ASPECT_RATIO,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context) => ` $${context.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#9ca3af',
          font: { size: 11 },
        },
      },
      y: {
        grid: {
          color: '#f3f4f6',
          drawBorder: false,
        },
        ticks: {
          color: '#9ca3af',
          font: { size: 11 },
          callback: (value) => `$${value}`,
        },
        beginAtZero: true,
      },
    },
    animation: {
      duration: CHART_DEFAULTS.ANIMATION_DURATION,
      easing: 'easeOutQuart',
    },
  }), []);

  return (
    <div className="h-64 w-full" style={{ minHeight: '256px' }}>
      <Bar
        ref={chartRef}
        data={chartData}
        options={options}
        fallback={<div className="h-full flex items-center justify-center text-gray-400">No data available</div>}
      />
    </div>
  );
};

/**
 * Category Doughnut Chart Component
 */
const CategoryDoughnutChart = ({ data }) => {
  const chartRef = useRef(null);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [{
          data: [],
          backgroundColor: [],
        }],
      };
    }

    return {
      labels: data.map(d => d._id),
      datasets: [
        {
          data: data.map(d => d.total),
          backgroundColor: data.map(d => CATEGORIES.find(c => c.value === d._id)?.color || '#6b7280'),
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    };
  }, [data]);

  const options = useMemo(() => ({
    responsive: CHART_DEFAULTS.RESPONSIVE,
    maintainAspectRatio: CHART_DEFAULTS.MAINTAIN_ASPECT_RATIO,
    cutout: '65%',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
            return `${context.label}: $${context.parsed.toFixed(2)} (${percentage}%)`;
          },
        },
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: CHART_DEFAULTS.ANIMATION_DURATION,
      easing: 'easeOutQuart',
    },
  }), []);

  return (
    <div className="h-64 w-full" style={{ minHeight: '256px' }}>
      <Doughnut
        ref={chartRef}
        data={chartData}
        options={options}
        fallback={<div className="h-full flex items-center justify-center text-gray-400">No data available</div>}
      />
    </div>
  );
};

/**
 * BudgetChart - Main component that renders both charts
 */
const BudgetChart = ({ monthlyData, categoryData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Spending Bar Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Monthly Spending</h3>
          <div className="w-3 h-3 rounded-full bg-primary-500" />
        </div>
        <MonthlyBarChart data={monthlyData} />
      </div>

      {/* Category Distribution Doughnut Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Category Distribution</h3>
          <div className="flex gap-1">
            {CATEGORIES.slice(0, 5).map(cat => (
              <div key={cat.value} className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <CategoryDoughnutChart data={categoryData} />
        </div>
      </div>
    </div>
  );
};

export default BudgetChart;