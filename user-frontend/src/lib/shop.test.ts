import { describe, expect, it } from "vitest";
import {
  isSet,
  mapsHref,
  normaliseNumber,
  telHref,
  waHref,
  waNumber,
} from "./shop";

describe("isSet", () => {
  it("marks the shipped placeholders as unset", () => {
    expect(isSet("Your shop address")).toBe(false);
    expect(isSet("your locality")).toBe(false);
    expect(isSet("your timings")).toBe(false);
    expect(isSet("your number")).toBe(false);
    expect(isSet("  ")).toBe(false);
  });

  it("marks real pasted values as set", () => {
    expect(isSet("Sector 143B, Noida 201304")).toBe(true);
    expect(isSet("Open daily, 8 AM – 11 PM")).toBe(true);
  });
});

describe("normaliseNumber", () => {
  it("keeps a bare 10-digit number", () => {
    expect(normaliseNumber("8595729548")).toBe("8595729548");
  });

  it("strips spaces, dashes and a leading +91", () => {
    expect(normaliseNumber("+91 85957 29548")).toBe("8595729548");
    expect(normaliseNumber("+91 98765 43210")).toBe("9876543210");
    expect(normaliseNumber("98765-43210")).toBe("9876543210");
  });

  it("leaves placeholder text with no digits", () => {
    expect(normaliseNumber("your number")).toBe("");
  });
});

describe("telHref", () => {
  it("builds a tel link with the country code", () => {
    expect(telHref("8595729548")).toBe("tel:+918595729548");
    expect(telHref()).toBe("tel:+918595729548");
  });
});

describe("waHref", () => {
  it("builds a wa.me link with an encoded message", () => {
    expect(waHref("Hello, do you have this in stock?", "8595729548")).toBe(
      "https://wa.me/918595729548?text=" +
        encodeURIComponent("Hello, do you have this in stock?"),
    );
  });

  it("normalises the configured shop number before building the link", () => {
    expect(waNumber).toBe("8595729548");
    const href = waHref("Hello");
    expect(href.startsWith("https://wa.me/918595729548?text=")).toBe(true);
  });

  it("normalises a passed number before building the link", () => {
    const href = waHref("Hello", "+91 98765 43210");
    expect(href.startsWith("https://wa.me/919876543210?text=")).toBe(true);
  });
});

describe("mapsHref", () => {
  it("returns the verified Life Pharmacy Google Maps Place URL", () => {
    expect(mapsHref()).toBe(
      "https://www.google.com/maps/place/?q=place_id:ChIJyTPMyUrpDDkRsqm2HGAgu9s",
    );
  });
});
