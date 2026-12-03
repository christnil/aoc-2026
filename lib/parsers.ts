export function lines(raw: string): string[] {
  const trimmed = raw.replace(/(?:\r?\n)+$/, "");
  return trimmed === "" ? [] : trimmed.split(/\r?\n/);
}

export function blocks(raw: string): string[][] {
  const result: string[][] = [];
  let current: string[] = [];

  for (const line of lines(raw)) {
    if (line.trim() === "") {
      if (current.length > 0) {
        result.push(current);
        current = [];
      }
    } else {
      current.push(line);
    }
  }

  if (current.length > 0) result.push(current);
  return result;
}

export function grid(raw: string): string[][] {
  return lines(raw).map((l) => l.trim().split(""));
}

export function numbers(raw: string): number[] {
  return lines(raw).flatMap((line, index) => {
    const value = line.trim();
    if (value === "") return [];

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Invalid number on line ${index + 1}: ${line}`);
    }

    return [parsed];
  });
}
