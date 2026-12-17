import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { findNextBooking } from "../lib/nextBooking";

function booking(overrides: Partial<Booking>): Booking {
  return { id: "b1", roomId: "wisla", roomName: "Wisła", office: "Warszawa", startsAt: "2026-12-18T09:00:00Z", endsAt: "2026-12-18T10:00:00Z", title: "Spotkanie", attendees: 2, status: "confirmed", ...overrides };
}

describe("findNextBooking", () => {
  const now = new Date("2026-12-18T08:00:00Z");

  it("wybiera potwierdzoną rezerwację o najwcześniejszym starcie", () => {
    const bookings = [
      booking({ id: "later", startsAt: "2026-12-19T10:00:00Z", endsAt: "2026-12-19T11:00:00Z" }),
      booking({ id: "earlier", startsAt: "2026-12-18T09:00:00Z", endsAt: "2026-12-18T10:00:00Z" }),
    ];
    expect(findNextBooking(bookings, "wisla", now)?.id).toBe("earlier");
  });

  it("pomija anulowane rezerwacje", () => {
    const bookings = [
      booking({ id: "cancelled", status: "cancelled", startsAt: "2026-12-18T09:00:00Z", endsAt: "2026-12-18T10:00:00Z" }),
      booking({ id: "confirmed", startsAt: "2026-12-19T10:00:00Z", endsAt: "2026-12-19T11:00:00Z" }),
    ];
    expect(findNextBooking(bookings, "wisla", now)?.id).toBe("confirmed");
  });

  it("spotkanie trwające w danym momencie nadal jest najbliższe", () => {
    const bookings = [booking({ id: "ongoing", startsAt: "2026-12-18T07:00:00Z", endsAt: "2026-12-18T09:00:00Z" })];
    expect(findNextBooking(bookings, "wisla", now)?.id).toBe("ongoing");
  });

  it("zwraca undefined, gdy sala nie ma nadchodzącej rezerwacji", () => {
    const bookings = [booking({ id: "past", startsAt: "2026-12-17T09:00:00Z", endsAt: "2026-12-17T10:00:00Z" })];
    expect(findNextBooking(bookings, "wisla", now)).toBeUndefined();
  });

  it("ignoruje rezerwacje innych sal", () => {
    const bookings = [booking({ id: "other-room", roomId: "odra", startsAt: "2026-12-18T09:00:00Z", endsAt: "2026-12-18T10:00:00Z" })];
    expect(findNextBooking(bookings, "wisla", now)).toBeUndefined();
  });
});
