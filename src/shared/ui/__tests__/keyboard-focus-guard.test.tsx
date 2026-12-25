import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KeyboardFocusGuard } from "../keyboard-focus-guard";

// ملحوظة أحمد 2026-12-24: الكيبورد بيغطي الحقول أثناء الكتابة.
describe("KeyboardFocusGuard", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("scrolls the focused field to the center on mobile", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "innerWidth", {
      value: 390,
      configurable: true,
    });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    const { container } = render(
      <>
        <KeyboardFocusGuard />
        <input aria-label="العنوان بالتفصيل" />
      </>,
    );
    const input = container.querySelector("input")!;
    input.focus();
    fireEvent.focusIn(input);
    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(scrollIntoView).toHaveBeenCalledWith({
      block: "center",
      behavior: "smooth",
    });
  });

  it("does nothing on desktop widths", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "innerWidth", {
      value: 1280,
      configurable: true,
    });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    const { container } = render(
      <>
        <KeyboardFocusGuard />
        <input aria-label="العنوان بالتفصيل" />
      </>,
    );
    const input = container.querySelector("input")!;
    input.focus();
    fireEvent.focusIn(input);
    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
