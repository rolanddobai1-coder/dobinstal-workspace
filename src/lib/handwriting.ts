export type StrokePoint = { x: number; y: number; p: number };
export type Stroke = { points: StrokePoint[]; color: string; width: number };
export type HandwritingPage = { strokes: Stroke[] };

export function parsePages(json: unknown): HandwritingPage[] {
  if (Array.isArray(json) && json.length > 0) {
    const valid = json.every((p) => p && typeof p === "object" && Array.isArray((p as { strokes?: unknown }).strokes));
    if (valid) return json as HandwritingPage[];
  }
  return [{ strokes: [] }];
}

export function pagesHaveContent(pages: HandwritingPage[]): boolean {
  return pages.some((p) => p.strokes.length > 0);
}
