import { describe, expect, it } from "vitest";

import { isNavItemActive, navItems } from "@/components/app-sidebar";

const activeTitles = (pathname: string) =>
  navItems.filter((item) => isNavItemActive(pathname, item)).map((item) => item.title);

describe("sidebar route matching", () => {
  it.each([
    ["/", "Overview"],
    ["/command", "Overview"],
    ["/live-tracking", "Live Tracking"],
    ["/tracking", "Live Tracking"],
    ["/vehicles", "Vehicles"],
    ["/vehicles/v1", "Vehicles"],
    ["/drivers/d1", "Drivers"],
    ["/trips/t1/playback", "Trips"],
    ["/alerts/a1", "Alerts"],
    ["/settings/", "Settings"],
  ])("marks %s as %s", (pathname, expectedTitle) => {
    expect(activeTitles(pathname)).toEqual([expectedTitle]);
  });

  it("uses path-segment boundaries instead of partial prefix matches", () => {
    expect(activeTitles("/vehicle")).toEqual([]);
    expect(activeTitles("/alerts-archive")).toEqual([]);
  });

  it("ignores query strings and hashes", () => {
    expect(activeTitles("/vehicles/v1?tab=trips#history")).toEqual(["Vehicles"]);
  });
});
