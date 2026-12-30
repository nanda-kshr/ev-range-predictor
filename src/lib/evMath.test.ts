import { describe, expect, it } from "vitest";
import {
  EV_MODELS,
  computeAcLoadKw,
  computeChargingTimeMin,
  computeThermalPenalty,
  createCubicSplineEvaluator,
  linearInterpolate,
  predictTrip,
  simpsonsRule,
  trapezoidalRule,
} from "./evMath";

describe("Numerical integration rules", () => {
  it("integrates linear function exactly with Trapezoidal rule", () => {
    // integral of 2x + 1 on [0, 4] = [x^2 + x]_0^4 = 20
    const y = [0, 1, 2, 3, 4].map((x) => 2 * x + 1);
    expect(trapezoidalRule(y, 0, 4)).toBeCloseTo(20, 10);
  });

  it("integrates cubic polynomial exactly with Simpson's 1/3 rule", () => {
    // integral of x^3 on [0, 2] = 4
    const n = 4;
    const y = Array.from({ length: n + 1 }, (_, i) => {
      const x = (2 * i) / n;
      return x ** 3;
    });
    expect(simpsonsRule(y, 0, 2)).toBeCloseTo(4, 10);
  });

  it("handles odd subinterval counts in Simpson's rule accurately", () => {
    // integral of x^2 on [0, 3] = 9
    const n = 5;
    const y = Array.from({ length: n + 1 }, (_, i) => {
      const x = (3 * i) / n;
      return x ** 2;
    });
    expect(simpsonsRule(y, 0, 3)).toBeCloseTo(9, 10);
  });

  it("returns 0 for degenerate intervals", () => {
    expect(trapezoidalRule([10], 0, 0)).toBe(0);
    expect(simpsonsRule([10], 0, 0)).toBe(0);
    expect(trapezoidalRule([1, 2], 5, 5)).toBe(0);
  });
});

describe("Charging curve interpolation", () => {
  const knots = EV_MODELS[0].chargingCurve;

  it("passes exactly through measured knots for linear interpolation", () => {
    for (const pt of knots) {
      expect(linearInterpolate(knots, pt.soc)).toBeCloseTo(pt.powerKw, 8);
    }
    // Midpoint between (60, 45) and (80, 26) = 35.5
    expect(linearInterpolate(knots, 70)).toBeCloseTo(35.5, 8);
  });

  it("passes exactly through measured knots for natural cubic spline", () => {
    const spline = createCubicSplineEvaluator(knots);
    for (const pt of knots) {
      expect(spline(pt.soc)).toBeCloseTo(pt.powerKw, 8);
    }
  });

  it("clamps spline and linear queries to endpoints outside [0, 100]", () => {
    const spline = createCubicSplineEvaluator(knots);
    expect(linearInterpolate(knots, -10)).toBe(knots[0].powerKw);
    expect(linearInterpolate(knots, 120)).toBe(knots[knots.length - 1].powerKw);
    expect(spline(-10)).toBe(knots[0].powerKw);
    expect(spline(120)).toBe(knots[knots.length - 1].powerKw);
  });

  it("computes realistic charging time for constant 50 kW curve", () => {
    // 50 kWh battery, 0 -> 100% at constant 50 kW with 92% efficiency = 1 / 0.92 h = 65.217 min
    const mins = computeChargingTimeMin(50, () => 50, 0, 100, 20);
    expect(mins).toBeCloseTo(60 / 0.92, 3);
  });

  it("returns 0 charging time when targetSoC <= startSoC", () => {
    expect(computeChargingTimeMin(50, () => 50, 80, 80)).toBe(0);
    expect(computeChargingTimeMin(50, () => 50, 80, 40)).toBe(0);
  });
});

describe("Thermal & AC penalties and trip prediction", () => {
  it("increases thermal penalty and AC load in high Indian summer heat", () => {
    expect(computeThermalPenalty(25)).toBe(1);
    expect(computeThermalPenalty(44)).toBeGreaterThan(1.1);
    expect(computeAcLoadKw(44, false)).toBe(0);
    expect(computeAcLoadKw(44, true)).toBeGreaterThan(computeAcLoadKw(26, true));
  });

  it("predicts charging stops for a long highway trip", () => {
    const result = predictTrip({
      model: EV_MODELS[0],
      tripDistanceKm: 600,
      cruiseSpeedKmh: 100,
      ambientTempC: 42,
      acOn: true,
      driveProfile: "highway",
      startSoc: 95,
      targetSoc: 80,
      reserveSoc: 15,
      chargerCapKw: 60,
      chargerGapKm: 70,
      subintervals: 40,
      interpolationMethod: "spline",
    });

    expect(result.singleChargeReachable).toBe(false);
    expect(result.stops.length).toBeGreaterThanOrEqual(2);
    expect(result.totalChargeTimeMin).toBeGreaterThan(0);
    expect(result.realisticRangeKm).toBeLessThan(EV_MODELS[0].headlineRangeKm);
    expect(result.energyDeltaKwh).toBeGreaterThanOrEqual(0);
  });

  it("handles zero trip distance gracefully without NaN", () => {
    const result = predictTrip({
      model: EV_MODELS[0],
      tripDistanceKm: 0,
      cruiseSpeedKmh: 90,
      ambientTempC: 30,
      acOn: true,
      driveProfile: "highway",
      startSoc: 90,
      targetSoc: 80,
      reserveSoc: 15,
      chargerCapKw: 60,
      chargerGapKm: 80,
      subintervals: 20,
      interpolationMethod: "linear",
    });

    expect(result.energySimpsonKwh).toBe(0);
    expect(result.energyTrapezoidalKwh).toBe(0);
    expect(Number.isFinite(result.realisticRangeKm)).toBe(true);
    expect(result.singleChargeReachable).toBe(true);
    expect(result.stops).toHaveLength(0);
  });

  it("flags range gap warning when charger spacing exceeds usable leg range", () => {
    const result = predictTrip({
      model: EV_MODELS[0],
      tripDistanceKm: 500,
      cruiseSpeedKmh: 120,
      ambientTempC: 46,
      acOn: true,
      driveProfile: "mixed",
      startSoc: 80,
      targetSoc: 60,
      reserveSoc: 25,
      chargerCapKw: 30,
      chargerGapKm: 350,
      subintervals: 20,
      interpolationMethod: "spline",
    });

    expect(result.rangeGapWarning).toBe(true);
  });
});
