import * as parsers from "#lib/parsers";
/*
 * example input
 *
 * A is at 10606,13707
 * B is +17,-161 from A
 * SHOVEL is between F and C
 */

type Relation = {
  type: "known" | "rel" | "between";
  vector?: [number, number];
  rel1?: string;
  rel2?: string;
};

type Graph = Record<string, Relation>;

const getInput = (input: string): Graph => {
  return parsers.lines(input).reduce<Graph>((acc, line) => {
    const parts = line.split(" ");
    const key = parts[0];
    if (parts[2] === "at") {
      const [x, y] = parts[3].split(",");
      return {
        ...acc,
        [key]: {
          type: "known",
          vector: [parseInt(x, 10), parseInt(y, 10)],
        },
      };
    }
    if (parts[2] === "between") {
      return {
        ...acc,
        [key]: {
          type: "between",
          rel1: parts[3],
          rel2: parts[5],
        },
      };
    }
    const [x, y] = parts[2].split(",").map((x) => x.replace("+", ""));
    return {
      ...acc,
      [key]: {
        type: "rel",
        vector: [parseInt(x, 10), parseInt(y, 10)],
        rel1: parts[4],
      },
    };
  }, {});
};

const createPositionResolver = (graph: Graph) => {
  const cache = new Map<string, [number, number]>();

  const resolve = (key: string): [number, number] => {
    const cached = cache.get(key);
    if (cached) {
      return cached;
    }
    const relation = graph[key];
    let position: [number, number];
    if (relation.type === "known") {
      position = relation.vector!;
    } else if (relation.type === "rel") {
      const [x, y] = resolve(relation.rel1!);
      const [dx, dy] = relation.vector!;
      position = [x + dx, y + dy];
    } else {
      const [x1, y1] = resolve(relation.rel1!);
      const [x2, y2] = resolve(relation.rel2!);
      position = [(x1 + x2) / 2, (y1 + y2) / 2];
    }

    cache.set(key, position);
    return position;
  };

  return resolve;
};

export function part1(raw: string): [number, number] {
  const input = getInput(raw);
  const res = createPositionResolver(input)("SHOVEL");
  return res;
}

export function part2(raw: string): [number, number] {
  const input = getInput(raw);
  const res = createPositionResolver(input)("X");
  return res;
}
