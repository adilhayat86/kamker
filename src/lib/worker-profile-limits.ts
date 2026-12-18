export const WORKER_AGE_MIN = 16;
export const WORKER_AGE_MAX = 80;
export const WORKER_HOURLY_RATE_MIN = 20;
export const WORKER_HOURLY_RATE_MAX = 10000;

export const WORKER_AGE_HELPER_TEXT = `Age must be between ${WORKER_AGE_MIN} and ${WORKER_AGE_MAX}.`;
export const WORKER_HOURLY_RATE_HELPER_TEXT =
  "Enter what you charge in rupees and choose per hour, per day or per month. Example: 500 per hour, 3000 per day or 40000 per month.";

export const WORKER_RATE_ERROR_TEXT =
  "Enter what you charge in rupees, like 500 per hour, 3000 per day or 40000 per month.";

// Rates are stored as an hourly amount. Daily pay assumes an 8-hour day and
// monthly pay assumes 26 working days of 8 hours.
export const WORKER_RATE_UNITS = [
  { value: "hour", label: "Per hour", hours: 1 },
  { value: "day", label: "Per day", hours: 8 },
  { value: "month", label: "Per month", hours: 26 * 8 },
] as const;

export type WorkerRateUnit = (typeof WORKER_RATE_UNITS)[number]["value"];

export const WORKER_RATE_UNIT_OPTIONS = WORKER_RATE_UNITS.map(
  ({ value, label }) => ({ value, label }),
);

function parseIntegerString(value: string) {
  const normalized = value.replace(/[,\s]/g, "").trim();

  if (!/^\d+$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseWorkerAge(value: string) {
  const parsed = parseIntegerString(value);

  if (parsed === null || parsed < WORKER_AGE_MIN || parsed > WORKER_AGE_MAX) {
    return null;
  }

  return parsed;
}

// Accepts what people actually type: "Rs 1,500", "1500/-", "PKR 500" or
// Urdu/Arabic digits. Returns null when no whole amount can be read.
function parseRupeeAmount(value: string) {
  const asciiDigits = value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (digit) =>
    String((digit.charCodeAt(0) & 0xf) % 10),
  );
  const normalized = asciiDigits
    .toLowerCase()
    .replace(/pkr|rs\.?|rupees?|\/-|[,\s]/g, "")
    .trim();

  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = Math.round(Number(normalized));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function isWorkerRateUnit(value: string): value is WorkerRateUnit {
  return WORKER_RATE_UNITS.some((unit) => unit.value === value);
}

/**
 * Converts a rate entered per hour, day or month into the hourly amount Kamker
 * stores. Returns null when the amount is unreadable or outside the allowed
 * hourly range after conversion.
 */
export function parseWorkerRate(value: string, unitValue: string) {
  const amount = parseRupeeAmount(value);
  const unit =
    WORKER_RATE_UNITS.find((option) => option.value === unitValue) ??
    WORKER_RATE_UNITS[0];

  if (amount === null) {
    return null;
  }

  const hourly = Math.round(amount / unit.hours);

  if (hourly < WORKER_HOURLY_RATE_MIN || hourly > WORKER_HOURLY_RATE_MAX) {
    return null;
  }

  return hourly;
}

export function parseWorkerHourlyRate(value: string) {
  const parsed = parseIntegerString(value);

  if (
    parsed === null ||
    parsed < WORKER_HOURLY_RATE_MIN ||
    parsed > WORKER_HOURLY_RATE_MAX
  ) {
    return null;
  }

  return parsed;
}
