import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { LineChart, TrendingUp } from "lucide-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface IncomeExpenseChartProps {
  trends: {
    labels: string[];
    income: number[];
    expenses: number[];
  };
}

export function IncomeExpenseChart({ trends }: IncomeExpenseChartProps) {
  // Ensure we have valid data or use defaults
  const hasData = trends && trends.labels && trends.labels.length > 0;
  const chartLabels = hasData ? trends.labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const chartIncome = hasData ? trends.income : [0, 0, 0, 0, 0, 0];
  const chartExpenses = hasData ? trends.expenses : [0, 0, 0, 0, 0, 0];

  // Check if all data is zero (no real data)
  const hasRealData = chartIncome.some(val => val > 0) || chartExpenses.some(val => val > 0);

  const data = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Income',
        data: chartIncome,
        borderColor: '#FF5A48',
        backgroundColor: 'rgba(255, 90, 72, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#FF5A48',
        pointBorderColor: '#FF5A48',
        pointHoverBackgroundColor: '#FF5A48',
        pointHoverBorderColor: '#FF5A48',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Expenses',
        data: chartExpenses,
        borderColor: '#71717A',
        backgroundColor: 'rgba(113, 113, 122, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#71717A',
        pointBorderColor: '#71717A',
        pointHoverBackgroundColor: '#71717A',
        pointHoverBorderColor: '#71717A',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          color: '#E4E4E7',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(24, 24, 27, 0.9)',
        borderColor: 'rgb(63, 63, 70)',
        borderWidth: 1,
        padding: 10,
        bodyFont: {
          size: 12,
        },
        titleFont: {
          size: 14,
          weight: 'bold' as const,
        },
        usePointStyle: true,
        boxPadding: 6,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ₹${context.raw}`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          color: '#A1A1AA',
        },
      },
      y: {
        grid: {
          color: 'rgba(63, 63, 70, 0.5)',
          drawBorder: false,
        },
        ticks: {
          color: '#A1A1AA',
          callback: function(value: any) {
            return '₹' + value;
          }
        },
        border: {
          dash: [4, 4],
        },
      },
    },
  };

  return (
    <Card className="bg-black border-zinc-700 h-[350px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex font-outfit font-normal items-center text-zinc-100">
          <LineChart className="mr-2 h-5 w-5 text-[#FF5A48]" />
          Income vs Expenses
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        {!hasRealData ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
              <TrendingUp className="h-8 w-8 text-zinc-500" />
            </div>
            <h3 className="text-base font-medium text-zinc-300 mb-1">
              No income or expense data
            </h3>
            <p className="text-sm text-zinc-500 max-w-xs">
              Your income and expense trends will appear here once transactions are recorded
            </p>
          </div>
        ) : (
          <Line data={data} options={options} />
        )}
      </CardContent>
    </Card>
  );
}