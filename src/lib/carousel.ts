// Which item of a horizontal carousel is in view, from its scroll position.
// The last item is narrower than the scroll range left after it, so it can
// never reach the start: at the end of the range it is the current one.
export function currentIndex(
  scrollLeft: number,
  itemOffsets: readonly number[],
  maxScroll: number
): number {
  if (maxScroll > 0 && scrollLeft >= maxScroll - 1) return itemOffsets.length - 1;
  let nearest = 0;
  itemOffsets.forEach((offset, index) => {
    if (Math.abs(offset - scrollLeft) < Math.abs(itemOffsets[nearest] - scrollLeft)) nearest = index;
  });
  return nearest;
}
