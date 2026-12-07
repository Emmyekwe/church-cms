import { headerSchema, pageBlockSchema, type HeaderConfig, type PageBlock, type TextStyle, type TextStyles } from "@/lib/site/schema";

/** Lists inside block props that can be reordered and edited item by item on the canvas. */
export type ListPath = "schedules" | "items";

export type ListChange = { kind: "move"; from: number; to: number } | { kind: "remove"; index: number } | { kind: "add" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Sets an existing string at a dotted path (e.g. "headline", "schedules.1.time"). Returns false if the path is invalid. */
export function setStringAt(root: Record<string, unknown>, path: string, value: string) {
  const keys = path.split(".");
  let node: unknown = root;
  for (const key of keys.slice(0, -1)) {
    node = Array.isArray(node) ? node[Number(key)] : isRecord(node) ? node[key] : undefined;
    if (node === undefined) return false;
  }
  const last = keys[keys.length - 1];
  if (Array.isArray(node)) {
    const index = Number(last);
    if (!Number.isInteger(index) || index < 0 || index >= node.length || typeof node[index] !== "string") return false;
    node[index] = value;
    return true;
  }
  if (!isRecord(node) || typeof node[last] !== "string") return false;
  node[last] = value;
  return true;
}

/** A copy of the block with the text at `path` replaced, or null if the path or value is invalid. */
export function withTextAt(block: PageBlock, path: string, value: string): PageBlock | null {
  const props: Record<string, unknown> = structuredClone(block.props);
  if (!setStringAt(props, path, value)) return null;
  const parsed = pageBlockSchema.safeParse({ ...block, props });
  return parsed.success ? parsed.data : null;
}

/** A copy of the header with the text at `path` replaced (e.g. "brandText", "navigation.0.label"), or null if invalid. */
export function withHeaderText(header: HeaderConfig, path: string, value: string): HeaderConfig | null {
  const copy: Record<string, unknown> = structuredClone(header);
  if (!setStringAt(copy, path, value)) return null;
  const parsed = headerSchema.safeParse(copy);
  return parsed.success ? parsed.data : null;
}

/** Text styles with `patch` merged into the entry at `path`; `null` clears it. Entries with nothing set are dropped. */
export function withTextStyle(styles: TextStyles, path: string, patch: Partial<TextStyle> | null): TextStyles {
  const next = { ...styles };
  const current: TextStyle = path in styles ? styles[path] : { font: null, size: null, color: null };
  const merged: TextStyle = { ...current, ...patch };
  if (patch === null || (merged.font === null && merged.size === null && merged.color === null)) delete next[path];
  else next[path] = merged;
  return next;
}

/** Where each old index ends up after a list change (null when removed). */
export function indexMapper(change: ListChange): (oldIndex: number) => number | null {
  if (change.kind === "remove") return (i) => (i === change.index ? null : i > change.index ? i - 1 : i);
  if (change.kind === "move") {
    const { from, to } = change;
    return (i) => {
      if (i === from) return to;
      if (from < to && i > from && i <= to) return i - 1;
      if (from > to && i >= to && i < from) return i + 1;
      return i;
    };
  }
  return (i) => i;
}

/** Re-keys styles under "{list}.{index}" after list items change, so a style stays with its item. */
export function remapListStyles(styles: TextStyles, list: string, newIndex: (oldIndex: number) => number | null): TextStyles {
  const prefix = `${list}.`;
  const next: TextStyles = {};
  for (const [key, style] of Object.entries(styles)) {
    if (!key.startsWith(prefix)) { next[key] = style; continue; }
    const [indexText, ...rest] = key.slice(prefix.length).split(".");
    const oldIndex = Number(indexText);
    if (!Number.isInteger(oldIndex)) { next[key] = style; continue; }
    const index = newIndex(oldIndex);
    if (index !== null) next[[list, String(index), ...rest].join(".")] = style;
  }
  return next;
}

/** A copy of `items` with the item at `from` moved to final index `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length || to < 0 || to >= next.length || from === to) return next;
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Applies a list change to a block's schedules or ministry items. Returns null if the block has no such list or it is full. */
export function withListChange(block: PageBlock, path: ListPath, change: ListChange): PageBlock | null {
  const apply = <T>(list: readonly T[], blank: T, max: number): T[] | null => {
    if (change.kind === "move") return moveItem(list, change.from, change.to);
    if (change.kind === "remove") return list.filter((_, index) => index !== change.index);
    return list.length >= max ? null : [...list, blank];
  };

  const textStyles = remapListStyles(block.textStyles, path, indexMapper(change));
  if (block.type === "ServiceTimes" && path === "schedules") {
    const schedules = apply(block.props.schedules, { day: "Day", time: "Time", label: "" }, 12);
    return schedules && { ...block, textStyles, props: { ...block.props, schedules } };
  }
  if (block.type === "MinistriesGrid" && path === "items") {
    const items = apply(block.props.items, "New ministry", 12);
    return items && { ...block, textStyles, props: { ...block.props, items } };
  }
  return null;
}
