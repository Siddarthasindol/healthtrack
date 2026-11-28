
import { describe, it, expect } from "vitest";
import { validateSymptom } from "./symptomValidation";

describe("Symptom Validation Tests", () => {
  it("should accept valid symptom data", () => {
    expect(validateSymptom("Headache", 5)).toBeNull();
  });

  it("should reject an empty symptom", () => {
    expect(validateSymptom("", 5)).toBe(
      "Symptom must contain 1–200 characters."
    );
  });

  it("should reject spaces-only symptom descriptions", () => {
    expect(validateSymptom("   ", 5)).not.toBeNull();
  });

  it("should reject descriptions longer than 200 characters", () => {
    expect(validateSymptom("A".repeat(201), 5)).not.toBeNull();
  });

  it("should reject severity below 1", () => {
    expect(validateSymptom("Headache", 0)).not.toBeNull();
  });

  it("should reject severity above 10", () => {
    expect(validateSymptom("Headache", 11)).not.toBeNull();
  });

  it("should accept severity 1", () => {
    expect(validateSymptom("Headache", 1)).toBeNull();
  });

  it("should accept severity 10", () => {
    expect(validateSymptom("Headache", 10)).toBeNull();
  });

  it("should reject decimal severity", () => {
    expect(validateSymptom("Headache", 5.5)).not.toBeNull();
  });

  it("should reject non-numeric severity", () => {
    expect(validateSymptom("Headache", "5")).not.toBeNull();
  });
});
