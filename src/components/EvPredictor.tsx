"use client";

import { useMemo, useState } from "react";
import {
  BatteryCharging,
  AlertTriangle,
  CheckCircle2,
  Zap,
} from "lucide-react";
import {
  EV_MODELS,
  predictTrip,
  type DriveProfile,
  type InterpolationMethod,
} from "@/lib/evMath";
import { EvCharts } from "@/components/EvCharts";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition";

const LABEL_CLASS =
  "block text-xs font-medium text-zinc-600 dark:text-zinc-400";

export function EvPredictor() {
  const [modelId, setModelId] = useState<string>(EV_MODELS[0].id);
  const [tripDistanceKm, setTripDistanceKm] = useState<number>(420);
  const [cruiseSpeedKmh, setCruiseSpeedKmh] = useState<number>(95);
  const [ambientTempC, setAmbientTempC] = useState<number>(40);
  const [acOn, setAcOn] = useState<boolean>(true);
  const [driveProfile, setDriveProfile] = useState<DriveProfile>("highway");
  const [startSoc, setStartSoc] = useState<number>(95);
  const [targetSoc, setTargetSoc] = useState<number>(80);
  const [reserveSoc, setReserveSoc] = useState<number>(15);
  const [chargerCapKw, setChargerCapKw] = useState<number>(60);
  const [chargerGapKm, setChargerGapKm] = useState<number>(80);
  const [subintervals, setSubintervals] = useState<number>(40);
  const [interpolationMethod, setInterpolationMethod] =
    useState<InterpolationMethod>("spline");

  const model = useMemo(
    () => EV_MODELS.find((m) => m.id === modelId) ?? EV_MODELS[0],
    [modelId]
  );

  const prediction = useMemo(
    () =>
      predictTrip({
        model,
        tripDistanceKm,
        cruiseSpeedKmh,
        ambientTempC,
        acOn,
        driveProfile,
        startSoc,
        targetSoc: Math.max(reserveSoc + 5, targetSoc),
        reserveSoc,
        chargerCapKw,
        chargerGapKm,
        subintervals,
        interpolationMethod,
      }),
    [
      model,
      tripDistanceKm,
      cruiseSpeedKmh,
      ambientTempC,
      acOn,
      driveProfile,
      startSoc,
      targetSoc,
      reserveSoc,
      chargerCapKw,
      chargerGapKm,
      subintervals,
      interpolationMethod,
    ]
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold tracking-tight flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Zap className="h-4 w-4" />
              </span>
              EV Battery Range &amp; Charging Predictor
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Real-world highway range &amp; DC fast-charging taper using Simpson&apos;s rule and Cubic Spline interpolation.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
            India Highway Model
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Sidebar */}
          <section
            aria-label="Trip and Vehicle Parameters"
            className="lg:col-span-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-6 h-fit"
          >
            {/* Group 1: Vehicle & Trip */}
            <div className="space-y-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Vehicle &amp; Trip
              </h2>

              <div>
                <label htmlFor="ev-model" className={LABEL_CLASS}>
                  EV Model
                </label>
                <select
                  id="ev-model"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {EV_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.headlineRangeKm} km claim
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="trip-distance" className={LABEL_CLASS}>
                    Trip Distance (km)
                  </label>
                  <input
                    id="trip-distance"
                    type="number"
                    min={0}
                    max={2500}
                    value={tripDistanceKm}
                    onChange={(e) => setTripDistanceKm(Number(e.target.value) || 0)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="cruise-speed" className={LABEL_CLASS}>
                    Cruise Speed (km/h)
                  </label>
                  <input
                    id="cruise-speed"
                    type="number"
                    min={20}
                    max={140}
                    value={cruiseSpeedKmh}
                    onChange={(e) => setCruiseSpeedKmh(Number(e.target.value) || 20)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="ambient-temp" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Ambient Temperature
                  </label>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    {ambientTempC}°C{" "}
                    <span className="text-zinc-400">
                      (×{prediction.thermalPenaltyFactor.toFixed(2)})
                    </span>
                  </span>
                </div>
                <input
                  id="ambient-temp"
                  type="range"
                  min={5}
                  max={48}
                  value={ambientTempC}
                  onChange={(e) => setAmbientTempC(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acOn}
                    onChange={(e) => setAcOn(e.target.checked)}
                    className="rounded border-zinc-300 accent-emerald-600"
                  />
                  Cabin AC ({prediction.acLoadKw.toFixed(1)} kW)
                </label>

                <select
                  aria-label="Drive Profile"
                  value={driveProfile}
                  onChange={(e) => setDriveProfile(e.target.value as DriveProfile)}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200"
                >
                  <option value="highway">Highway Steady</option>
                  <option value="city">City Stop &amp; Go</option>
                  <option value="mixed">Mixed + Ghats</option>
                </select>
              </div>
            </div>

            {/* Group 2: Battery & Charging */}
            <div className="space-y-4 pt-5 border-t border-zinc-100 dark:border-zinc-800/80">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Battery &amp; Charging
              </h2>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="start-soc" className={LABEL_CLASS}>
                    Start %
                  </label>
                  <input
                    id="start-soc"
                    type="number"
                    min={10}
                    max={100}
                    value={startSoc}
                    onChange={(e) =>
                      setStartSoc(Math.min(100, Math.max(10, Number(e.target.value) || 10)))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="target-soc" className={LABEL_CLASS}>
                    Target %
                  </label>
                  <input
                    id="target-soc"
                    type="number"
                    min={30}
                    max={100}
                    value={targetSoc}
                    onChange={(e) =>
                      setTargetSoc(Math.min(100, Math.max(30, Number(e.target.value) || 30)))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="reserve-soc" className={LABEL_CLASS}>
                    Reserve %
                  </label>
                  <input
                    id="reserve-soc"
                    type="number"
                    min={5}
                    max={40}
                    value={reserveSoc}
                    onChange={(e) =>
                      setReserveSoc(Math.min(40, Math.max(5, Number(e.target.value) || 5)))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="charger-cap" className={LABEL_CLASS}>
                    DC Charger (kW)
                  </label>
                  <select
                    id="charger-cap"
                    value={chargerCapKw}
                    onChange={(e) => setChargerCapKw(Number(e.target.value))}
                    className={INPUT_CLASS}
                  >
                    <option value={30}>30 kW</option>
                    <option value={60}>60 kW</option>
                    <option value={120}>120 kW</option>
                    <option value={240}>240 kW</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="charger-gap" className={LABEL_CLASS}>
                    Charger Gap (km)
                  </label>
                  <input
                    id="charger-gap"
                    type="number"
                    min={0}
                    max={400}
                    value={chargerGapKm}
                    onChange={(e) => setChargerGapKm(Math.max(0, Number(e.target.value) || 0))}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            {/* Group 3: Numerical Method */}
            <div className="space-y-4 pt-5 border-t border-zinc-100 dark:border-zinc-800/80">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Numerical Method
              </h2>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="subintervals" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Subintervals (n)
                  </label>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">{subintervals}</span>
                </div>
                <input
                  id="subintervals"
                  type="range"
                  min={4}
                  max={120}
                  step={2}
                  value={subintervals}
                  onChange={(e) => setSubintervals(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <span className={`${LABEL_CLASS} mb-1.5`}>
                  Curve Interpolation
                </span>
                <div className="grid grid-cols-2 rounded-lg bg-zinc-100 dark:bg-zinc-950 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setInterpolationMethod("spline")}
                    className={`rounded-md py-1.5 text-xs font-medium transition ${
                      interpolationMethod === "spline"
                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    Cubic Spline
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterpolationMethod("linear")}
                    className={`rounded-md py-1.5 text-xs font-medium transition ${
                      interpolationMethod === "linear"
                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    Linear
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Results Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Status Banner */}
            {prediction.rangeGapWarning ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-center gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>Range Gap Warning:</strong> Charger spacing ({chargerGapKm} km) exceeds usable leg range. Reduce speed or raise charge target.
                </span>
              </div>
            ) : prediction.singleChargeReachable ? (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Reachable on a single charge with at least {reserveSoc}% reserve buffer.
                </span>
              </div>
            ) : (
              <div
                role="status"
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 flex items-center gap-2.5"
              >
                <BatteryCharging className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Requires <strong>{prediction.stops.length}</strong> DC fast-charging{" "}
                  {prediction.stops.length === 1 ? "stop" : "stops"} (~
                  {prediction.totalChargeTimeMin.toFixed(0)} min total charging).
                </span>
              </div>
            )}

            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
                <div className="text-xs text-zinc-500">Realistic Range</div>
                <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                  {prediction.realisticRangeKm.toFixed(0)}
                  <span className="ml-1 text-sm font-normal text-zinc-400">km</span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  vs {model.headlineRangeKm} km claim{" "}
                  <span
                    className={
                      prediction.rangeDropPct > 0
                        ? "text-rose-500 font-medium"
                        : "text-emerald-600 font-medium"
                    }
                  >
                    ({prediction.rangeDropPct > 0 ? "-" : "+"}
                    {Math.abs(prediction.rangeDropPct).toFixed(0)}%)
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
                <div className="text-xs text-zinc-500">Energy Drawn</div>
                <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                  {prediction.energySimpsonKwh.toFixed(1)}
                  <span className="ml-1 text-sm font-normal text-zinc-400">kWh</span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {prediction.avgWhPerKm.toFixed(0)} Wh/km average
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
                <div className="text-xs text-zinc-500">Total Trip Time</div>
                <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                  {prediction.totalTripTimeHours.toFixed(1)}
                  <span className="ml-1 text-sm font-normal text-zinc-400">h</span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {prediction.driveTimeHours.toFixed(1)}h drive + {prediction.totalChargeTimeMin.toFixed(0)}m charge
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
                <div className="text-xs text-zinc-500">Stop ({reserveSoc}→{targetSoc}%)</div>
                <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                  {prediction.singleStopChargeMin.toFixed(0)}
                  <span className="ml-1 text-sm font-normal text-zinc-400">min</span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {chargerCapKw} kW DC cap
                </div>
              </div>
            </div>

            {/* Charts */}
            <EvCharts
              prediction={prediction}
              interpolationMethod={interpolationMethod}
              reserveSoc={reserveSoc}
              targetSoc={targetSoc}
            />

            {/* Breakdown Tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 overflow-x-auto">
                <h3 className="text-sm font-medium mb-3">
                  Numerical Integration Comparison
                </h3>
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-400">
                    <tr>
                      <th className="pb-2 pr-3 font-medium">Method</th>
                      <th className="pb-2 pr-3 text-right font-medium">Energy (kWh)</th>
                      <th className="pb-2 text-right font-medium">n</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    <tr>
                      <td className="py-2 pr-3 font-sans text-zinc-700 dark:text-zinc-300">
                        Simpson&apos;s 1/3
                      </td>
                      <td className="py-2 pr-3 text-right">
                        {prediction.energySimpsonKwh.toFixed(4)}
                      </td>
                      <td className="py-2 text-right text-zinc-500">
                        {prediction.usedSubintervals}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-sans text-zinc-700 dark:text-zinc-300">
                        Trapezoidal Rule
                      </td>
                      <td className="py-2 pr-3 text-right">
                        {prediction.energyTrapezoidalKwh.toFixed(4)}
                      </td>
                      <td className="py-2 text-right text-zinc-500">
                        {prediction.usedSubintervals}
                      </td>
                    </tr>
                    <tr className="text-zinc-500">
                      <td className="py-2 pr-3 font-sans">|Δ Difference|</td>
                      <td className="py-2 pr-3 text-right">
                        {prediction.energyDeltaKwh.toFixed(5)}
                      </td>
                      <td className="py-2 text-right">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 overflow-x-auto">
                <h3 className="text-sm font-medium mb-3">
                  DC Fast-Charging Stop Itinerary
                </h3>
                {prediction.stops.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4">
                    No charging stops needed for this trip configuration.
                  </p>
                ) : (
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-400">
                      <tr>
                        <th className="pb-2 pr-2 font-medium">Stop</th>
                        <th className="pb-2 pr-2 text-right font-medium">At km</th>
                        <th className="pb-2 pr-2 text-right font-medium">SoC</th>
                        <th className="pb-2 pr-2 text-right font-medium">+kWh</th>
                        <th className="pb-2 text-right font-medium">Time</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {prediction.stops.map((s) => (
                        <tr key={s.stopNumber}>
                          <td className="py-2 pr-2 text-zinc-500">#{s.stopNumber}</td>
                          <td className="py-2 pr-2 text-right">
                            {s.atDistanceKm.toFixed(0)}
                          </td>
                          <td className="py-2 pr-2 text-right">
                            {s.arrivalSocPct.toFixed(0)}%→{s.departSocPct.toFixed(0)}%
                          </td>
                          <td className="py-2 pr-2 text-right">
                            {s.energyAddedKwh.toFixed(1)}
                          </td>
                          <td className="py-2 text-right">
                            {s.chargeTimeMin.toFixed(0)}m
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
