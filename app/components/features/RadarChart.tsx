'use client';

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface RadarChartProps {
  data: {
    phScore: number;
    tempScore: number;
    rainfallScore: number;
    carbonScore: number;
  };
}

export default function RadarChart({ data }: RadarChartProps) {
  const chartData = {
    labels: ['Soil pH', 'Temperature', 'Rainfall', 'Organic Carbon'],
    datasets: [
      {
        label: 'Site Suitability',
        data: [data.phScore, data.tempScore, data.rainfallScore, data.carbonScore],
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        borderColor: 'rgba(21, 128, 61, 1)',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    scales: {
      r: {
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          display: false, // Hide numbers for cleaner look
        }
      },
    },
    plugins: {
      legend: {
        display: false,
      }
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="w-full h-64 md:h-80">
      <Radar data={chartData} options={options} />
    </div>
  );
}
