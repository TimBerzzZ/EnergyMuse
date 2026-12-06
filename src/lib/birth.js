// The printed chart retains the reference's February 4 year boundary.
export function birthGua(date, male) {
  const year = Number(date.slice(0, 4)) - Number(date.slice(5) < "02-04");
  let gua = (((male ? 2 - year : year - 5) % 9) + 9) % 9 || 9;
  if (gua === 5) gua = male ? 2 : 8;
  const east = [1, 3, 4, 9].includes(gua);
  return {
    name: " 坎坤震巽 乾兑艮离"[gua],
    number: gua,
    polarity: [1, 3, 6, 8].includes(gua) ? "阳宫" : "阴宫",
    group: east ? "东四命" : "西四命",
    directions: east ? ["北", "南", "东", "东南"] : ["西南", "西", "西北", "东北"],
  };
}
