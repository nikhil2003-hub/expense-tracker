import { useMemo } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import type { ChartData, ChartOptions } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { CATEGORIES, CHART_DEFAULTS } from '../utils/constants';
import type { CategorySpending, MonthlyTotal } from '../types';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const createGradient = (context: CanvasRenderingContext2D, color: string): CanvasGradient => {
  const gradient = context.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, `${color}CC`);
  gradient.addColorStop(1, `${color}15`);
  return gradient;
};

interface MonthlyBarChartProps {
  data: MonthlyTotal[];
}

const MonthlyBarChart = ({ data }: MonthlyBarChartProps) => {
  const chartData = useMemo<ChartData<'bar', number[], string>>(() => ({
    labels: data.map(item => item.label),
    datasets: [
      {
        label: 'Monthly Spending',
        data: data.map(item => item.total),
        backgroundColor: context => createGradient(context.chart.ctx, '#3b82f6'),
        borderColor: '#3b82f6',
        borderWidth: 0,
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 48,
      },
    ],
  }), [data]);

  const options = useMemo<ChartOptions<'bar'>>(() => ({
    responsive: CHART_DEFAULTS.RESPONSIVE,
    maintainAspectRatio: CHART_DEFAULTS.MAINTAIN_ASPECT_RATIO,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: context => ` $${(context.parsed.y ?? 0).toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af', font: { size: 11 } },
      },
      y: {
        grid: { color: '#f3f4f6', drawBorder: false },
        ticks: {
          color: '#9ca3af',
          font: { size: 11 },
          callback: value => `$${value}`,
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
      {data.length === 0
        ? <div className="h-full flex items-center justify-center text-gray-400">No data available</div>
        : <Bar data={chartData} options={options} />}
    </div>
  );
};

interface CategoryDoughnutChartProps {
  data: CategorySpending[];
}

const CategoryDoughnutChart = ({ data }: CategoryDoughnutChartProps) => {
  const chartData = useMemo<ChartData<'doughnut', number[], string>>(() => ({
    labels: data.map(item => item._id),
    datasets: [
      {
        data: data.map(item => item.total),
        backgroundColor: data.map(item => CATEGORIES.find(category => category.value === item._id)?.color || '#6b7280'),
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  }), [data]);

  const options = useMemo<ChartOptions<'doughnut'>>(() => ({
    responsive: CHART_DEFAULTS.RESPONSIVE,
    maintainAspectRatio: CHART_DEFAULTS.MAINTAIN_ASPECT_RATIO,
    cutout: '65%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: context => {
            const total = context.dataset.data.reduce<number>(
              (sum, value) => sum + (typeof value === 'number' ? value : 0),
              0
            );
            const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : '0.0';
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
      {data.length === 0
        ? <div className="h-full flex items-center justify-center text-gray-400">No data available</div>
        : <Doughnut data={chartData} options={options} />}
    </div>
  );
};

interface BudgetChartProps {
  monthlyData: MonthlyTotal[];
  categoryData: CategorySpending[];
}

const BudgetChart = ({ monthlyData, categoryData }: BudgetChartProps) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Monthly Spending</h3>
        <div className="w-3 h-3 rounded-full bg-primary-500" />
      </div>
      <MonthlyBarChart data={monthlyData} />
    </div>

    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Category Distribution</h3>
        <div className="flex gap-1">
          {CATEGORIES.slice(0, 5).map(category => (
            <div key={category.value} className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center h-64">
        <CategoryDoughnutChart data={categoryData} />
      </div>
    </div>
  </div>
);

export default BudgetChart;
