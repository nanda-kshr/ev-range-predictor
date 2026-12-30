import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EvPredictor } from "./EvPredictor";

vi.mock("react-chartjs-2", () => ({
  Line: ({ data }: { data: { datasets: { label: string }[] } }) => (
    <div data-testid="chart-line">
      {data.datasets.map((d) => d.label).join(", ")}
    </div>
  ),
}));

describe("EvPredictor", () => {
  it("renders headline, KPI cards, charts, and numerical comparison table", () => {
    render(<EvPredictor />);

    expect(
      screen.getByRole("heading", { name: /EV Battery Range & Charging Predictor/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/EV Model/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Trip Distance/i)).toBeInTheDocument();
    expect(screen.getByText(/Numerical Integration Comparison/i)).toBeInTheDocument();
    expect(screen.getAllByTestId("chart-line")).toHaveLength(3);
  });

  it("shows single-charge status when trip distance is short", async () => {
    const user = userEvent.setup();
    render(<EvPredictor />);

    const distanceInput = screen.getByLabelText(/Trip Distance/i);
    await user.clear(distanceInput);
    await user.type(distanceInput, "100");

    expect(screen.getByRole("status")).toHaveTextContent(
      /Reachable on a single charge/i
    );
    expect(
      screen.getByText(/No charging stops needed for this trip configuration/i)
    ).toBeInTheDocument();
  });

  it("switches interpolation mode between Cubic Spline and Linear", async () => {
    const user = userEvent.setup();
    render(<EvPredictor />);

    const linearBtn = screen.getByRole("button", { name: /^Linear$/i });
    await user.click(linearBtn);
    expect(screen.getByText(/Linear fit/i)).toBeInTheDocument();

    const splineBtn = screen.getByRole("button", { name: /Cubic Spline/i });
    await user.click(splineBtn);
    expect(screen.getByText(/Cubic spline fit/i)).toBeInTheDocument();
  });

  it("shows range gap alert when charger gap exceeds usable leg range", async () => {
    const user = userEvent.setup();
    render(<EvPredictor />);

    const gapInput = screen.getByLabelText(/Charger Gap/i);
    await user.clear(gapInput);
    await user.type(gapInput, "350");

    expect(screen.getByRole("alert")).toHaveTextContent(/Range Gap Warning/i);
  });

  it("updates vehicle model via selector", async () => {
    const user = userEvent.setup();
    render(<EvPredictor />);

    const select = screen.getByLabelText(/EV Model/i);
    await user.selectOptions(select, "ioniq-5");
    expect(select).toHaveValue("ioniq-5");
    expect(screen.getByText(/vs 631 km claim/i)).toBeInTheDocument();
  });
});
