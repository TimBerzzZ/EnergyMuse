import test from "node:test";
import assert from "node:assert/strict";
import { mansionOf, mingGua, flyingStars, yearAvoids, luckyDays, zodiacOf } from "../src/lib/data.js";
import { birthGua } from "../src/lib/birth.js";

test("preserves the original daily mansion anchor and sample birthday", () => {
  assert.equal(mansionOf(2000, 1, 13).n, "角木蛟");
  assert.equal(mansionOf(2000, 1, 12).n, "轸水蚓");
  assert.equal(mansionOf(2002, 9, 17).n, "翼火蛇");
  assert.deepEqual(mingGua(2002, true).goodDirs, ["西北", "西南", "东北", "西"]);
});

test("preserves the current 2026 compass arrangement and annual avoids", () => {
  assert.deepEqual(flyingStars(2026), { 中: 1, 乾: 2, 兑: 3, 艮: 4, 离: 5, 坎: 6, 坤: 7, 震: 8, 巽: 9 });
  const avoids = yearAvoids(2026);
  assert.equal(avoids.taiSui, "午");
  assert.equal(avoids.suiPo, "子");
  assert.equal(avoids.sanShaDir, "北");
  assert.equal(avoids.wuHuangDir, "南");
});

test("restores the legacy December 2026 calendar including its exact ranked dates", () => {
  const days = luckyDays(2026, 12, null);
  const favorable = days.filter(day => ["best", "good"].includes(day.rank));
  assert.deepEqual(favorable.map(day => day.d), [2, 5, 8, 9, 11, 12, 14, 17, 20, 21, 23, 24, 26, 29]);
  assert.equal(days.filter(day => day.rank === "best").length, 5);
  assert.equal(days.filter(day => day.rank === "plain").length, 12);
  assert.equal(days.filter(day => day.rank === "avoid").length, 5);
});

test("a birth year adds personal clash exclusions while leaving the calendar complete", () => {
  const days = luckyDays(2026, 12, zodiacOf(2000));
  assert.equal(days.length, 31);
  assert.ok(days.some(day => day.avoids.includes("冲你生肖")));
  assert.ok(days.filter(day => day.avoids.includes("冲你生肖")).every(day => day.rank === "avoid"));
});

test("the printed card retains the February 4 boundary without changing the star page rule", () => {
  assert.deepEqual(birthGua("2003-02-03", false).directions, ["西南", "西", "西北", "东北"]);
  assert.deepEqual(birthGua("2003-02-04", false).directions, ["北", "南", "东", "东南"]);
  assert.deepEqual(mingGua(2003, true).goodDirs, ["北", "南", "东", "东南"]);
});
