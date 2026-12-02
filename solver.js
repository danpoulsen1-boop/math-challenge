"use strict";

// Exhaustiv solver. Kombinerer to værdier ad gangen og gemmer bedste resultat.
function solveNumbers(startNumbers, target) {
  let best = { value: startNumbers[0], expression: String(startNumbers[0]), diff: Math.abs(startNumbers[0] - target) };
  const seen = new Set();

  function update(item) {
    const diff = Math.abs(item.value - target);
    if (diff < best.diff || (diff === best.diff && item.expression.length < best.expression.length)) {
      best = { value: item.value, expression: item.expression, diff };
    }
  }

  function search(items) {
    items.forEach(update);
    if (best.diff === 0) return true;
    const state = items.map(i => i.value).sort((a,b) => a-b).join(',');
    if (seen.has(state)) return false;
    seen.add(state);

    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        const rest = items.filter((_, idx) => idx !== i && idx !== j);
        const candidates = [];
        candidates.push({ value: a.value + b.value, expression: `(${a.expression} + ${b.expression})` });
        candidates.push({ value: a.value * b.value, expression: `(${a.expression} × ${b.expression})` });
        if (a.value > b.value) candidates.push({ value: a.value - b.value, expression: `(${a.expression} − ${b.expression})` });
        if (b.value > a.value) candidates.push({ value: b.value - a.value, expression: `(${b.expression} − ${a.expression})` });
        if (b.value !== 0 && a.value % b.value === 0) candidates.push({ value: a.value / b.value, expression: `(${a.expression} ÷ ${b.expression})` });
        if (a.value !== 0 && b.value % a.value === 0) candidates.push({ value: b.value / a.value, expression: `(${b.expression} ÷ ${a.expression})` });

        const unique = new Set();
        for (const next of candidates) {
          if (next.value <= 0 || !Number.isInteger(next.value) || unique.has(next.value)) continue;
          unique.add(next.value);
          if (search([...rest, next])) return true;
        }
      }
    }
    return false;
  }

  search(startNumbers.map(n => ({ value: n, expression: String(n) })));
  return best;
}
