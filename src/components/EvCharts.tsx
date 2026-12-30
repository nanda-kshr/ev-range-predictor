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
        borderColor: "#10b981",
        backgroundColor: "rgba(16, 185, 129, 0.14)",
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2,
        yAxisID: "yPower",
      },
      {
        label: "Battery SoC (%)",
        data: prediction.samples.map((s) => Number(s.socPct.toFixed(1))),
        borderColor: "#f59e0b",
        backgroundColor: "transparent",
        borderDash: [5, 4],
        tension: 0.25,
        pointRadius: 0,
        borderWidth: 2,
        yAxisID: "ySoc",
      },
    ],
  };

  const powerSocOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top", labels: { boxWidth: 12, font: { size: 12 } } },
    },
    scales: {
      x: {
        title: { display: true, text: "Distance (km)" },
        ticks: { maxTicksLimit: 8 },
      },
      yPower: {
        type: "linear",
        position: "left",
        title: { display: true, text: "Power (kW)" },
      },
      ySoc: {
        type: "linear",
        position: "right",
        min: 0,
        max: 100,
        title: { display: true, text: "SoC (%)" },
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
        borderColor: "#3b82f6",
        backgroundColor: prediction.chargeCurveDense.map((p) =>
          p.soc >= reserveSoc && p.soc <= targetSoc
            ? "rgba(59, 130, 246, 0.25)"
            : "rgba(59, 130, 246, 0.06)"
        ),
        fill: true,
        tension: 0,
        pointRadius: 0,
        borderWidth: 2.5,
      },
      {
        label: "Measured Knots (kW)",
        data: prediction.chargeCurveDense.map((p) =>
          knotMap.has(p.soc) ? knotMap.get(p.soc)! : null
        ),
        borderColor: "#ef4444",
        backgroundColor: "#ef4444",
        showLine: false,
        pointRadius: 5,
        pointHoverRadius: 7,
        spanGaps: false,
      },
    ],
  };

  const chargeCurveOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top", labels: { boxWidth: 12, font: { size: 12 } } },
    },
    scales: {
      x: {
        title: { display: true, text: "State of Charge (%)" },
        ticks: { maxTicksLimit: 11 },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: "Charging Power (kW)" },
      },
    },
  };

  const chargeTimeData = {
    labels: prediction.chargeTimeSeries.map((p) => p.soc),
    datasets: [
      {
        label: "Cumulative Charge Time from 0% (min)",
        data: prediction.chargeTimeSeries.map((p) => p.minutes),
        borderColor: "#8b5cf6",
        backgroundColor: "rgba(139, 92, 246, 0.14)",
        fill: true,
        tension: 0.25,
        pointRadius: 0,
        borderWidth: 2.5,
      },
    ],
  };

  const chargeTimeOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top", labels: { boxWidth: 12, font: { size: 12 } } },
    },
    scales: {
      x: {
        title: { display: true, text: "State of Charge (%)" },
        ticks: { maxTicksLimit: 11 },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: "Minutes" },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Trip Power Draw &amp; Battery Depletion
          </h3>
          <span className="text-xs text-slate-500">
            Integrated via Simpson&apos;s 1/3 &amp; Trapezoidal rules (n ={" "}
            {prediction.usedSubintervals})
          </span>
        </div>
        <div className="h-64">
          <Line data={powerSocData} options={powerSocOptions} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            DC Fast-Charging Taper Curve
          </h3>
          <span className="text-xs text-slate-500 capitalize">
            {interpolationMethod === "spline" ? "Cubic spline" : "Linear"} fit
          </span>
        </div>
        <div className="h-60">
          <Line data={chargeCurveData} options={chargeCurveOptions} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Cumulative Charging Time (0% → 100%)
          </h3>
          <span className="text-xs text-slate-500">
            {reserveSoc}% → {targetSoc}% ≈{" "}
            {prediction.singleStopChargeMin.toFixed(1)} min
          </span>
        </div>
        <div className="h-60">
          <Line data={chargeTimeData} options={chargeTimeOptions} />
        </div>
      </div>
    </div>
  );
}
