# REZ-206 — opis PR

## Tytuł

REZ-206: Najbliższa rezerwacja w tabeli sal biura

## Opis

Panel office managera (`web/apps/admin`) pokazuje teraz w tabeli "Sale
biura" nową, ostatnią kolumnę "Najbliższa rezerwacja". Dla każdej sali
wyszukiwana jest potwierdzona rezerwacja z najwcześniejszym początkiem,
która się jeszcze nie skończyła (trwające spotkanie nadal liczy się jako
najbliższe), anulowane rezerwacje są pomijane. Dzień i godziny są
formatowane w strefie czasowej biura, do którego należy sala (np.
"18 gru, 10:00–11:00"), a gdy sala nie ma nadchodzącej rezerwacji —
kolumna pokazuje "brak". Wartość jest liczona raz, w momencie otwarcia
panelu — tabela się sama nie odświeża.

Zmiana jest wyłącznie frontendowa: `/rooms` i `/bookings` już zwracają
dane potrzebne do wyliczenia najbliższej rezerwacji po stronie klienta,
więc API nie wymagało zmian.

## Zmiany

- `web/packages/date-utils`: nowa funkcja `formatNextBookingLabel`
  (dzień + zakres godzin w zadanej strefie czasowej).
- `web/apps/admin/lib/nextBooking.ts`: nowa, czysta funkcja
  `findNextBooking` wybierająca najbliższą potwierdzoną, nieskończoną
  rezerwację sali.
- `web/apps/admin/components/AdminPage.tsx`: nowa kolumna "Najbliższa
  rezerwacja" w tabeli "Sale biura"; strefa czasowa biura wyliczana ze
  statycznej listy biur (`sampleOffices`); czas otwarcia panelu (`openedAt`)
  utrwalony raz przy montowaniu, żeby wartość nie zmieniała się bez
  odświeżenia strony.
- Testy jednostkowe (Vitest): `findNextBooking` (najwcześniejsza
  rezerwacja, pomijanie anulowanych, trwające spotkanie nadal najbliższe,
  brak rezerwacji, filtrowanie po sali), `formatNextBookingLabel` (dwie
  różne strefy czasowe na tym samym znaczniku UTC), rozszerzony test
  komponentu o nagłówek nowej kolumny.
- `../rezerwo-e2e/tests/admin-rooms.spec.ts`: zaktualizowana sztywna
  lista nagłówków kolumn tabeli "Sale biura" o nową kolumnę.

## Poza zakresem (zgodnie z ticketem)

- Zmiany w API.
- Sortowanie/filtrowanie tabeli.
- Tytuł/organizator spotkania w nowej kolumnie.
- Zmiany w tabeli "Rezerwacje biura".

## Jak przetestowano

- `./check.sh web` (typecheck + Vitest we wszystkich workspace'ach `web/`,
  w tym nowe testy) — zielono.
- `npm run build` w `web/` (apps `booking` i `admin`) — zielono.
- E2E (`rezerwo-e2e/tests/admin-rooms.spec.ts`) zaktualizowany, ale nie
  uruchomiony lokalnie w tej sesji (wymaga Chromium + uruchomionego API
  i obu frontendów) — do uruchomienia przez CI lub ręcznie przed mergem.

## Powiązane

- Ticket: `tickets/REZ-206.md`
- Plan: `.plans/REZ-206.md`

## Stryker

Mutation testing uruchomiony na `Rooms/RoomsController.cs` (`dotnet stryker --mutate "Rooms/RoomsController.cs"`):

- **Przed:** 15 zabitych / 6 ocalałych mutantów (wynik mutacji 68.18%)
- **Po:** 16 zabitych / 5 ocalałych mutantów (wynik mutacji 72.73%)

Ocalała mutacja `r.r.is_active == 0` (linia 43, `RoomsController.cs`) zmieniała pole `is_active` w odpowiedzi `GET /rooms` z `true` na `false` dla wszystkich aktywnych sal — obserwowalna zmiana odpowiedzi API dla poprawnego przypadku, a nie mutant równoważny, bo żaden istniejący test nie asertował wartości `is_active`. Dodano test `Active_rooms_are_reported_as_active` w `RoomsWeeklyBookingCountTests.cs`, który sprawdza, że wszystkie zwrócone sale mają `is_active=true`; zabija on dokładnie tę mutację.

Pozostałe 5 ocalałych mutacji dotyczy filtra `equipment` (`r.Equipment.Length > 0 ? r.Equipment : null`, linia 42) oraz mutacji literału stringu w `Availability` (linia 102) — nieobjęte tym zadaniem.
