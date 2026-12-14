import { describe, expect, it } from "vitest";
import { amazonSearchTerm, amazonSearchUrl, amazonStore } from "./amazon";

const us = amazonStore("com");
const uk = amazonStore("co.uk");

describe("amazon search links", () => {
  it("defaults to Amazon.com and falls back to it for an unknown store", () => {
    expect(amazonStore(undefined).host).toBe("www.amazon.com");
    expect(amazonStore("nope").host).toBe("www.amazon.com");
  });

  it("uses US words on US stores and keeps the item as written in the UK", () => {
    expect(amazonSearchTerm("Courgettes", us)).toBe("zucchini");
    expect(amazonSearchTerm("Tinned tomatoes", us)).toBe("canned diced tomatoes");
    expect(amazonSearchTerm("Minced beef", us)).toBe("ground beef");
    expect(amazonSearchTerm("Courgettes", uk)).toBe("Courgettes");
    expect(amazonSearchTerm("Garlic", us)).toBe("Garlic");
    expect(amazonSearchTerm("  dishwasher tablets ", us)).toBe("dishwasher tablets");
  });

  it("searches the grocery department of the chosen store, with the words encoded", () => {
    expect(amazonSearchUrl("Coriander", us)).toBe("https://www.amazon.com/s?k=cilantro&i=grocery");
    expect(amazonSearchUrl("Salt & pepper", uk)).toBe("https://www.amazon.co.uk/s?k=Salt%20%26%20pepper&i=grocery");
  });
});
