"use client";

import type { RenderKit } from "@/components/blocks/kit";
import { EditableText } from "@/components/studio/canvas/editable-text";
import { AddListItem, ListItemControls } from "@/components/studio/canvas/list-controls";
import { SortableElements } from "@/components/studio/canvas/sortable-elements";

/** The studio's render kit: text is edited in place, and elements and cards can be moved. */
export const studioKit: RenderKit = {
  editing: true,
  Text: EditableText,
  Elements: SortableElements,
  ListItemControls,
  AddListItem,
};
