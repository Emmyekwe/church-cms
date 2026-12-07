"use client";

import { createContext, createElement, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createStore, type StoreApi } from "zustand/vanilla";
import { moveItem, withHeaderText, withListChange, withTextAt, withTextStyle, type ListPath } from "@/lib/site/edit";
import { createBlock, HEADER_ID, MAX_BLOCKS, type Alignment, type BlockType, type HeaderConfig, type PageBlock, type TextStyle, type ThemeConfig } from "@/lib/site/schema";
import type { SiteDesign } from "@/types/site";

export type EditorViewport = "desktop" | "tablet" | "mobile";

/** Edits with the same key within this window merge into one undo step (typing, dragging a color). */
const COALESCE_MS = 1000;
const HISTORY_LIMIT = 100;

/** The text being edited on the canvas, which the text toolbar styles. `scopeId` is a block id or HEADER_ID. */
export interface ActiveText {
  scopeId: string;
  path: string;
}

export interface EditorState extends SiteDesign {
  /** A block id, HEADER_ID, or null. */
  selectedId: string | null;
  activeText: ActiveText | null;
  viewport: EditorViewport;
  past: SiteDesign[];
  future: SiteDesign[];
  lastEdit: { key: string; at: number } | null;
  /** The last design written to Firestore. Compared by reference to detect unsaved changes. */
  saved: SiteDesign;
  /** The live design, or null if the site has never been published. */
  published: SiteDesign | null;
  setTheme: <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) => void;
  /** Several theme changes as one undo step. */
  updateTheme: (patch: Partial<ThemeConfig>) => void;
  updateBlock: (block: PageBlock, editKey: string) => void;
  toggleBlock: (id: string) => void;
  moveBlock: (id: string, direction: -1 | 1) => void;
  /** Moves the block at index `from` to final index `to` (drag and drop). */
  moveBlockTo: (from: number, to: number) => void;
  /** Sets text by dotted path inside a block's props or the header, e.g. "headline", "navigation.0.label". */
  setText: (scopeId: string, path: string, value: string) => void;
  /** Merges a style override into one text; null clears all its overrides. */
  setTextStyle: (scopeId: string, path: string, patch: Partial<TextStyle> | null) => void;
  setActiveText: (text: ActiveText | null) => void;
  updateHeader: (patch: Partial<HeaderConfig>, editKey?: string) => void;
  setBlockAlign: (id: string, align: Alignment) => void;
  setElementOrder: (id: string, order: string[]) => void;
  moveListItem: (id: string, path: ListPath, from: number, to: number) => void;
  removeListItem: (id: string, path: ListPath, index: number) => void;
  addListItem: (id: string, path: ListPath) => void;
  addBlock: (type: BlockType) => void;
  removeBlock: (id: string) => void;
  selectBlock: (id: string | null) => void;
  setViewport: (viewport: EditorViewport) => void;
  undo: () => void;
  redo: () => void;
  markSaved: (design: SiteDesign) => void;
  markPublished: (design: SiteDesign) => void;
}

export type EditorStore = StoreApi<EditorState>;

function newBlockId(type: BlockType, blocks: PageBlock[]) {
  const taken = new Set(blocks.map((block) => block.id));
  let id: string;
  do id = `${type.toLowerCase()}-${Math.random().toString(36).slice(2, 8)}`; while (taken.has(id));
  return id;
}

export function createEditorStore(draft: SiteDesign, published: SiteDesign | null): EditorStore {
  // If nothing changed since publishing, share references so the "unpublished changes" check is accurate.
  const live = published && JSON.stringify(published) === JSON.stringify(draft) ? draft : published;

  return createStore<EditorState>((set) => {
    /** Applies a change to the design and records the previous design for undo. */
    const commit = (change: (state: EditorState) => Partial<SiteDesign> | null, editKey?: string) =>
      set((state) => {
        const next = change(state);
        if (!next) return state;
        const now = Date.now();
        const merge = editKey !== undefined && state.lastEdit?.key === editKey && now - state.lastEdit.at < COALESCE_MS;
        return {
          ...next,
          past: merge ? state.past : [...state.past, { theme: state.theme, blocks: state.blocks }].slice(-HISTORY_LIMIT),
          future: [],
          lastEdit: editKey === undefined ? null : { key: editKey, at: now },
        };
      });

    const commitList = (id: string, path: ListPath, change: Parameters<typeof withListChange>[2]) =>
      commit((state) => {
        const block = state.blocks.find((item) => item.id === id);
        const next = block && withListChange(block, path, change);
        return next ? { blocks: state.blocks.map((item) => (item.id === id ? next : item)) } : null;
      });

    return {
      ...draft,
      selectedId: draft.blocks[0]?.id ?? null,
      activeText: null,
      viewport: "desktop",
      past: [],
      future: [],
      lastEdit: null,
      saved: draft,
      published: live,
      setTheme: (key, value) => commit((state) => ({ theme: { ...state.theme, [key]: value } }), `theme.${key}`),
      updateTheme: (patch) => commit((state) => ({ theme: { ...state.theme, ...patch } })),
      updateBlock: (block, editKey) =>
        commit((state) => ({ blocks: state.blocks.map((item) => (item.id === block.id ? block : item)) }), `${block.id}.${editKey}`),
      toggleBlock: (id) =>
        commit((state) => ({ blocks: state.blocks.map((block) => (block.id === id ? { ...block, visible: !block.visible } : block)) })),
      moveBlock: (id, direction) =>
        commit((state) => {
          const index = state.blocks.findIndex((block) => block.id === id);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= state.blocks.length) return null;
          const blocks = [...state.blocks];
          [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
          return { blocks };
        }),
      moveBlockTo: (from, to) => commit((state) => (from === to ? null : { blocks: moveItem(state.blocks, from, to) })),
      setText: (scopeId, path, value) =>
        commit((state) => {
          if (scopeId === HEADER_ID) {
            const header = withHeaderText(state.theme.header, path, value);
            return header ? { theme: { ...state.theme, header } } : null;
          }
          const block = state.blocks.find((item) => item.id === scopeId);
          const next = block && withTextAt(block, path, value);
          return next ? { blocks: state.blocks.map((item) => (item.id === scopeId ? next : item)) } : null;
        }, `${scopeId}.${path}`),
      setTextStyle: (scopeId, path, patch) =>
        commit((state) => {
          if (scopeId === HEADER_ID) {
            const header = { ...state.theme.header, textStyles: withTextStyle(state.theme.header.textStyles, path, patch) };
            return { theme: { ...state.theme, header } };
          }
          return {
            blocks: state.blocks.map((block) => (block.id === scopeId ? { ...block, textStyles: withTextStyle(block.textStyles, path, patch) } : block)),
          };
        }, patch === null ? undefined : `style.${scopeId}.${path}.${Object.keys(patch).join()}`),
      setActiveText: (activeText) => set({ activeText }),
      updateHeader: (patch, editKey) =>
        commit((state) => ({ theme: { ...state.theme, header: { ...state.theme.header, ...patch } } }), editKey && `header.${editKey}`),
      setBlockAlign: (id, align) =>
        commit((state) => ({ blocks: state.blocks.map((block) => (block.id === id ? { ...block, align } : block)) })),
      setElementOrder: (id, order) =>
        commit((state) => ({ blocks: state.blocks.map((block) => (block.id === id ? { ...block, order } : block)) })),
      moveListItem: (id, path, from, to) => commitList(id, path, { kind: "move", from, to }),
      removeListItem: (id, path, index) => commitList(id, path, { kind: "remove", index }),
      addListItem: (id, path) => commitList(id, path, { kind: "add" }),
      addBlock: (type) =>
        set((state) => {
          if (state.blocks.length >= MAX_BLOCKS) return state;
          const block = createBlock(type, newBlockId(type, state.blocks));
          const after = state.blocks.findIndex((item) => item.id === state.selectedId);
          const blocks = [...state.blocks];
          blocks.splice(after < 0 ? blocks.length : after + 1, 0, block);
          return {
            blocks,
            selectedId: block.id,
            past: [...state.past, { theme: state.theme, blocks: state.blocks }].slice(-HISTORY_LIMIT),
            future: [],
            lastEdit: null,
          };
        }),
      removeBlock: (id) =>
        set((state) => {
          const index = state.blocks.findIndex((block) => block.id === id);
          if (index < 0) return state;
          const blocks = state.blocks.filter((block) => block.id !== id);
          return {
            blocks,
            selectedId: state.selectedId === id ? (blocks[Math.min(index, blocks.length - 1)]?.id ?? null) : state.selectedId,
            past: [...state.past, { theme: state.theme, blocks: state.blocks }].slice(-HISTORY_LIMIT),
            future: [],
            lastEdit: null,
          };
        }),
      selectBlock: (selectedId) => set((state) => (state.selectedId === selectedId ? state : { selectedId, activeText: null })),
      setViewport: (viewport) => set({ viewport }),
      undo: () =>
        set((state) => {
          const previous = state.past.at(-1);
          if (!previous) return state;
          return { ...previous, past: state.past.slice(0, -1), future: [{ theme: state.theme, blocks: state.blocks }, ...state.future], lastEdit: null };
        }),
      redo: () =>
        set((state) => {
          const [next, ...future] = state.future;
          if (!next) return state;
          return { ...next, future, past: [...state.past, { theme: state.theme, blocks: state.blocks }], lastEdit: null };
        }),
      markSaved: (design) => set({ saved: design }),
      markPublished: (design) => set({ saved: design, published: design }),
    };
  });
}

const EditorStoreContext = createContext<EditorStore | null>(null);

/** One store per studio visit, seeded from the server, so reopening the studio always shows saved data. */
export function EditorStoreProvider({ draft, published, children }: { draft: SiteDesign; published: SiteDesign | null; children: ReactNode }) {
  const [store] = useState(() => createEditorStore(draft, published));
  return createElement(EditorStoreContext.Provider, { value: store }, children);
}

export function useEditorStoreApi() {
  const store = useContext(EditorStoreContext);
  if (!store) throw new Error("useEditorStore must be used inside <EditorStoreProvider>.");
  return store;
}

export function useEditorStore<T>(selector: (state: EditorState) => T): T {
  return useStore(useEditorStoreApi(), selector);
}

export const selectIsDirty = (state: EditorState) => state.theme !== state.saved.theme || state.blocks !== state.saved.blocks;
export const selectHasUnpublished = (state: EditorState) =>
  state.published === null || state.theme !== state.published.theme || state.blocks !== state.published.blocks;
