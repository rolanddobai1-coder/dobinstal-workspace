"use client";

import { useEffect, useRef } from "react";
import type { HandwritingPage, Stroke, StrokePoint } from "@/lib/handwriting";

type Tool = "pen" | "eraser";

const ERASE_THRESHOLD = 0.025;

export function HandwritingCanvas({
  page,
  onChange,
  color,
  strokeWidth,
  tool,
}: {
  page: HandwritingPage;
  onChange: (page: HandwritingPage) => void;
  color: string;
  strokeWidth: number;
  tool: Tool;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const strokesRef = useRef<Stroke[]>(page.strokes);
  const dprRef = useRef(1);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<Stroke | null>(null);

  function redraw() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokesRef.current) drawStroke(ctx, stroke, canvas.width, canvas.height);
  }

  function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
    const dpr = dprRef.current;
    if (stroke.points.length === 1) {
      const p = stroke.points[0];
      ctx.beginPath();
      ctx.fillStyle = stroke.color;
      ctx.arc(p.x * w, p.y * h, (stroke.width * dpr * (0.4 + p.p)) / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.strokeStyle = stroke.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < stroke.points.length; i++) {
      const prev = stroke.points[i - 1];
      const curr = stroke.points[i];
      ctx.lineWidth = Math.max(1, stroke.width * dpr * (0.4 + curr.p));
      ctx.beginPath();
      ctx.moveTo(prev.x * w, prev.y * h);
      ctx.lineTo(curr.x * w, curr.y * h);
      ctx.stroke();
    }
  }

  function resizeCanvas() {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    dprRef.current = dpr;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    redraw();
  }

  useEffect(() => {
    resizeCanvas();
    const ro = new ResizeObserver(() => resizeCanvas());
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    strokesRef.current = page.strokes;
    redraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function pointFromEvent(e: React.PointerEvent<HTMLCanvasElement>): StrokePoint {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const p = e.pointerType === "pen" ? e.pressure || 0.5 : 0.5;
    return { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)), p };
  }

  function eraseAt(point: StrokePoint) {
    const before = strokesRef.current.length;
    strokesRef.current = strokesRef.current.filter(
      (stroke) => !stroke.points.some((sp) => Math.hypot(sp.x - point.x, sp.y - point.y) < ERASE_THRESHOLD)
    );
    if (strokesRef.current.length !== before) {
      redraw();
      onChange({ strokes: strokesRef.current });
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = pointFromEvent(e);
    drawingRef.current = true;
    if (tool === "eraser") {
      eraseAt(point);
      return;
    }
    currentStrokeRef.current = { points: [point], color, width: strokeWidth };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const point = pointFromEvent(e);
    if (tool === "eraser") {
      eraseAt(point);
      return;
    }
    const stroke = currentStrokeRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!stroke || !canvas || !ctx) return;
    const prev = stroke.points[stroke.points.length - 1];
    stroke.points.push(point);
    ctx.strokeStyle = stroke.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1, stroke.width * dprRef.current * (0.4 + point.p));
    ctx.beginPath();
    ctx.moveTo(prev.x * canvas.width, prev.y * canvas.height);
    ctx.lineTo(point.x * canvas.width, point.y * canvas.height);
    ctx.stroke();
  }

  function handlePointerUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (tool === "pen" && currentStrokeRef.current) {
      strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
      currentStrokeRef.current = null;
      onChange({ strokes: strokesRef.current });
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] w-full touch-none overflow-hidden rounded-xl border border-border bg-white"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
    </div>
  );
}
