function toIdString(val) {
  if (val === null || val === undefined) return null;
  return String(val);
}

function toMoneyNumber(val) {
  if (val === null || val === undefined) return null;
  return Number(val);
}

module.exports = { toIdString, toMoneyNumber };
