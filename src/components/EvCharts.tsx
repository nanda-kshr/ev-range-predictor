"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { InterpolationMethod, TripPrediction } from "@/lib/evMath";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface EvChartsProps {
  prediction: TripPrediction;
  interpolationMethod: InterpolationMethod;
  reserveSoc: number;
  targetSoc: number;
}

const GRID_COLOR = "rgba(113, 113, 122, 0.14)";
const TICK_COLOR = "#71717a";

export function EvCharts({
  prediction,
  interpolationMethod,
  reserveSoc,
  targetSoc,
}: EvChartsProps) {
  const powerLabels = prediction.samples.map((s) => `${s.distanceKm.toFixed(0)}`);

  const powerSocData = {
    labels: powerLabels,
    datasets: [
      {
        label: "Power Draw (kW)",
        data: prediction.samples.map((s) => Number(s.powerKw.toFixed(2))),
        borderColor: "#059669",
        backgroundColor: "rgba(5, 150, 105, 0.08)",
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
        yAxisID: "yPower",
      },
      {
        label: "Battery SoC (%)",
        data: prediction.samples.map((s) => Number(s.socPct.toFixed(1))),
        borderColor: "#52525b",
        backgroundColor: "transparent",
        borderDash: [4, 4],
        tension: 0.25,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 1.75,
        yAxisID: "ySoc",
      },
    ],
  };

  const powerSocOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: "circle",
          color: TICK_COLOR,
          font: { size: 11, weight: 500 },
        },
      },
      tooltip: {
        backgroundColor: "#18181b",
        padding: 10,
        cornerRadius: 8,
        titleFont: { size: 11, weight: 600 },
        bodyFont: { size: 11 },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        title: { display: true, text: "Distance (km)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { maxTicksLimit: 8, color: TICK_COLOR, font: { size: 11 } },
      },
      yPower: {
        type: "linear",
        position: "left",
        border: { display: false },
        grid: { color: GRID_COLOR },
        title: { display: true, text: "Power (kW)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { color: TICK_COLOR, font: { size: 11 } },
      },
      ySoc: {
        type: "linear",
        position: "right",
        min: 0,
        max: 100,
        border: { display: false },
        title: { display: true, text: "SoC (%)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { color: TICK_COLOR, font: { size: 11 } },
        grid: { drawOnChartArea: false },
      },
    },
  };

  const knotMap = new Map(
    prediction.chargeCurveKnots.map((k) => [k.soc, k.powerKw])
  );

  const chargeCurveData = {
    labels: prediction.chargeCurveDense.map((p) => p.soc),
    datasets: [
      {
        label:
          interpolationMethod === "spline"
            ? "Cubic Spline Curve (kW)"
            : "Linear Interpolated Curve (kW)",
        data: prediction.chargeCurveDense.map((p) => p.powerKw),
        borderColor: "#059669",
        backgroundColor: prediction.chargeCurveDense.map((p) =>
          p.soc >= reserveSoc && p.soc <= targetSoc
            ? "rgba(5, 150, 105, 0.16)"
            : "rgba(5, 150, 105, 0.04)"
        ),
        fill: true,
        tension: 0,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
      {
        label: "Measured Knots (kW)",
        data: prediction.chargeCurveDense.map((p) =>
          knotMap.has(p.soc) ? knotMap.get(p.soc)! : null
        ),
        borderColor: "#18181b",
        backgroundColor: "#ffffff",
        borderWidth: 2,
        showLine: false,
        pointRadius: 4,
        pointHoverRadius: 6,
        spanGaps: false,
      },
    ],
  };

  const chargeCurveOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: "circle",
          color: TICK_COLOR,
          font: { size: 11, weight: 500 },
        },
      },
      tooltip: {
        backgroundColor: "#18181b",
        padding: 10,
        cornerRadius: 8,
        titleFont: { size: 11, weight: 600 },
        bodyFont: { size: 11 },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        title: { display: true, text: "State of Charge (%)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { maxTicksLimit: 11, color: TICK_COLOR, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: GRID_COLOR },
        title: { display: true, text: "Power (kW)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { color: TICK_COLOR, font: { size: 11 } },
      },
    },
  };

  const chargeTimeData = {
    labels: prediction.chargeTimeSeries.map((p) => p.soc),
    datasets: [
      {
        label: "Charge Time from 0% (min)",
        data: prediction.chargeTimeSeries.map((p) => p.minutes),
        borderColor: "#3f3f46",
        backgroundColor: "rgba(63, 63, 70, 0.08)",
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
    ],
  };

  const chargeTimeOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: "circle",
          color: TICK_COLOR,
          font: { size: 11, weight: 500 },
        },
      },
      tooltip: {
        backgroundColor: "#18181b",
        padding: 10,
        cornerRadius: 8,
        titleFont: { size: 11, weight: 600 },
        bodyFont: { size: 11 },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        title: { display: true, text: "State of Charge (%)", color: TICK_COLOR, font: { size: 11 } },
        ticks: { maxTicksLimit: 11, color: TICK_COLOR, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: GRID_COLOR },
        title: { display: true, text: "Minutes", color: TICK_COLOR, font: { size: 11 } },
        ticks: { color: TICK_COLOR, font: { size: 11 } },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="lg:col-span-2 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Trip Power Draw &amp; Battery Depletion
          </h3>
          <span className="text-xs text-zinc-500">
            Simpson&apos;s 1/3 &amp; Trapezoidal rules · n = {prediction.usedSubintervals}
          </span>
        </div>
        <div className="h-64">
          <Line data={powerSocData} options={powerSocOptions} />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            DC Fast-Charging Taper Curve
          </h3>
          <span className="text-xs text-zinc-500">
            {interpolationMethod === "spline" ? "Cubic spline" : "Linear"} fit
          </span>
        </div>
        <div className="h-60">
          <Line data={chargeCurveData} options={chargeCurveOptions} />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Cumulative Charging Time
          </h3>
          <span className="text-xs text-zinc-500">
            {reserveSoc}% → {targetSoc}% ≈ {prediction.singleStopChargeMin.toFixed(1)} min
          </span>
        </div>
        <div className="h-60">
          <Line data={chargeTimeData} options={chargeTimeOptions} />
        </div>
      </div>
    </div>
  );
}
