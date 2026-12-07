import test from "node:test";
import assert from "node:assert/strict";
import { readAbsoluteHeading, resolveDeviceHeading } from "../src/lib/device-heading.js";

test("accepts compass and absolute events, with compass heading taking precedence", () => {
  assert.equal(readAbsoluteHeading({ webkitCompassHeading: 90, absolute: true, alpha: 45 }), 90);
  assert.equal(readAbsoluteHeading({ webkitCompassHeading: -1, absolute: true, alpha: 270 }), -270);
  assert.equal(readAbsoluteHeading({ alpha: 270, absolute: false }), null);
  assert.equal(readAbsoluteHeading({ alpha: null, absolute: true }), null);
});

test("east-facing devices turn the dial left and offsets wrap at south", () => {
  assert.deepEqual(resolveDeviceHeading(90, 0, ""), { degrees: 90, northOffset: -90, corrected: false });
  assert.equal(resolveDeviceHeading(-270, 0, "").northOffset, -90);
  assert.equal(resolveDeviceHeading(180, 0, "").northOffset, -180);
  assert.equal(resolveDeviceHeading(359.9, 0, "").degrees, 0);
});

test("compensates for landscape and applies signed declination only when supplied", () => {
  assert.deepEqual(resolveDeviceHeading(90, 90, "-10"), { degrees: 170, northOffset: -170, corrected: true });
  assert.deepEqual(resolveDeviceHeading(0, 0, "10"), { degrees: 10, northOffset: -10, corrected: true });
  assert.equal(resolveDeviceHeading(0, 0, "0").corrected, true);
  assert.equal(resolveDeviceHeading(0, 0, "181").corrected, false);
});

test("uses the selected plan bearing as the reference for north", () => {
  assert.equal(resolveDeviceHeading(0, 0, "", 90).northOffset, 90);
  assert.equal(resolveDeviceHeading(90, 0, "", 90).northOffset, 0);
  assert.equal(resolveDeviceHeading(80, 0, "10", 45).northOffset, -45);
});
