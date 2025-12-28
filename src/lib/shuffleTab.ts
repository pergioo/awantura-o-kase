export const shuffledTab = <T>(tab: T[]) => {
  const result: T[] = [];
  const usedIndexes = new Set<number>();

  while (result.length < tab.length) {
    const index = Math.floor(Math.random() * tab.length);

    if (!usedIndexes.has(index)) {
      usedIndexes.add(index);
      result.push(tab[index]);
    }
  }

  return result;
};
