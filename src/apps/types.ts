import type { ComponentType } from 'react';

// One entry per app in the Pocket drawer. Adding an app = a new folder under
// src/apps/ plus one entry in src/apps/index.ts. The shell never changes.
export interface PocketApp {
  id: string; // stable: persisted as the last-used app
  name: string; // shown in the header and the drawer
  icon: string; // a single glyph shown in the drawer
  Component: ComponentType;
}
