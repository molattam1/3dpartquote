import { describe, it, expect } from "vitest";
import {
  TEMPLATE_REGISTRY,
  TEMPLATE_KEYS,
  isTemplateKey,
  buildSampleData,
} from "@/lib/email/registry";

describe("email template registry", () => {
  it("exposes every key declared in TemplateKey", () => {
    expect(TEMPLATE_KEYS.length).toBeGreaterThan(0);
    for (const key of TEMPLATE_KEYS) {
      const def = TEMPLATE_REGISTRY[key];
      expect(def.key).toBe(key);
      expect(def.defaultSubject).toBeTruthy();
      expect(def.defaultHtml).toContain("<!DOCTYPE html>");
    }
  });

  it("isTemplateKey narrows known and unknown strings", () => {
    expect(isTemplateKey("orderConfirmation")).toBe(true);
    expect(isTemplateKey("nope")).toBe(false);
  });

  it("buildSampleData produces an entry for every declared variable", () => {
    for (const key of TEMPLATE_KEYS) {
      const def = TEMPLATE_REGISTRY[key];
      const sample = buildSampleData(key);
      for (const v of def.variables) {
        expect(sample).toHaveProperty(v.name);
      }
    }
  });
});
