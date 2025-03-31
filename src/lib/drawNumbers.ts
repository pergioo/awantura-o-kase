export const drawNumbers = (
  from: number,
  to: number,
  count: number
): number[] => {
  const length = to - from + 1;
  const numbers = Array.from({ length }, (_, i) => from + i);
  const result = [];
  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * numbers.length);
    result.push(numbers[index]);
    numbers.splice(index, 1);
  }
  return result;
};
