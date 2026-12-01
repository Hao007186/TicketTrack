import { describe, expect, it } from "vitest";

import type { Airport } from "../api/queries";
import { airportName } from "./airports";

const tpe: Airport = {
  iata: "TPE",
  name_zh: "台北桃園",
  city_zh: "台北",
  country: "TW",
  is_origin: true,
};

describe("airportName", () => {
  it("回傳中文機場名", () => {
    expect(airportName("TPE", [tpe])).toBe("台北桃園");
  });

  it("查不到回傳 null", () => {
    expect(airportName("XXX", [tpe])).toBeNull();
    expect(airportName("TPE", undefined)).toBeNull();
  });
});
