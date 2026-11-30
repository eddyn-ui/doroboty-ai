import { describe, expect, it } from "vitest";
import { normalizeHashRouteProperties } from "./analytics";

describe("normalizeHashRouteProperties", () => {
  it("uses the hash route as $pathname", () => {
    const result = normalizeHashRouteProperties({
      $current_url: "https://example.test/#/oferty/ai-product-manager?tab=1",
      $pathname: "/",
    });
    expect(result.$pathname).toBe("/oferty/ai-product-manager");
  });

  it("keeps $pathname when the URL has no hash route", () => {
    const result = normalizeHashRouteProperties({
      $current_url: "https://example.test/",
      $pathname: "/",
    });
    expect(result.$pathname).toBe("/");
  });

  it("removes the Netlify embed token from captured URLs", () => {
    const result = normalizeHashRouteProperties({
      $current_url: "https://example.test/?_nf_embed=secret&a=1#/oferty",
      $referrer: "https://example.test/?_nf_embed=secret",
    });
    expect(result.$current_url).toBe("https://example.test/?a=1#/oferty");
    expect(result.$referrer).toBe("https://example.test/");
    expect(result.$pathname).toBe("/oferty");
  });
});
