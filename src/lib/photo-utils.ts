/** Pick a random index in [0, length) that differs from `previous` when possible. */
export function randomIndex(length: number, previous = -1) {
  if (length <= 1) return 0;
  let next = previous;
  while (next === previous) next = Math.floor(Math.random() * length);
  return next;
}

export const isLandscape = (p: { width: number; height: number }) => p.width / p.height > 1.15;

/** Dark placeholder shown while photos load. */
export const shimmer = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjEwIj48cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSIxMCIgZmlsbD0iIzE1MTUxNSIvPjwvc3ZnPg==";
