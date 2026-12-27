/**
 * Rounds a finite number to two decimal places.
 * Returns null when a calculation produces an invalid result.
 */
function roundMetric(value) {
  return Number.isFinite(value) ? Number(value.toFixed(2)) : null;
}

/**
 * Converts a non-negative duration from seconds to milliseconds.
 */
export function toMilliseconds(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return null;
  }

  return roundMetric(seconds * 1000);
}

/**
 * Calculates generation throughput using output tokens
 * and completion time in seconds.
 */
export function calculateTokensPerSecond(tokens, seconds) {
  if (!Number.isSafeInteger(tokens) || tokens < 0) {
    return null;
  }

  // A zero duration cannot produce a meaningful throughput.
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return null;
  }

  return roundMetric(tokens / seconds);
}

/**
 * Calculates provider-side duration including queue time.
 * Both input durations are expected in seconds.
 */
export function calculateProviderTime(queueTime, totalTime) {
  if (!Number.isFinite(queueTime) || queueTime < 0) {
    return null;
  }

  if (!Number.isFinite(totalTime) || totalTime < 0) {
    return null;
  }

  return toMilliseconds(queueTime + totalTime);
}

/**
 * Converts a Unix timestamp in seconds into an ISO 8601 string.
 */
export function toISOString(timestamp) {
  if (!Number.isFinite(timestamp)) {
    return null;
  }

  // JavaScript Date expects milliseconds.
  const date = new Date(timestamp * 1000);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}
