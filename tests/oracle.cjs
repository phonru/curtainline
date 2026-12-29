'use strict';

// Exhaust the whole state space. No game code or level database is needed.
const graphs = new Map();

function graphFor(size) {
  if (graphs.has(size)) return graphs.get(size);

  const orders = [];
  function enumerate(prefix, rest) {
    if (!rest) orders.push(prefix);
    for (const letter of rest) enumerate(prefix + letter, rest.replace(letter, ''));
  }
  enumerate('', 'ABCDEF'.slice(0, size));

  const index = new Map(orders.map((order, i) => [order, i]));
  const edges = orders.map(order => {
    const neighbors = new Set();
    for (const letter of order) {
      const rest = order.replace(letter, '');
      for (let pos = 0; pos <= rest.length; pos++) {
        const next = rest.slice(0, pos) + letter + rest.slice(pos);
        if (next !== order) neighbors.add(index.get(next));
      }
    }
    return [...neighbors];
  });
  const graph = { orders, index, edges };
  graphs.set(size, graph);
  return graph;
}

function holds(order, [kind, a, b, c]) {
  const x = order.indexOf(a) + 1;
  if (kind === 'at') return x === b;
  const y = order.indexOf(b) + 1;
  const z = order.indexOf(c) + 1;
  const gap = Math.abs(x - y);
  switch (kind) {
    case 'before': return x < y;
    case 'next': return y === x + 1;
    case 'adj': return gap === 1;
    case 'apart': return gap > 1;
    case 'skip': return gap === 2;
    case 'inside': return Math.min(y, z) < x && x < Math.max(y, z);
    case 'near': return gap < Math.abs(x - z);
    case 'either': return (gap === 1) !== (Math.abs(x - z) === 1);
    case 'mirror': return x + y === order.length + 1;
    default: throw new Error('Unknown rule: ' + kind);
  }
}

function inspect({ start, rules }) {
  if (!/^(ABCD|ABCDE|ABCDEF)$/.test([...start].sort().join(''))) {
    throw new Error('Expected a permutation of A through D, E or F');
  }
  const { orders, index, edges } = graphFor(start.length);
  const root = index.get(start);
  const answers = [];
  const without = rules.map(() => 0);
  const failed = orders.map(order => {
    const misses = [];
    rules.forEach((rule, i) => {
      if (!holds(order, rule)) misses.push(i);
    });
    if (misses.length === 0) answers.push(order);
    // A deletion adds precisely the orders failing only that rule.
    if (misses.length === 1) without[misses[0]]++;
    return misses;
  });
  for (let i = 0; i < without.length; i++) without[i] += answers.length;

  // Search each policy independently. A restricted route may be longer.
  function search(allowed) {
    if (!answers.length) return [];
    const queue = [root];
    const previous = new Map([[root, -1]]);
    for (let head = 0; head < queue.length; head++) {
      const from = queue[head];
      if (!failed[from].length) {
        const path = [];
        for (let at = from; at !== -1; at = previous.get(at)) path.push(orders[at]);
        return path.reverse();
      }
      for (const to of edges[from]) {
        if (previous.has(to) || !allowed(failed[from], failed[to])) continue;
        previous.set(to, from);
        queue.push(to);
      }
    }
    return [];
  }

  const path = search(() => true);
  const monotone = search((old, next) => next.length <= old.length).length > 0;
  const firstFix = search((old, next) => !next.includes(old[0])).length > 0;
  return { answers, without, distance: path.length - 1, monotone, firstFix, path };
}

module.exports = { inspect };

if (require.main === module) {
  const assert = require('node:assert/strict');
  const sample = inspect({
    start: 'EDCAB',
    rules: [['next', 'A', 'B'], ['next', 'B', 'C'], ['at', 'C', 3], ['adj', 'C', 'D']],
  });
  const { path, ...stats } = sample;
  assert.deepEqual(stats, {
    answers: ['ABCDE'], without: [2, 2, 2, 2], distance: 3, monotone: false, firstFix: false,
  });
  assert.equal(path.length, 4);
  assert.equal(path[0], 'EDCAB');
  assert.equal(path[3], 'ABCDE');
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    assert.ok(a !== b && [...a].some(letter => a.replace(letter, '') === b.replace(letter, '')));
  }
  console.log('Oracle sample passed:', path.join(' -> '));
}
