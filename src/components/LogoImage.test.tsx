import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LogoImage } from "./LogoImage";
import type { LogoItem } from "@/types/logo";
import { getLogoUrl } from "@/lib/logo";

const logo: LogoItem = {
  id: "test", name: "Air France", category: "airline", is_active: true,
  logo_image_url: "https://example.com/logo.png?width=512",
  updated_at: "2026-12-19T00:00:00Z", created_at: "2026-12-19T00:00:00Z",
};
afterEach(() => { cleanup(); vi.useRealTimers(); });
const image = () => screen.getByAltText(logo.name) as HTMLImageElement;

describe("logo loading recovery", () => {
  it("preserves existing URL parameters when adding the image version", () => {
    const url = new URL(getLogoUrl(logo));
    expect(url.searchParams.get("width")).toBe("512");
    expect(url.searchParams.get("v")).toBe(logo.updated_at);
  });
  it("automatically retries a temporary image error once", () => {
    render(<LogoImage logo={logo} />);
    fireEvent.error(image());
    expect(new URL(image().src).searchParams.get("retry")).toBe("1");
    Object.defineProperty(image(), "naturalWidth", { value: 512 });
    fireEvent.load(image());
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("offers manual recovery after both automatic attempts fail", () => {
    render(<LogoImage logo={logo} />);
    fireEvent.error(image());
    fireEvent.error(image());
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByAltText(logo.name)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry logo" }));
    expect(new URL(image().src).searchParams.get("retry")).toBe("2");
  });
  it("stops loading indefinitely when requests never finish", () => {
    vi.useFakeTimers();
    render(<LogoImage logo={logo} />);
    fireEvent.error(image());
    // Advance the remaining attempt's timeout inside React's test boundary.
    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByRole("button", { name: "Retry logo" })).toBeInTheDocument();
  });
});
