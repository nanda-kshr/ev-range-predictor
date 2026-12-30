export type DriveProfile = "highway" | "city" | "mixed";
export type InterpolationMethod = "spline" | "linear";

export interface ChargingPoint {
  soc: number; // 0..100 (%)
  powerKw: number;
}

export interface EvModel {
  id: string;
  name: string;
  batteryKwh: number;
  headlineRangeKm: number; // ARAI / claimed range
  massKg: number; // curb + payload approx
  dragAreaCdA: number; // m^2
  rollingCoeff: number; // Crr
  drivetrainEff: number; // 0..1
  regenEff: number; // 0..1
  baseAuxKw: number;
  chargingCurve: ChargingPoint[]; // nominal DC fast-charging taper knots
}

export const EV_MODELS: EvModel[] = [
  {
    id: "nexon-ev-lr",
    name: "Tata Nexon EV LR (45 kWh)",
    batteryKwh: 45,
    headlineRangeKm: 489,
    massKg: 1580,
    dragAreaCdA: 0.78,
    rollingCoeff: 0.011,
    drivetrainEff: 0.87,
    regenEff: 0.62,
    baseAuxKw: 0.35,
    chargingCurve: [
      { soc: 0, powerKw: 48 },
      { soc: 10, powerKw: 58 },
      { soc: 20, powerKw: 60 },
      { soc: 40, powerKw: 58 },
      { soc: 60, powerKw: 45 },
      { soc: 80, powerKw: 26 },
      { soc: 90, powerKw: 14 },
      { soc: 100, powerKw: 6 },
    ],
  },
  {
    id: "mg-zs-ev",
    name: "MG ZS EV (50.3 kWh)",
    batteryKwh: 50.3,
    headlineRangeKm: 461,
    massKg: 1730,
    dragAreaCdA: 0.82,
    rollingCoeff: 0.011,
    drivetrainEff: 0.86,
    regenEff: 0.6,
    baseAuxKw: 0.4,
    chargingCurve: [
      { soc: 0, powerKw: 52 },
      { soc: 10, powerKw: 70 },
      { soc: 20, powerKw: 76 },
      { soc: 40, powerKw: 74 },
      { soc: 60, powerKw: 54 },
      { soc: 80, powerKw: 30 },
      { soc: 90, powerKw: 15 },
      { soc: 100, powerKw: 7 },
    ],
  },
  {
    id: "mahindra-be6",
    name: "Mahindra BE 6 (79 kWh)",
    batteryKwh: 79,
    headlineRangeKm: 682,
    massKg: 2080,
    dragAreaCdA: 0.72,
    rollingCoeff: 0.01,
    drivetrainEff: 0.9,
    regenEff: 0.68,
    baseAuxKw: 0.42,
    chargingCurve: [
      { soc: 0, powerKw: 110 },
      { soc: 10, powerKw: 155 },
      { soc: 20, powerKw: 175 },
      { soc: 40, powerKw: 168 },
      { soc: 60, powerKw: 120 },
      { soc: 80, powerKw: 68 },
      { soc: 90, powerKw: 35 },
      { soc: 100, powerKw: 12 },
    ],
  },
  {
    id: "ioniq-5",
    name: "Hyundai Ioniq 5 (72.6 kWh)",
    batteryKwh: 72.6,
    headlineRangeKm: 631,
    massKg: 2120,
    dragAreaCdA: 0.75,
    rollingCoeff: 0.01,
    drivetrainEff: 0.9,
    regenEff: 0.7,
    baseAuxKw: 0.4,
    chargingCurve: [
      { soc: 0, powerKw: 130 },
      { soc: 10, powerKw: 185 },
      { soc: 20, powerKw: 220 },
      { soc: 40, powerKw: 195 },
      { soc: 60, powerKw: 145 },
      { soc: 80, powerKw: 88 },
      { soc: 90, powerKw: 42 },
      { soc: 100, powerKw: 14 },
    ],
  },
];

export interface TripParams {
  model: EvModel;
  tripDistanceKm: number;
  cruiseSpeedKmh: number;
  ambientTempC: number;
  acOn: boolean;
  driveProfile: DriveProfile;
  startSoc: number; // %
  targetSoc: number; // % (charge-to target at DC stops)
  reserveSoc: number; // % minimum safe arrival buffer
  chargerCapKw: number; // station max rating in kW
  chargerGapKm: number; // typical distance between highway DC fast chargers
  subintervals: number; // n for Simpson / Trapezoidal
  interpolationMethod: InterpolationMethod;
}

export interface PowerSample {
  timeH: number;
  distanceKm: number;
  speedKmh: number;
  gradePct: number;
  powerKw: number;
  cumulativeKwh: number;
  socPct: number;
}

export interface ChargingStop {
  stopNumber: number;
  atDistanceKm: number;
  arrivalSocPct: number;
  departSocPct: number;
  energyAddedKwh: number;
  chargeTimeMin: number;
  peakUsedKw: number;
}

export interface TripPrediction {
  samples: PowerSample[];
  energyTrapezoidalKwh: number;
  energySimpsonKwh: number;
  energyDeltaKwh: number;
  usedSubintervals: number;
  avgWhPerKm: number;
  realisticRangeKm: number;
  rangeDropPct: number;
  driveTimeHours: number;
  acLoadKw: number;
  thermalPenaltyFactor: number;
  singleChargeReachable: boolean;
  rangeGapWarning: boolean;
  stops: ChargingStop[];
  totalChargeTimeMin: number;
  totalTripTimeHours: number;
  singleStopChargeMin: number;
  chargeCurveKnots: ChargingPoint[];
  chargeCurveDense: { soc: number; powerKw: number }[];
  chargeTimeSeries: { soc: number; minutes: number }[];
}

const AIR_DENSITY = 1.225; // kg/m^3
const GRAVITY = 9.81; // m/s^2
const CHARGER_EFFICIENCY = 0.92;

/**
 * Composite Trapezoidal rule for uniformly spaced samples y[0..n] over [a, b].
 */
export function trapezoidalRule(y: number[], a: number, b: number): number {
  const n = y.length - 1;
  if (n <= 0 || b === a) return 0;
  const h = (b - a) / n;
  let sum = 0.5 * (y[0] + y[n]);
  for (let i = 1; i < n; i++) {
    sum += y[i];
  }
  return sum * h;
}

/**
 * Composite Simpson's 1/3 rule for uniformly spaced samples y[0..n] over [a, b].
 * If n is odd and n >= 3, applies Simpson's 1/3 on [0..n-3] and Simpson's 3/8 on the last 3 subintervals
 * (exact for polynomials up to degree 3). For n === 1, falls back to the Trapezoidal rule.
 */
export function simpsonsRule(y: number[], a: number, b: number): number {
  const n = y.length - 1;
  if (n <= 0 || b === a) return 0;
  if (n === 1) return trapezoidalRule(y, a, b);

  const h = (b - a) / n;

  if (n % 2 === 1) {
    const split = n - 3;
    let sum = 0;
    if (split > 0) {
      let s13 = y[0] + y[split];
      for (let i = 1; i < split; i++) {
        s13 += (i % 2 === 1 ? 4 : 2) * y[i];
      }
      sum += (s13 * h) / 3;
    }
    sum += ((3 * h) / 8) * (y[split] + 3 * y[split + 1] + 3 * y[split + 2] + y[split + 3]);
    return sum;
  }

  let sum = y[0] + y[n];
  for (let i = 1; i < n; i++) {
    sum += (i % 2 === 1 ? 4 : 2) * y[i];
  }
  return (sum * h) / 3;
}

/**
 * Piecewise linear interpolation through sorted knots (x, y).
 */
export function linearInterpolate(points: ChargingPoint[], x: number): number {
  if (points.length === 0) return 0;
  if (x <= points[0].soc) return points[0].powerKw;
  if (x >= points[points.length - 1].soc) return points[points.length - 1].powerKw;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (x >= p0.soc && x <= p1.soc) {
      const t = (x - p0.soc) / (p1.soc - p0.soc);
      return p0.powerKw + t * (p1.powerKw - p0.powerKw);
    }
  }
  return points[points.length - 1].powerKw;
}

/**
 * Builds a Natural Cubic Spline evaluator through sorted knots (soc, powerKw).
 * Clamps output to >= 0.5 kW to prevent unphysical negative overshoot near steep taper.
 */
export function createCubicSplineEvaluator(points: ChargingPoint[]): (x: number) => number {
  const n = points.length;
  if (n === 0) return () => 0;
  if (n === 1) return () => points[0].powerKw;
  if (n === 2) return (x) => linearInterpolate(points, x);

  const xs = points.map((p) => p.soc);
  const ys = points.map((p) => p.powerKw);

  const h: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i];
  }

  const alpha: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    alpha[i] =
      (3 / h[i]) * (ys[i + 1] - ys[i]) - (3 / h[i - 1]) * (ys[i] - ys[i - 1]);
  }

  const l: number[] = new Array(n).fill(0);
  const mu: number[] = new Array(n).fill(0);
  const z: number[] = new Array(n).fill(0);
  l[0] = 1;

  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }

  l[n - 1] = 1;
  const c: number[] = new Array(n).fill(0);
  const b: number[] = new Array(n - 1).fill(0);
  const d: number[] = new Array(n - 1).fill(0);

  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (ys[j + 1] - ys[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }

  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];

    let i = n - 2;
    for (let k = 0; k < n - 1; k++) {
      if (x >= xs[k] && x <= xs[k + 1]) {
        i = k;
        break;
      }
    }
    const dx = x - xs[i];
    const value = ys[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx;
    return Math.max(0.5, value);
  };
}

/**
 * Thermal battery & HVAC penalty factor based on Indian ambient temperature (°C).
 * Optimal battery window is roughly 20°C–30°C.
 */
export function computeThermalPenalty(ambientTempC: number): number {
  if (ambientTempC > 30) {
    // Battery cooling & internal resistance rise in Indian summers (e.g. 42-46°C)
    return 1 + (ambientTempC - 30) * 0.011;
  }
  if (ambientTempC < 18) {
    return 1 + (18 - ambientTempC) * 0.015;
  }
  return 1;
}

/**
 * Estimated AC / cabin conditioning electrical draw in kW.
 */
export function computeAcLoadKw(ambientTempC: number, acOn: boolean): number {
  if (!acOn) return 0;
  if (ambientTempC >= 30) {
    return 1.2 + (ambientTempC - 30) * 0.11; // up to ~3 kW at 46°C
  }
  if (ambientTempC >= 20) {
    return 0.7 + (ambientTempC - 20) * 0.05;
  }
  // Heating load in cool weather
  return 1.2 + (20 - ambientTempC) * 0.1;
}

/**
 * Instantaneous speed (km/h) and road grade (%) for a normalized trip fraction u in [0, 1].
 */
function profileAt(
  u: number,
  cruiseSpeedKmh: number,
  driveProfile: DriveProfile
): { speedKmh: number; gradePct: number } {
  if (driveProfile === "highway") {
    const speedKmh = cruiseSpeedKmh * (0.94 + 0.08 * Math.sin(u * Math.PI * 6));
    const gradePct = 1.6 * Math.sin(u * Math.PI * 4);
    return { speedKmh: Math.max(10, speedKmh), gradePct };
  }
  if (driveProfile === "city") {
    const base = Math.min(cruiseSpeedKmh, 55);
    const wave = 0.5 + 0.5 * Math.sin(u * Math.PI * 12);
    const speedKmh = base * (0.28 + 0.85 * wave);
    const gradePct = 0.9 * Math.sin(u * Math.PI * 6);
    return { speedKmh: Math.max(5, speedKmh), gradePct };
  }
  // mixed expressway + ghats/hills
  const speedKmh =
    cruiseSpeedKmh * (0.78 + 0.24 * Math.sin(u * Math.PI * 8) - 0.1 * Math.cos(u * Math.PI * 3));
  const gradePct = 3.8 * Math.sin(u * Math.PI * 3) + 1.2 * Math.cos(u * Math.PI * 7);
  return { speedKmh: Math.max(12, speedKmh), gradePct };
}

/**
 * Computes instantaneous battery power draw (kW) given vehicle physics & conditions.
 */
export function computeInstantPowerKw(
  model: EvModel,
  speedKmh: number,
  gradePct: number,
  acLoadKw: number,
  thermalPenalty: number
): number {
  const v = speedKmh / 3.6; // m/s
  const slopeRad = Math.atan(gradePct / 100);

  const fAero = 0.5 * AIR_DENSITY * model.dragAreaCdA * v * v;
  const fRoll = model.massKg * GRAVITY * model.rollingCoeff * Math.cos(slopeRad);
  const fGrade = model.massKg * GRAVITY * Math.sin(slopeRad);

  const wheelPowerKw = ((fAero + fRoll + fGrade) * v) / 1000;
  const tractionPowerKw =
    wheelPowerKw >= 0
      ? wheelPowerKw / model.drivetrainEff
      : wheelPowerKw * model.regenEff; // negative = regenerative braking

  const totalKw = (tractionPowerKw + model.baseAuxKw + acLoadKw) * thermalPenalty;
  return totalKw;
}

/**
 * Returns the capped charging power curve knots (bounded by DC fast charger rating).
 */
export function getCappedChargingCurve(
  model: EvModel,
  chargerCapKw: number
): ChargingPoint[] {
  const safeCap = Math.max(3, chargerCapKw);
  return model.chargingCurve.map((pt) => ({
    soc: pt.soc,
    powerKw: Math.min(pt.powerKw, safeCap),
  }));
}

/**
 * Integrates charging time in minutes between startSoc and targetSoc using Simpson's rule:
 * t (hours) = (batteryKwh / 100) * integral_{s0}^{s1} 1 / (eta_chg * P_chg(s)) ds
 */
export function computeChargingTimeMin(
  batteryKwh: number,
  curveEvaluator: (soc: number) => number,
  startSoc: number,
  targetSoc: number,
  subintervals = 40
): number {
  const s0 = Math.max(0, Math.min(100, startSoc));
  const s1 = Math.max(0, Math.min(100, targetSoc));
  if (s1 <= s0) return 0;

  const n = Math.max(4, subintervals % 2 === 0 ? subintervals : subintervals + 1);
  const integrandValues: number[] = [];
  for (let i = 0; i <= n; i++) {
    const soc = s0 + ((s1 - s0) * i) / n;
    const pKw = Math.max(1, curveEvaluator(soc));
    integrandValues.push(1 / (CHARGER_EFFICIENCY * pKw));
  }
  const hours = (batteryKwh / 100) * simpsonsRule(integrandValues, s0, s1);
  return hours * 60;
}

/**
 * Main prediction pipeline combining Simpson's/Trapezoidal energy integration
 * and Cubic Spline/Linear charging curve interpolation.
 */
export function predictTrip(params: TripParams): TripPrediction {
  const {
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
  } = params;

  const safeDistance = Math.max(0, tripDistanceKm);
  const safeSpeed = Math.max(15, cruiseSpeedKmh);
  const n = Math.max(4, Math.min(200, Math.floor(subintervals)));
  const acLoadKw = computeAcLoadKw(ambientTempC, acOn);
  const thermalPenaltyFactor = computeThermalPenalty(ambientTempC);

  // Compute average speed along profile to convert distance to total trip duration
  let speedSum = 0;
  for (let i = 0; i <= n; i++) {
    speedSum += profileAt(i / n, safeSpeed, driveProfile).speedKmh;
  }
  const avgSpeedKmh = speedSum / (n + 1);
  const driveTimeHours = safeDistance > 0 ? safeDistance / avgSpeedKmh : 0;

  const powerValues: number[] = [];
  const rawMeta: { timeH: number; distanceKm: number; speedKmh: number; gradePct: number }[] = [];

  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const timeH = u * driveTimeHours;
    const distanceKm = u * safeDistance;
    const { speedKmh, gradePct } = profileAt(u, safeSpeed, driveProfile);
    const powerKw =
      safeDistance === 0
        ? 0
        : computeInstantPowerKw(model, speedKmh, gradePct, acLoadKw, thermalPenaltyFactor);
    powerValues.push(powerKw);
    rawMeta.push({ timeH, distanceKm, speedKmh, gradePct });
  }

  const energyTrapezoidalKwh = trapezoidalRule(powerValues, 0, driveTimeHours);
  const energySimpsonKwh = simpsonsRule(powerValues, 0, driveTimeHours);
  const energyDeltaKwh = Math.abs(energySimpsonKwh - energyTrapezoidalKwh);

  // Build cumulative SoC depletion curve using Simpson/Trapezoid progressive segments
  const samples: PowerSample[] = [];
  let cumulativeKwh = 0;
  const h = n > 0 ? driveTimeHours / n : 0;
  for (let i = 0; i <= n; i++) {
    if (i > 0) {
      cumulativeKwh += 0.5 * (powerValues[i - 1] + powerValues[i]) * h;
    }
    const socPct = Math.max(0, startSoc - (cumulativeKwh / model.batteryKwh) * 100);
    samples.push({
      ...rawMeta[i],
      powerKw: powerValues[i],
      cumulativeKwh,
      socPct,
    });
  }

  // Average Wh/km — fallback to steady cruise reference when distance === 0
  let avgWhPerKm: number;
  if (safeDistance > 0 && energySimpsonKwh > 0) {
    avgWhPerKm = (energySimpsonKwh * 1000) / safeDistance;
  } else {
    const refKw = computeInstantPowerKw(model, safeSpeed, 0, acLoadKw, thermalPenaltyFactor);
    avgWhPerKm = (refKw * 1000) / safeSpeed;
  }

  const realisticRangeKm =
    avgWhPerKm > 0 ? (model.batteryKwh * 1000) / avgWhPerKm : model.headlineRangeKm;
  const rangeDropPct = ((model.headlineRangeKm - realisticRangeKm) / model.headlineRangeKm) * 100;

  // Charging curve interpolation
  const chargeCurveKnots = getCappedChargingCurve(model, chargerCapKw);
  const evaluateCurve =
    interpolationMethod === "spline"
      ? createCubicSplineEvaluator(chargeCurveKnots)
      : (x: number) => linearInterpolate(chargeCurveKnots, x);

  const chargeCurveDense: { soc: number; powerKw: number }[] = [];
  const chargeTimeSeries: { soc: number; minutes: number }[] = [];
  for (let soc = 0; soc <= 100; soc += 2) {
    const p = evaluateCurve(soc);
    chargeCurveDense.push({ soc, powerKw: Number(p.toFixed(2)) });
    chargeTimeSeries.push({
      soc,
      minutes: Number(computeChargingTimeMin(model.batteryKwh, evaluateCurve, 0, soc, 24).toFixed(1)),
    });
  }

  const singleStopChargeMin = computeChargingTimeMin(
    model.batteryKwh,
    evaluateCurve,
    reserveSoc,
    targetSoc
  );

  // Simulate highway trip stops respecting reserve SoC and charger gap
  const kwhPerKm = avgWhPerKm / 1000;
  const usableFirstLegKm =
    kwhPerKm > 0 ? Math.max(0, ((startSoc - reserveSoc) / 100) * model.batteryKwh) / kwhPerKm : Infinity;
  const usableNextLegKm =
    kwhPerKm > 0 ? Math.max(0, ((targetSoc - reserveSoc) / 100) * model.batteryKwh) / kwhPerKm : Infinity;

  const singleChargeReachable = safeDistance <= usableFirstLegKm;
  const rangeGapWarning =
    !singleChargeReachable && chargerGapKm > 0 && chargerGapKm > usableNextLegKm;

  const stops: ChargingStop[] = [];
  if (!singleChargeReachable && kwhPerKm > 0 && usableNextLegKm > 5) {
    let remainingKm = safeDistance;
    let currentSoc = startSoc;
    let traveledKm = 0;
    let stopNum = 1;
    const maxStops = 25;

    while (stopNum <= maxStops) {
      const legReachKm = Math.max(0, ((currentSoc - reserveSoc) / 100) * model.batteryKwh) / kwhPerKm;
      if (remainingKm <= legReachKm) break;

      // Pick furthest realistic charger before hitting reserve, snapped to chargerGapKm if provided
      let legDistKm = legReachKm;
      if (chargerGapKm > 0 && chargerGapKm < legReachKm) {
        legDistKm = Math.floor(legReachKm / chargerGapKm) * chargerGapKm;
        if (legDistKm <= 0) legDistKm = legReachKm;
      }

      traveledKm += legDistKm;
      remainingKm -= legDistKm;
      const socUsed = (legDistKm * kwhPerKm * 100) / model.batteryKwh;
      const arrivalSocPct = Math.max(0, currentSoc - socUsed);
      const departSocPct = Math.max(arrivalSocPct, targetSoc);
      const energyAddedKwh = ((departSocPct - arrivalSocPct) / 100) * model.batteryKwh;
      const chargeTimeMin = computeChargingTimeMin(
        model.batteryKwh,
        evaluateCurve,
        arrivalSocPct,
        departSocPct
      );

      let peakUsedKw = 0;
      for (let s = Math.floor(arrivalSocPct); s <= Math.ceil(departSocPct); s++) {
        peakUsedKw = Math.max(peakUsedKw, evaluateCurve(s));
      }

      stops.push({
        stopNumber: stopNum,
        atDistanceKm: traveledKm,
        arrivalSocPct,
        departSocPct,
        energyAddedKwh,
        chargeTimeMin,
        peakUsedKw,
      });

      currentSoc = departSocPct;
      stopNum++;
    }
  }

  const totalChargeTimeMin = stops.reduce((acc, s) => acc + s.chargeTimeMin, 0);
  const totalTripTimeHours = driveTimeHours + totalChargeTimeMin / 60;

  return {
    samples,
    energyTrapezoidalKwh,
    energySimpsonKwh,
    energyDeltaKwh,
    usedSubintervals: n,
    avgWhPerKm,
    realisticRangeKm,
    rangeDropPct,
    driveTimeHours,
    acLoadKw,
    thermalPenaltyFactor,
    singleChargeReachable,
    rangeGapWarning,
    stops,
    totalChargeTimeMin,
    totalTripTimeHours,
    singleStopChargeMin,
    chargeCurveKnots,
    chargeCurveDense,
    chargeTimeSeries,
  };
}
