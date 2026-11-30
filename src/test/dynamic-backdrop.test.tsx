import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DynamicBackdrop } from "@/components/site/dynamic-backdrop";
import { ForceCurveAccent, StrideVectorDivider } from "@/components/site/biomechanical-curves";

describe("DynamicBackdrop & Biomechanical Interactive Graphics", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders DynamicBackdrop with GPU mesh orbs and biomechanical SVG vectors", () => {
    // Mock matchMedia for default (no reduced motion)
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(createElement(DynamicBackdrop));
    const root = container.firstElementChild;
    expect(root).not.toBeNull();
    expect(root?.getAttribute("aria-hidden")).toBe("true");

    // Has SVG vector gradients
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
  });

  it("renders elegant static fallback when prefers-reduced-motion is true", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(createElement(DynamicBackdrop));
    const staticBackdrop = screen.getByTestId("static-backdrop");
    expect(staticBackdrop).toBeDefined();
    expect(staticBackdrop.getAttribute("data-reduced-motion")).toBe("true");
  });

  it("handles pointer click to generate interactive impulse without error", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(createElement(DynamicBackdrop));

    // Simulate pointerdown
    fireEvent.pointerDown(window, { clientX: 200, clientY: 300 });

    const pingRipples = container.querySelectorAll(".animate-ping");
    expect(pingRipples.length).toBeGreaterThanOrEqual(1);
  });

  it("renders ForceCurveAccent and allows toggling between RFD, Force-Velocity, and SSC Recoil", () => {
    render(createElement(ForceCurveAccent, { interactive: true }));

    // Buttons exist for each curve
    const rfdBtn = screen.getByRole("button", { name: /RFD Curve/i });
    const fvBtn = screen.getByRole("button", { name: /F-V Profile/i });
    const sscBtn = screen.getByRole("button", { name: /SSC Recoil/i });

    expect(rfdBtn).toBeDefined();
    expect(fvBtn).toBeDefined();
    expect(sscBtn).toBeDefined();

    // Default tag is RFD impulse
    expect(screen.getByText(/0–150ms Impulse/i)).toBeDefined();

    // Switch to Force-Velocity
    fireEvent.click(fvBtn);
    expect(screen.getByText(/Max Mechanical Power/i)).toBeDefined();

    // Switch to SSC Recoil
    fireEvent.click(sscBtn);
    expect(screen.getByText(/Elastic Energy Recoil/i)).toBeDefined();
  });

  it("renders StrideVectorDivider with multi-stop gradient without error", () => {
    const { container } = render(createElement(StrideVectorDivider));
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    const stops = container.querySelectorAll("stop");
    expect(stops.length).toBeGreaterThanOrEqual(4);
  });
});
