"use client";

import { useMemo, useState } from "react";
import {
  BatteryCharging,
  Gauge,
  ThermometerSun,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Zap,
} from "lucide-react";
import {
  EV_MODELS,
  predictTrip,
  type DriveProfile,
  type InterpolationMethod,
} from "@/lib/evMath";
import { EvCharts } from "@/components/EvCharts";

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Zap className="h-5 w-5 text-emerald-500" />
              EV Battery Range &amp; Charging Predictor
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-world highway trip depletion &amp; DC fast-charging taper using
              Simpson&apos;s / Trapezoidal integration and Cubic Spline interpolation.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
              India Highway Context
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Controls Sidebar */}
          <section
            aria-label="Trip and Vehicle Parameters"
            className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-4 h-fit"
          >
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Inputs &amp; Numerical Settings
            </h2>

            <div className="space-y-1">
              <label
                htmlFor="ev-model"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                EV Model
              </label>
              <select
                id="ev-model"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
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
                <label
                  htmlFor="trip-distance"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Trip Distance (km)
                </label>
                <input
                  id="trip-distance"
                  type="number"
                  min={0}
                  max={2500}
                  value={tripDistanceKm}
                  onChange={(e) => setTripDistanceKm(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="cruise-speed"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Cruise Speed (km/h)
                </label>
                <input
                  id="cruise-speed"
                  type="number"
                  min={20}
                  max={140}
                  value={cruiseSpeedKmh}
                  onChange={(e) => setCruiseSpeedKmh(Number(e.target.value) || 20)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="ambient-temp" className="font-medium">
                  Ambient Temperature
                </label>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {ambientTempC}°C (×{prediction.thermalPenaltyFactor.toFixed(2)})
                </span>
              </div>
              <input
                id="ambient-temp"
                type="range"
                min={5}
                max={48}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={acOn}
                  onChange={(e) => setAcOn(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Cabin AC On ({prediction.acLoadKw.toFixed(2)} kW)
              </label>

              <select
                aria-label="Drive Profile"
                value={driveProfile}
                onChange={(e) => setDriveProfile(e.target.value as DriveProfile)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs"
              >
                <option value="highway">Highway Steady</option>
                <option value="city">City Stop &amp; Go</option>
                <option value="mixed">Mixed + Ghats</option>
              </select>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="start-soc" className="block text-xs font-medium">
                  Start SoC %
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
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="target-soc" className="block text-xs font-medium">
                  Charge To %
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
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reserve-soc" className="block text-xs font-medium">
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
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="charger-cap" className="block text-xs font-medium">
                  DC Charger (kW)
                </label>
                <select
                  id="charger-cap"
                  value={chargerCapKw}
                  onChange={(e) => setChargerCapKw(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm"
                >
                  <option value={30}>30 kW (Town DC)</option>
                  <option value={60}>60 kW (Highway)</option>
                  <option value={120}>120 kW (Fast DC)</option>
                  <option value={240}>240 kW (Ultra-Fast)</option>
                </select>
              </div>
              <div>
                <label htmlFor="charger-gap" className="block text-xs font-medium">
                  Charger Gap (km)
                </label>
                <input
                  id="charger-gap"
                  type="number"
                  min={0}
                  max={400}
                  value={chargerGapKm}
                  onChange={(e) => setChargerGapKm(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="subintervals" className="font-medium">
                  Integration Subintervals (n)
                </label>
                <span className="font-mono">{subintervals}</span>
              </div>
              <input
                id="subintervals"
                type="range"
                min={4}
                max={120}
                step={2}
                value={subintervals}
                onChange={(e) => setSubintervals(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <span className="block text-xs font-medium mb-1">
                Charging Curve Interpolation
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInterpolationMethod("spline")}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    interpolationMethod === "spline"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Cubic Spline
                </button>
                <button
                  type="button"
                  onClick={() => setInterpolationMethod("linear")}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    interpolationMethod === "linear"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Linear
                </button>
              </div>
            </div>
          </section>

          {/* Results Column */}
          <div className="xl:col-span-8 space-y-6">
            {/* Status Banner */}
            {prediction.rangeGapWarning ? (
              <div
                role="alert"
                className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-800 dark:text-red-200 flex items-center gap-2"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>Range Gap Warning:</strong> Highway charger spacing (
                  {chargerGapKm} km) exceeds usable leg range at current speed, heat,
                  and reserve SoC. Reduce speed or raise charge target.
                </span>
              </div>
            ) : prediction.singleChargeReachable ? (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Reachable on a single charge with at least {reserveSoc}% reserve
                  buffer.
                </span>
              </div>
            ) : (
              <div
                role="status"
                className="rounded-xl border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-3 text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2"
              >
                <BatteryCharging className="h-4 w-4 shrink-0" />
                <span>
                  Requires <strong>{prediction.stops.length}</strong> DC fast-charging{" "}
                  {prediction.stops.length === 1 ? "stop" : "stops"} (~
                  {prediction.totalChargeTimeMin.toFixed(0)} min charging total).
                </span>
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Gauge className="h-3.5 w-3.5 text-emerald-500" />
                  Realistic Range
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {prediction.realisticRangeKm.toFixed(0)} km
                </div>
                <div className="text-xs text-slate-500">
                  vs {model.headlineRangeKm} km claim (
                  <span
                    className={
                      prediction.rangeDropPct > 0
                        ? "text-rose-500"
                        : "text-emerald-500"
                    }
                  >
                    {prediction.rangeDropPct > 0 ? "-" : "+"}
                    {Math.abs(prediction.rangeDropPct).toFixed(0)}%
                  </span>
                  )
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Zap className="h-3.5 w-3.5 text-blue-500" />
                  Energy Drawn
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {prediction.energySimpsonKwh.toFixed(2)} kWh
                </div>
                <div className="text-xs text-slate-500">
                  {prediction.avgWhPerKm.toFixed(0)} Wh/km avg
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-violet-500" />
                  Total Trip Time
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {prediction.totalTripTimeHours.toFixed(1)} h
                </div>
                <div className="text-xs text-slate-500">
                  {prediction.driveTimeHours.toFixed(1)}h drive +{" "}
                  {prediction.totalChargeTimeMin.toFixed(0)}m charge
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ThermometerSun className="h-3.5 w-3.5 text-amber-500" />
                  Charge Stop ({reserveSoc}→{targetSoc}%)
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {prediction.singleStopChargeMin.toFixed(0)} min
                </div>
                <div className="text-xs text-slate-500">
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

            {/* Integration Comparison & Stop Itinerary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm overflow-x-auto">
                <h3 className="text-sm font-semibold mb-2">
                  Numerical Integration Comparison
                </h3>
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="py-1.5 pr-3">Method</th>
                      <th className="py-1.5 pr-3 text-right">Energy (kWh)</th>
                      <th className="py-1.5 text-right">n</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="py-1.5 pr-3 font-sans">Simpson&apos;s 1/3</td>
                      <td className="py-1.5 pr-3 text-right">
                        {prediction.energySimpsonKwh.toFixed(4)}
                      </td>
                      <td className="py-1.5 text-right">{prediction.usedSubintervals}</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-3 font-sans">Trapezoidal Rule</td>
                      <td className="py-1.5 pr-3 text-right">
                        {prediction.energyTrapezoidalKwh.toFixed(4)}
                      </td>
                      <td className="py-1.5 text-right">{prediction.usedSubintervals}</td>
                    </tr>
                    <tr className="text-slate-500">
                      <td className="py-1.5 pr-3 font-sans">|Δ Difference|</td>
                      <td className="py-1.5 pr-3 text-right">
                        {prediction.energyDeltaKwh.toFixed(5)}
                      </td>
                      <td className="py-1.5 text-right">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm overflow-x-auto">
                <h3 className="text-sm font-semibold mb-2">
                  DC Fast-Charging Stop Itinerary
                </h3>
                {prediction.stops.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    No charging stops needed for this trip configuration.
                  </p>
                ) : (
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <tr>
                        <th className="py-1.5 pr-2">Stop</th>
                        <th className="py-1.5 pr-2 text-right">At km</th>
                        <th className="py-1.5 pr-2 text-right">SoC</th>
                        <th className="py-1.5 pr-2 text-right">+kWh</th>
                        <th className="py-1.5 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono divide-y divide-slate-100 dark:divide-slate-800">
                      {prediction.stops.map((s) => (
                        <tr key={s.stopNumber}>
                          <td className="py-1.5 pr-2">#{s.stopNumber}</td>
                          <td className="py-1.5 pr-2 text-right">
                            {s.atDistanceKm.toFixed(0)}
                          </td>
                          <td className="py-1.5 pr-2 text-right">
                            {s.arrivalSocPct.toFixed(0)}%→{s.departSocPct.toFixed(0)}%
                          </td>
                          <td className="py-1.5 pr-2 text-right">
                            {s.energyAddedKwh.toFixed(1)}
                          </td>
                          <td className="py-1.5 text-right">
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
