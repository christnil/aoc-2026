import { flood } from "#lib/graph";

type Input = (input: number) => number;

const parseInputs = (declarations: string[]): Input[] => {
  const getDigitInput = (input: string): Input => {
    const digit = parseInt(trimChars(input, "[]"), 10);
    return (current: number) => current * 10 + digit;
  };
  const getMultiplyInput = (input: string): Input => {
    const digit = parseInt(trimChars(input, "[]*"), 10);
    return (current: number) => current * digit;
  };
  const getDivideInput = (input: string): Input => {
    const digit = parseInt(trimChars(input, "[]/"), 10);
    return (current: number) => Math.floor(current / digit);
  };
  const getReplaceInput = (input: string): Input => {
    const [from, to] = trimChars(input, "[]").split("->");
    return (current: number) =>
      parseInt(current.toString().replaceAll(from, to), 10);
  };
  const getOctalInput = (): Input => {
    return (current: number) => parseInt(current.toString(8), 10);
  };
  const getBackSpaceInput = (): Input => {
    return (current: number) =>
      parseInt(current.toString().slice(0, -1) || "0", 10);
  };
  return declarations.map((declaration) => {
    if (declaration === "[bksp]") return getBackSpaceInput();
    if (declaration === "[oct]") return getOctalInput();
    if (declaration.indexOf("->") > 0) return getReplaceInput(declaration);
    if (declaration.indexOf("*") > 0) return getMultiplyInput(declaration);
    if (declaration.indexOf("/") > 0) return getDivideInput(declaration);
    return getDigitInput(declaration);
  });
};

export function part1(raw: string): number {
  const inputs = parseInputs(raw.trim().split(/\s+/));
  const getNeghbours = (current: number) => inputs.map((f) => f(current));
  const res = flood(0, getNeghbours, 3);
  return Array.from(res.keys()).reduce((cur, next) => cur + next, 0);
}

export function part2(raw: string): number {
  const inputs = parseInputs(raw.trim().split(/\s+/));
  const fourDigitSafty = (input: Input): Input => {
    return (x: number) => {
      const res = input(x);
      if (res > 9999) return x;
      return res;
    };
  };
  const wrappedInputs = inputs.map((i) => fourDigitSafty(i));
  const getNeghbours = (current: number) =>
    wrappedInputs.map((f) => f(current));
  const res = flood(0, getNeghbours);
  return Array.from(res.keys()).reduce((cur, next) => cur + next, 0);
}

function trimChars(str: string, chars: string) {
  let start = 0;
  let end = str.length;

  while (start < end && chars.includes(str[start])) start++;
  while (end > start && chars.includes(str[end - 1])) end--;

  return str.slice(start, end);
}
