"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { CanvasScaleContext } from "@/components/studio/canvas/canvas-scale";
import { useDragReorder } from "@/components/studio/canvas/drag-reorder";
import { SelectableBlock } from "@/components/studio/canvas/selectable-block";
import { SelectableHeader } from "@/components/studio/canvas/selectable-header";
import { TextToolbar } from "@/components/studio/canvas/text-toolbar";
import { studioKit } from "@/components/studio/canvas/studio-kit";
import { useEditorStore, type EditorViewport } from "@/store/useEditorStore";
import type { SiteContent } from "@/types/site";

/** Width the page is laid out at for each preview; it is then scaled down to fit the pane. */
const FRAME_WIDTH: Record<EditorViewport, number> = { desktop: 1280, tablet: 768, mobile: 390 };
const CANVAS_PADDING = 48;

/** Scale that fits a frame of `frameWidth` into the container, plus the frame's rendered height. */
function useFitScale(frameWidth: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const frame = frameRef.current;
    if (!container || !frame) return;
    const measure = () => {
      setScale(Math.min(1, (container.clientWidth - CANVAS_PADDING) / frameWidth));
      setHeight(frame.offsetHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frameWidth]);

  return { containerRef, frameRef, scale, height };
}

/** Centre pane: the real site renderer, scaled to fit, with in-place text editing and drag-to-reorder. */
export function StudioCanvas({ siteName, content }: { siteName: string; content: SiteContent }) {
  const theme = useEditorStore((state) => state.theme);
  const blocks = useEditorStore((state) => state.blocks);
  const viewport = useEditorStore((state) => state.viewport);
  const moveBlockTo = useEditorStore((state) => state.moveBlockTo);
  const setActiveText = useEditorStore((state) => state.setActiveText);
  const frameWidth = FRAME_WIDTH[viewport];
  const { containerRef, frameRef, scale, height } = useFitScale(frameWidth);
  const sections = useDragReorder({ group: "canvas-sections", onMove: moveBlockTo });

  return (
    <main
      ref={containerRef}
      data-drag-scroll
      aria-label="Page preview"
      className="min-h-0 min-w-0 flex-1 overflow-auto bg-[#ece5da] px-6 py-6"
      // Links in the preview must not navigate away from the studio; clicking them edits their text instead.
      onClickCapture={(event) => { if (event.target instanceof Element && event.target.closest("a")) event.preventDefault(); }}
      // Clicking the empty canvas around the page closes the text toolbar.
      onClick={(event) => { if (event.target === event.currentTarget) setActiveText(null); }}
    >
      <TextToolbar />
      <div className="mx-auto" style={{ width: frameWidth * scale, height: height * scale }}>
        <div
          ref={frameRef}
          className="origin-top-left overflow-hidden rounded-xl bg-white shadow-[0_18px_50px_-30px_rgba(65,43,26,.45)]"
          style={{ width: frameWidth, transform: `scale(${scale})` }}
        >
          <CanvasScaleContext.Provider value={scale}>
            <SiteRenderer
              name={siteName}
              design={{ theme, blocks }}
              content={content}
              kit={studioKit}
              wrapHeader={(header) => <SelectableHeader>{header}</SelectableHeader>}
              wrapBlock={(block, rendered) => {
                const index = blocks.findIndex((item) => item.id === block.id);
                return (
                  <SelectableBlock
                    block={block}
                    index={index}
                    count={blocks.length}
                    dragging={sections.drag?.from === index}
                    dropSide={sections.dropSide(index, blocks.length)}
                    onDragStart={(event) => sections.start(event, index)}
                    onDragKey={(event) => sections.onHandleKeyDown(event, index, blocks.length)}
                  >
                    {rendered}
                  </SelectableBlock>
                );
              }}
            />
          </CanvasScaleContext.Provider>
        </div>
      </div>
    </main>
  );
}
