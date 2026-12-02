import { describe, expect, it } from "vitest";
import {
  computeResizeHandleSizes,
  equalizeResizeHandleSizes,
} from "@/components/resize-handle-sizes";

describe("computeResizeHandleSizes", () => {
  it("clamps right-edge drags to the adjacent pane minimum", () => {
    const sizes = computeResizeHandleSizes({
      sizes: [0.25, 0.5, 0.25],
      index: 1,
      deltaRatio: 0.5,
    });

    expect(sizes[0]).toBe(0.25);
    expect(sizes[1]).toBe(0.65);
    expect(sizes[2]).toBeCloseTo(0.1, 10);
  });

  it("clamps left-edge drags to the adjacent pane minimum", () => {
    const sizes = computeResizeHandleSizes({
      sizes: [0.25, 0.5, 0.25],
      index: 1,
      deltaRatio: -0.5,
    });

    expect(sizes[0]).toBe(0.25);
    expect(sizes[1]).toBe(0.1);
    expect(sizes[2]).toBeCloseTo(0.65, 10);
  });

  it("moves adjacent pane sizes without clamping", () => {
    const sizes = computeResizeHandleSizes({
      sizes: [0.25, 0.5, 0.25],
      index: 1,
      deltaRatio: 0.05,
    });

    expect(sizes[0]).toBe(0.25);
    expect(sizes[1]).toBe(0.55);
    expect(sizes[2]).toBeCloseTo(0.2, 10);
  });

  it("splits tiny adjacent pairs evenly when the configured minimum cannot fit", () => {
    expect(
      computeResizeHandleSizes({
        sizes: [0.45, 0.05, 0.05, 0.45],
        index: 1,
        deltaRatio: 0.05,
      }),
    ).toEqual([0.45, 0.05, 0.05, 0.45]);
  });

  it("leaves sizes unchanged when the adjacent pair is invalid", () => {
    expect(
      computeResizeHandleSizes({
        sizes: [0.25, 0.5, 0.25],
        index: 3,
        deltaRatio: 0.25,
      }),
    ).toEqual([0.25, 0.5, 0.25]);
    expect(
      computeResizeHandleSizes({
        sizes: [0.25, 0, 0, 0.75],
        index: 1,
        deltaRatio: 0.25,
      }),
    ).toEqual([0.25, 0, 0, 0.75]);
  });
});

describe("equalizeResizeHandleSizes", () => {
  it("splits a two-pane group evenly", () => {
    const sizes = equalizeResizeHandleSizes({
      sizes: [0.7, 0.3],
      index: 0,
    });

    expect(sizes).not.toBeNull();
    expect(sizes?.[0]).toBeCloseTo(0.5, 10);
    expect(sizes?.[1]).toBeCloseTo(0.5, 10);
  });

  it("equalizes only the adjacent pair and leaves other panes unchanged", () => {
    const firstPair = equalizeResizeHandleSizes({
      sizes: [0.15, 0.65, 0.2],
      index: 0,
    });
    expect(firstPair).not.toBeNull();
    expect(firstPair?.[0]).toBeCloseTo(0.4, 10);
    expect(firstPair?.[1]).toBeCloseTo(0.4, 10);
    expect(firstPair?.[2]).toBeCloseTo(0.2, 10);

    const secondPair = equalizeResizeHandleSizes({
      sizes: [0.15, 0.65, 0.2],
      index: 1,
    });
    expect(secondPair).not.toBeNull();
    expect(secondPair?.[0]).toBeCloseTo(0.15, 10);
    expect(secondPair?.[1]).toBeCloseTo(0.425, 10);
    expect(secondPair?.[2]).toBeCloseTo(0.425, 10);
  });

  it("splits tiny adjacent pairs evenly", () => {
    const sizes = equalizeResizeHandleSizes({
      sizes: [0.45, 0.03, 0.07, 0.45],
      index: 1,
    });

    expect(sizes).not.toBeNull();
    expect(sizes?.[0]).toBeCloseTo(0.45, 10);
    expect(sizes?.[1]).toBeCloseTo(0.05, 10);
    expect(sizes?.[2]).toBeCloseTo(0.05, 10);
    expect(sizes?.[3]).toBeCloseTo(0.45, 10);
  });

  it("returns null when the adjacent pair is invalid", () => {
    expect(
      equalizeResizeHandleSizes({
        sizes: [0.25, 0.5, 0.25],
        index: 2,
      }),
    ).toBeNull();
    expect(
      equalizeResizeHandleSizes({
        sizes: [0.25, 0, 0, 0.75],
        index: 1,
      }),
    ).toBeNull();
  });
});
