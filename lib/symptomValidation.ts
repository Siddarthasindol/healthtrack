
export function validateSymptom(
  symptom: unknown,
  severity: unknown
): string | null {
  if (
    typeof symptom !== "string" ||
    symptom.trim().length === 0 ||
    symptom.trim().length > 200
  ) {
    return "Symptom must contain 1–200 characters.";
  }

  if (
    !Number.isInteger(severity) ||
    (severity as number) < 1 ||
    (severity as number) > 10
  ) {
    return "Severity must be an integer from 1 to 10.";
  }

  return null;
}
