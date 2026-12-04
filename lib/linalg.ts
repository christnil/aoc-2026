export const add = (v1: number[], v2: number[]): number[] => {
  if (v1.length !== v2.length) {
    throw new Error("Vector size mismatch " + v1.length + " and " + v2.length);
  }
  return v1.map((x, i) => x + v2[i]);
};

export const dotProduct = (v1: number[], v2: number[]): number => {
  if (v1.length !== v2.length) {
    throw new Error(`Vector size mismatch: ${v1.length} and ${v2.length}`);
  }
  return v1.reduce((sum, value, i) => sum + value * v2[i], 0);
};

export const elementwiseProduct = (v1: number[], v2: number[]): number[] => {
  if (v1.length !== v2.length) {
    throw new Error("Vector size mismatch " + v1.length + " and " + v2.length);
  }
  return v1.map((x, i) => x * v2[i]);
};

export const multiply = (A: number[][], x: number[]): number[] =>
  A.map((row) => dotProduct(row, x));

export const rotateCounterClockwise2D = (v: number[]): number[] => {
  const rotationMatrix = [
    [0, -1],
    [1, 0],
  ];
  return multiply(rotationMatrix, v);
};

export const rotateClockwise2D = (v: number[]): number[] => {
  const rotationMatrix = [
    [0, 1],
    [-1, 0],
  ];
  return multiply(rotationMatrix, v);
};

export const getVector = (from: number[], to: number[]) =>
  to.map((x, i) => x - from[i]);
