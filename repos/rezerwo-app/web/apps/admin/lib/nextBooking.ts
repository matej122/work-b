import type { Booking } from "@rezerwo/api-client";

export function findNextBooking(bookings: Booking[], roomId: string, now: Date): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && new Date(booking.endsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
}
