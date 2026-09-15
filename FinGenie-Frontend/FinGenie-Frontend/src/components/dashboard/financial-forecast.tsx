import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Bar } from "react-chartjs-2";
import { TrendingUp, Calendar } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface FinancialForecastProps {
  data: any;
}

export function FinancialForecast({ data }: FinancialForecastProps) {
  // Check if there's real data to create a forecast from
  const hasHistoricalData = data && 
    data.trends && 
    data.trends.income && 
    data.trends.income.length > 0 &&
    data.trends.income.some((val: number) => val > 0);

  // Sample forecast data
  const forecastData = {
    labels: ['Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Predicted Income',
        data: [5200, 5300, 5400],
        backgroundColor: '#FF5A48',
        borderRadius: 4,
      },
      {
        label: 'Predicted Expenses',
        data: [4100, 4200, 4300],
        backgroundColor: '#71717A',
        borderRadius: 4,
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#E4E4E7',
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(24, 24, 27, 0.9)',
        borderColor: 'rgb(63, 63, 70)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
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
        }
      },
      y: {
        grid: {
          color: 'rgba(63, 63, 70, 0.5)',
        },
        ticks: {
          color: '#A1A1AA',
          callback: function(value) {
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
        <CardTitle className="text-lg font-outfit font-normal flex items-center text-zinc-100">
          <TrendingUp className="mr-2 h-5 w-5 text-[#FF5A48]" />
          Financial Forecast
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        {!hasHistoricalData ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
              <Calendar className="h-8 w-8 text-zinc-500" />
            </div>
            <h3 className="text-base font-medium text-zinc-300 mb-1">
              No forecast available
            </h3>
            <p className="text-sm text-zinc-500 max-w-xs">
              Financial predictions will be generated once you have sufficient transaction history
            </p>
          </div>
        ) : (
          <Bar data={forecastData} options={options} />
        )}
      </CardContent>
    </Card>
  );
}