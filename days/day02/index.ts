const waypoints = "roygbv".split("");

const distances: Record<string, Record<string, number>> = {};
waypoints.forEach((x, i) => {
  waypoints.forEach((y, j) => {
    let distance = j - i;
    while (distance <= 0) distance += waypoints.length;
    if (!distances[x]) distances[x] = {};
    distances[x][y] = distance;
  });
});

export function part1(raw: string): number {
  const end = raw
    .trim()
    .split("")
    .filter((x) => x)
    .reduce(
      ({ pos, dis }, next) => {
        return {
          pos: next,
          dis: dis + distances[pos][next],
        };
      },
      { pos: waypoints[0], dis: 0 },
    );
  return end.dis;
}

export function part2(raw: string): number {
  const initCounts: Record<string, number> = waypoints.reduce(
    (cur, next) => ({ ...cur, [next]: 0 }),
    {},
  );
  const counts = raw
    .trim()
    .split("")
    .reduce((cur, next) => ({ ...cur, [next]: cur[next] + 1 }), initCounts);
  const program = waypoints
    .reverse()
    .reduce((c, next) => c + next.repeat(counts[next]), "");

  return part1(program);
}
