import type { Airport, Watch } from "../api/queries";

export function airportName(code: string, airports: Airport[] | undefined): string | null {
  return airports?.find((a) => a.iata === code)?.name_zh ?? null;
}

export function airportLabel(code: string, airports: Airport[] | undefined): string {
  const name = airportName(code, airports);
  return name ? `${name} ${code}` : code;
}

export function routeLabel(watch: Watch, airports: Airport[] | undefined): string {
  return `${airportLabel(watch.origin, airports)} → ${airportLabel(watch.destination, airports)}`;
}
