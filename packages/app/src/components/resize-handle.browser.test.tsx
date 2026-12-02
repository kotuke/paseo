import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { View } from "react-native";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { ResizeHandle } from "@/components/resize-handle";

vi.stubGlobal("React", React);

const rootStyle = { width: 400, height: 200, flexDirection: "row" as const };
const paneStyle = { flex: 1 };

const container = document.createElement("div");
container.style.width = "400px";
container.style.height = "200px";
document.body.appendChild(container);
const root = createRoot(container);

afterEach(() => {
  act(() => root.render(null));
});

async function renderHandle({
  sizes,
  index,
  equalizeOnDoubleClick,
  onPreviewResizeSplit,
  onResizeSplit,
}: {
  sizes: number[];
  index: number;
  equalizeOnDoubleClick?: boolean;
  onPreviewResizeSplit: (groupId: string, sizes: number[]) => void;
  onResizeSplit: (groupId: string, sizes: number[]) => void;
}) {
  await act(async () => {
    root.render(
      <View style={rootStyle}>
        <View style={paneStyle} />
        <ResizeHandle
          testID="split-handle"
          direction="horizontal"
          groupId="group-1"
          index={index}
          sizes={sizes}
          containerSize={400}
          equalizeOnDoubleClick={equalizeOnDoubleClick}
          onPreviewResizeSplit={onPreviewResizeSplit}
          onResizeSplit={onResizeSplit}
        />
        <View style={paneStyle} />
      </View>,
    );
  });
}

function getSeparator(): HTMLElement {
  const separator = container.querySelector<HTMLElement>('[role="separator"]');
  expect(separator).not.toBeNull();
  return separator!;
}

describe("ResizeHandle", () => {
  it("equalizes only the adjacent pair on double-click when enabled", async () => {
    const onPreviewResizeSplit = vi.fn();
    const onResizeSplit = vi.fn();

    await renderHandle({
      sizes: [0.2, 0.5, 0.3],
      index: 1,
      equalizeOnDoubleClick: true,
      onPreviewResizeSplit,
      onResizeSplit,
    });

    await userEvent.dblClick(getSeparator());

    expect(onPreviewResizeSplit).toHaveBeenCalledWith("group-1", [0.2, 0.4, 0.4]);
    expect(onResizeSplit).toHaveBeenCalledWith("group-1", [0.2, 0.4, 0.4]);
  });

  it("does not resize on double-click when equalizeOnDoubleClick is disabled", async () => {
    const onPreviewResizeSplit = vi.fn();
    const onResizeSplit = vi.fn();

    await renderHandle({
      sizes: [0.7, 0.3],
      index: 0,
      equalizeOnDoubleClick: false,
      onPreviewResizeSplit,
      onResizeSplit,
    });

    await userEvent.dblClick(getSeparator());

    expect(onPreviewResizeSplit).not.toHaveBeenCalled();
    expect(onResizeSplit).not.toHaveBeenCalled();
  });
});
