import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface TrendChartProps {
  analysis?: {
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlySavings: number;
  };
}

export default function TrendChart({ analysis }: TrendChartProps) {
  if (!analysis) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400">
        <p>No data available</p>
      </div>
    );
  }

  const data = {
    labels: ['Financial Overview'],
    datasets: [
      {
        label: 'Income',
        data: [analysis.monthlyIncome],
        backgroundColor: '#FF5A48',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: [analysis.monthlyExpenses],
        backgroundColor: '#71717A',
        borderRadius: 4,
      },
      {
        label: 'Savings',
        data: [analysis.monthlySavings],
        backgroundColor: '#A1A1AA',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#3F3F46',
        },
        ticks: {
          color: '#E4E4E7',
          callback: function(value: any) {
            return '₹' + value.toLocaleString();
          },
        },
      },
      x: {
        grid: {
          color: '#3F3F46',
        },
        ticks: {
          color: '#E4E4E7',
        },
      },
    },
    plugins: {
      legend: {
        labels: {
          color: '#E4E4E7',
        },
      },
      tooltip: {
        backgroundColor: '#18181B',
        titleColor: '#E4E4E7',
        bodyColor: '#E4E4E7',
        borderColor: '#3F3F46',
        borderWidth: 1,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ₹${context.raw.toLocaleString()}`;
          },
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
}
