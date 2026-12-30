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
  "mt-1.5 w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition";

const LABEL_CLASS =
  "block text-xs font-medium text-zinc-600 dark:text-zinc-400";

function StepHeader({
  step,
  title,
  subtitle,
}: {
  step: number;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
        {step}
      </span>
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {title}
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </div>
    </div>
  );
}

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
      {/* Header */}
      <header className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-950">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight inline-flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Zap className="h-4 w-4" />
            </span>
            EV Battery Range &amp; Charging Predictor
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Find out how far your EV really goes on Indian highways and how long your charging stops will take.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-8">
        {/* Step 1: Your Trip */}
        <section
          aria-label="Trip and Vehicle Parameters"
          className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 space-y-5"
        >
          <StepHeader
            step={1}
            title="Set up your trip"
            subtitle="Pick your car, distance, speed, and weather."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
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

            <div>
              <label htmlFor="drive-profile" className={LABEL_CLASS}>
                Road Type
              </label>
              <select
                id="drive-profile"
                aria-label="Drive Profile"
                value={driveProfile}
                onChange={(e) => setDriveProfile(e.target.value as DriveProfile)}
                className={INPUT_CLASS}
              >
                <option value="highway">Highway Steady</option>
                <option value="city">City Stop &amp; Go</option>
                <option value="mixed">Mixed + Ghats</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="ambient-temp" className="font-medium text-zinc-600 dark:text-zinc-400">
                  Outside Temperature
                </label>
                <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                  {ambientTempC}°C
                </span>
              </div>
              <input
                id="ambient-temp"
                type="range"
                min={5}
                max={48}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="mt-3 w-full accent-emerald-600"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acOn}
                  onChange={(e) => setAcOn(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 accent-emerald-600"
                />
                <span>
                  AC On{" "}
                  <span className="text-xs text-zinc-500">
                    ({prediction.acLoadKw.toFixed(1)} kW)
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label htmlFor="start-soc" className={LABEL_CLASS}>
                Start Battery %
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
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="reserve-soc" className={LABEL_CLASS}>
                Safety Buffer %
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

            <div>
              <label htmlFor="charger-cap" className={LABEL_CLASS}>
                Charger Speed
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

            <div className="col-span-2 sm:col-span-1">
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
        </section>

        {/* Step 2: Your Result */}
        <section className="space-y-4">
          <StepHeader
            step={2}
            title="Your trip summary"
            subtitle="Real-world estimate based on your speed, heat, and AC."
          />

          {prediction.rangeGapWarning ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-center gap-2.5"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                <strong>Range Gap Warning:</strong> The {chargerGapKm} km gap between chargers is longer than your safe driving range. Slow down or charge higher.
              </span>
            </div>
          ) : prediction.singleChargeReachable ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/80 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Reachable on a single charge with at least {reserveSoc}% battery left.
              </span>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 flex items-center gap-2.5"
            >
              <BatteryCharging className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                You’ll need <strong>{prediction.stops.length}</strong> fast-charging{" "}
                {prediction.stops.length === 1 ? "stop" : "stops"} (~
                {prediction.totalChargeTimeMin.toFixed(0)} min total charging).
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
              <div className="text-xs text-zinc-500">Real Range</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {prediction.realisticRangeKm.toFixed(0)}
                <span className="ml-1 text-sm font-normal text-zinc-400">km</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500">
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
              <div className="text-xs text-zinc-500">Energy Used</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {prediction.energySimpsonKwh.toFixed(1)}
                <span className="ml-1 text-sm font-normal text-zinc-400">kWh</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {prediction.avgWhPerKm.toFixed(0)} Wh per km
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
              <div className="text-xs text-zinc-500">Total Trip Time</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {prediction.totalTripTimeHours.toFixed(1)}
                <span className="ml-1 text-sm font-normal text-zinc-400">h</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {prediction.driveTimeHours.toFixed(1)}h drive + {prediction.totalChargeTimeMin.toFixed(0)}m charge
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
              <div className="text-xs text-zinc-500">Typical Stop</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {prediction.singleStopChargeMin.toFixed(0)}
                <span className="ml-1 text-sm font-normal text-zinc-400">min</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {reserveSoc}% → {targetSoc}% at {chargerCapKw} kW
              </div>
            </div>
          </div>

          {/* Charging Stop Itinerary right next to summary */}
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 overflow-x-auto">
            <h3 className="text-sm font-semibold mb-1">Charging Stops</h3>
            {prediction.stops.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No charging stops needed for this trip configuration.
              </p>
            ) : (
              <table className="mt-2 w-full text-sm text-left">
                <thead className="border-b border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-400">
                  <tr>
                    <th className="pb-2 pr-3 font-medium">Stop</th>
                    <th className="pb-2 pr-3 font-medium">Distance</th>
                    <th className="pb-2 pr-3 font-medium">Battery</th>
                    <th className="pb-2 pr-3 font-medium">Energy Added</th>
                    <th className="pb-2 text-right font-medium">Wait Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {prediction.stops.map((s) => (
                    <tr key={s.stopNumber}>
                      <td className="py-2.5 pr-3 font-medium">Stop #{s.stopNumber}</td>
                      <td className="py-2.5 pr-3 font-mono text-xs">{s.atDistanceKm.toFixed(0)} km</td>
                      <td className="py-2.5 pr-3 font-mono text-xs">
                        {s.arrivalSocPct.toFixed(0)}% → {s.departSocPct.toFixed(0)}%
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs">+{s.energyAddedKwh.toFixed(1)} kWh</td>
                      <td className="py-2.5 text-right font-mono text-xs font-medium">
                        {s.chargeTimeMin.toFixed(0)} min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Step 3: Charts */}
        <section className="space-y-4">
          <StepHeader
            step={3}
            title="Visual breakdown"
            subtitle="See how your battery drains on the road and slows down while charging."
          />
          <EvCharts
            prediction={prediction}
            interpolationMethod={interpolationMethod}
            reserveSoc={reserveSoc}
            targetSoc={targetSoc}
          />
        </section>

        {/* Step 4: Math behind the numbers */}
        <section className="space-y-4 pb-6">
          <StepHeader
            step={4}
            title="Math behind the estimate"
            subtitle="Compare Simpson's rule vs Trapezoidal rule, and switch how the charging curve is drawn."
          />

          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="subintervals" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Slices used for calculation (n)
                  </label>
                  <span className="font-mono font-medium">{subintervals}</span>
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
                <p className="mt-1 text-[11px] text-zinc-400">
                  More slices = smoother area calculation under the power curve.
                </p>
              </div>

              <div>
                <span className={`${LABEL_CLASS} mb-1.5`}>
                  Charging curve style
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
                <p className="mt-1 text-[11px] text-zinc-400">
                  Cubic Spline draws a smooth curve; Linear connects dots with straight lines.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <h3 className="text-sm font-semibold mb-2">
                Numerical Integration Comparison
              </h3>
              <table className="w-full text-xs text-left">
                <thead className="border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-400">
                  <tr>
                    <th className="pb-2 pr-3 font-medium">Method</th>
                    <th className="pb-2 pr-3 text-right font-medium">Energy (kWh)</th>
                    <th className="pb-2 text-right font-medium">Slices (n)</th>
                  </tr>
                </thead>
                <tbody className="font-mono divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  <tr>
                    <td className="py-2 pr-3 font-sans text-zinc-700 dark:text-zinc-300">
                      Simpson&apos;s 1/3 Rule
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
                    <td className="py-2 pr-3 font-sans">Difference |Δ|</td>
                    <td className="py-2 pr-3 text-right">
                      {prediction.energyDeltaKwh.toFixed(5)}
                    </td>
                    <td className="py-2 text-right">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
