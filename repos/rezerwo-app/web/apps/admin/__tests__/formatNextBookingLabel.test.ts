import { describe, expect, it } from "vitest";
import { formatNextBookingLabel } from "@rezerwo/date-utils";

describe("formatNextBookingLabel", () => {
  const startsAt = "2026-12-18T09:00:00Z";
  const endsAt = "2026-12-18T10:00:00Z";

  it("liczy dzień i godziny w strefie czasowej Warszawy", () => {
    expect(formatNextBookingLabel(startsAt, endsAt, "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });

  it("liczy dzień i godziny w strefie czasowej Lizbony", () => {
    expect(formatNextBookingLabel(startsAt, endsAt, "Europe/Lisbon")).toBe("18 gru, 09:00–10:00");
  });
});
