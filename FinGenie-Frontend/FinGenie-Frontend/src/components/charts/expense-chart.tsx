import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { PieChart } from "lucide-react";

ChartJS.register(ArcElement, Tooltip, Legend);

interface ExpenseChartProps {
  categories: Record<string, number>;
}

export default function ExpenseChart({ categories }: ExpenseChartProps) {
  const labels = Object.keys(categories).filter(key => categories[key] > 0);
  const values = Object.values(categories).filter(value => value > 0);
  
  // Bold & modern color palette with strong visual distinction
  const colors = [
    '#FF6B6B',  // Vibrant Red - Bold & Energetic
    '#4ECDC4',  // Cyan - Fresh & Modern
    '#FFE66D',  // Golden Yellow - Bright & Optimistic
    '#C77DFF',  // Electric Purple - Dynamic & Bold
    '#FF8B94',  // Salmon Pink - Warm & Friendly
    '#48CAE4',  // Ocean Blue - Cool & Professional
    '#98D8C8',  // Seafoam - Calm & Balanced
    '#FFA07A',  // Light Coral - Soft & Inviting
    '#9D84B7',  // Amethyst - Elegant & Rich
    '#F4A261',  // Sandy Orange - Warm & Natural
  ];

  const data = {
    labels: labels.map(label => label.charAt(0).toUpperCase() + label.slice(1)),
    datasets: [
      {
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderColor: 'transparent', // No visible border
        borderWidth: 0,
        spacing: 2, // Small gap between segments for modern look
        hoverBackgroundColor: colors.slice(0, labels.length).map(color => color + 'EE'), // Slightly more opaque on hover
        hoverBorderColor: '#FFFFFF',
        hoverBorderWidth: 2,
        hoverOffset: 8, // Segments pop out on hover
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#E4E4E7',
          padding: 20,
          font: {
            size: 12,
            family: 'Outfit, sans-serif',
          },
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        titleColor: '#FFFFFF',
        bodyColor: '#E4E4E7',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 16,
        cornerRadius: 12,
        displayColors: true,
        boxWidth: 12,
        boxHeight: 12,
        boxPadding: 6,
        titleFont: {
          size: 14,
          weight: 'bold' as const,
          family: 'Outfit, sans-serif',
        },
        bodyFont: {
          size: 13,
          family: 'Outfit, sans-serif',
        },
        callbacks: {
          label: function(context: any) {
            const value = context.raw;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${context.label}: ₹${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  }; 

  if (labels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center py-8">
        <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
          <PieChart className="h-8 w-8 text-zinc-500" />
        </div>
        <h3 className="text-base font-medium text-zinc-300 mb-1">
          No spending data
        </h3>
        <p className="text-sm text-zinc-500 max-w-xs">
          Your spending breakdown will appear here after transactions are processed
        </p>
      </div>
    );
  }

  return <Pie data={data} options={options} />;
}
