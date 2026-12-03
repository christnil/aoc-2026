export function sum(values: Iterable<number>): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

export function product(values: Iterable<number>): number {
  let total = 1;
  for (const value of values) total *= value;
  return total;
}

export function* zip<A, B>(
  list1: Iterable<A>,
  list2: Iterable<B>,
): IterableIterator<[A, B]> {
  const right = list2[Symbol.iterator]();
  let rightDone = false;

  try {
    for (const left of list1) {
      const next = right.next();
      if (next.done) {
        rightDone = true;
        return;
      }

      yield [left, next.value];
    }
  } finally {
    if (!rightDone) right.return?.();
  }
}
