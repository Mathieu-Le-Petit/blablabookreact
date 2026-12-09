// Which item of a horizontal carousel is in view, from its scroll position.
// The last item is narrower than the scroll range left after it, so it can
// never reach the start: each item is measured from where it really stops,
// and at the end of the range the last one is the current one.
export function currentIndex(
  scrollLeft: number,
  itemOffsets: readonly number[],
  maxScroll: number
): number {
  if (maxScroll > 0 && scrollLeft >= maxScroll - 1) return itemOffsets.length - 1;
  const stops = itemOffsets.map((offset) => Math.min(offset, maxScroll));
  let nearest = 0;
  stops.forEach((stop, index) => {
    if (Math.abs(stop - scrollLeft) < Math.abs(stops[nearest] - scrollLeft)) nearest = index;
  });
  return nearest;
}
