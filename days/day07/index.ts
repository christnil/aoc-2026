import * as parsers from "#lib/parsers";

type Position = [number, number];

type Equation = {
  terms: Map<string, number>;
  result: Position;
};

const COEFFICIENT_EPSILON = 1e-9;
const CONSISTENCY_EPSILON = 1e-7;

// Elimination uses IEEE-754 numbers, so these cutoffs absorb floating-point noise.

const addTerm = (terms: Map<string, number>, name: string, coefficient: number): void => {
  const sum = (terms.get(name) ?? 0) + coefficient;
  if (sum === 0) terms.delete(name);
  else terms.set(name, sum);
};

const getInput = (input: string): Equation[] => {
  const equations: Equation[] = [];

  for (const line of parsers.lines(input)) {
    const parts = line.split(" ");
    const [target, , relation, value, , secondName] = parts;
    const terms = new Map<string, number>();

    if (relation === "at") {
      const [x, y] = value.split(",").map(Number);
      addTerm(terms, target, 1);
      equations.push({ terms, result: [x, y] });
    } else if (relation === "between") {
      addTerm(terms, target, 2);
      addTerm(terms, value, -1);
      addTerm(terms, secondName, -1);
      equations.push({ terms, result: [0, 0] });
    } else {
      const [x, y] = relation.split(",").map(Number);
      addTerm(terms, target, 1);
      addTerm(terms, parts[4], -1);
      equations.push({ terms, result: [x, y] });
    }
  }

  return equations;
};

const cleanRow = (terms: Map<string, number>, result: Position): void => {
  for (const [name, coefficient] of terms) {
    if (Math.abs(coefficient) <= COEFFICIENT_EPSILON) terms.delete(name);
  }
  for (let coordinate = 0; coordinate < 2; coordinate++) {
    if (Math.abs(result[coordinate]) <= COEFFICIENT_EPSILON) result[coordinate] = 0;
  }
};

const resolvePosition = (equations: Equation[], target: string): Position => {
  const order = new Map(
    [...new Set(equations.flatMap(({ terms }) => [...terms.keys()]))]
      .filter((name) => name !== target)
      .sort((first, second) => first.localeCompare(second))
      .map((name, index) => [name, index]),
  );
  // With the target last, its pivot row has no other unknowns; free variables stay unresolved.
  order.set(target, order.size);

  const pivots = new Map<string, Equation>();
  for (const equation of equations) {
    const row: Equation = {
      terms: new Map(equation.terms),
      result: [...equation.result],
    };
    cleanRow(row.terms, row.result);

    while (row.terms.size > 0) {
      const [name, coefficient] = [...row.terms].sort(
        ([first], [second]) => order.get(first)! - order.get(second)!,
      )[0];
      const pivot = pivots.get(name);

      if (pivot) {
        // Subtracting a normalized pivot row removes this unknown from the equation.
        for (const [pivotName, pivotCoefficient] of pivot.terms) {
          addTerm(row.terms, pivotName, -coefficient * pivotCoefficient);
        }
        row.result[0] -= coefficient * pivot.result[0];
        row.result[1] -= coefficient * pivot.result[1];
        cleanRow(row.terms, row.result);
        continue;
      }

      for (const [termName, termCoefficient] of row.terms) {
        row.terms.set(termName, termCoefficient / coefficient);
      }
      row.result[0] /= coefficient;
      row.result[1] /= coefficient;
      cleanRow(row.terms, row.result);
      row.terms.set(name, 1);
      pivots.set(name, row);
      break;
    }

    if (
      row.terms.size === 0 &&
      (Math.abs(row.result[0]) > CONSISTENCY_EPSILON ||
        Math.abs(row.result[1]) > CONSISTENCY_EPSILON)
    ) {
      throw new Error("Inconsistent equations");
    }
  }

  const solution = pivots.get(target);
  if (!solution) throw new Error(`Unable to resolve '${target}'`);

  return solution.result.map((coordinate) => (Object.is(coordinate, -0) ? 0 : coordinate)) as Position;
};

export function part1(raw: string): Position {
  return resolvePosition(getInput(raw), "SHOVEL");
}

export function part2(raw: string): Position {
  return resolvePosition(getInput(raw), "X");
}
