export const get = <T>(grid: T[][], pos: number[]): T | undefined => {
  const [row, col] = pos;
  if (pos.length !== 2 || row === undefined || col === undefined) {
    throw new Error("Expected a row and column");
  }
  return grid[row]?.[col];
};
