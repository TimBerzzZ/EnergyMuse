export const normalize360 = angle => ((angle % 360) + 360) % 360;

export function readAbsoluteHeading(event) {
  const compass = event.webkitCompassHeading;
  if (Number.isFinite(compass) && compass >= 0 && compass <= 360) return compass;
  // Relative yaw has an arbitrary zero and cannot calibrate north.
  return event.absolute === true && Number.isFinite(event.alpha) ? -event.alpha : null;
}

export function resolveDeviceHeading(measuredHeading, screenAngle, declinationText, referenceBearing = 0) {
  const correction = Number(declinationText);
  const corrected = declinationText.trim() !== "" && Number.isFinite(correction) && Math.abs(correction) <= 180;
  const heading = normalize360(measuredHeading + screenAngle + (corrected ? correction : 0));
  // The plan segment and the phone describe the same directed line in different frames.
  const northOffset = normalize360(Math.round(referenceBearing - heading) + 180) - 180;
  return { degrees: Math.round(heading) % 360, northOffset, corrected };
}
