type NodeId = string | number;
type Neighbors<N> = (node: N) => Iterable<N>;

type Step<N> = {
  node: N;
  cost: number;
  previous?: Step<N>;
};

type SearchResult<N> = {
  path: N[];
  length: number;
  cost: number;
};

function toResult<N>(end: Step<N>): SearchResult<N> {
  const path: N[] = [];

  for (let step: Step<N> | undefined = end; step; step = step.previous) {
    path.push(step.node);
  }

  path.reverse();
  return { path, length: path.length - 1, cost: end.cost };
}

function* walk<N extends NodeId>(
  start: N,
  neighbors: Neighbors<N>,
  mode: "bfs" | "dfs",
): Generator<Step<N>> {
  const frontier: Step<N>[] = [{ node: start, cost: 0 }];
  const seen = new Set<N>();
  let head = 0;

  while (head < frontier.length) {
    const current = mode === "bfs" ? frontier[head++] : frontier.pop();
    if (!current || seen.has(current.node)) continue;

    seen.add(current.node);
    yield current;

    for (const node of neighbors(current.node)) {
      if (seen.has(node)) continue;
      frontier.push({ node, cost: current.cost + 1, previous: current });
    }
  }
}

export function search<N extends NodeId>(
  start: N,
  goal: N,
  neighbors: Neighbors<N>,
  mode: "bfs" | "dfs" = "bfs",
): SearchResult<N> | undefined {
  for (const step of walk(start, neighbors, mode)) {
    if (step.node === goal) return toResult(step);
  }
  return undefined;
}

export function flood<N extends NodeId>(
  start: N,
  neighbors: Neighbors<N>,
  maxCost?: number,
): Map<N, number> {
  const distances = new Map<N, number>();

  for (const step of walk(start, neighbors, "bfs")) {
    if (maxCost && step.cost > maxCost) break;
    distances.set(step.node, step.cost);
  }

  return distances;
}

type WeightedNeighbors<N> = (node: N) => Iterable<{ node: N; cost: number }>;

export function aStar<N extends NodeId>(
  start: N,
  goal: N,
  neighbors: WeightedNeighbors<N>,
  heuristic: (node: N, goal: N) => number,
): SearchResult<N> | undefined {
  type Entry = Step<N> & { priority: number };

  const first: Entry = {
    node: start,
    cost: 0,
    priority: heuristic(start, goal),
  };

  const frontier = [first];
  const best = new Map<N, Entry>([[start, first]]);

  while (frontier.length > 0) {
    frontier.sort((a, b) => b.priority - a.priority);
    const current = frontier.pop();
    if (!current || best.get(current.node) !== current) continue;

    if (current.node === goal) return toResult(current);

    for (const edge of neighbors(current.node)) {
      const cost = current.cost + edge.cost;
      const previousBest = best.get(edge.node);
      if (previousBest && cost >= previousBest.cost) continue;

      const next: Entry = {
        node: edge.node,
        cost,
        previous: current,
        priority: cost + heuristic(edge.node, goal),
      };

      best.set(edge.node, next);
      frontier.push(next);
    }
  }

  return undefined;
}
