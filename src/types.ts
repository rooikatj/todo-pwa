export interface Item {
  id: string;
  text: string;
  note: string;
  done: boolean;
}

export type CyclePhase = 'weekday' | 'weekend';
export type SubKey = 'work' | 'me' | 'home';

export interface CycleItems {
  work: Item[];
  me: Item[];
  home: Item[];
}

// Kept only for storage migration
export interface AppDataV1 {
  version: 1;
  home: Item[];
  weekday: Item[];
  weekend: Item[];
  cycle: { lastProcessedKey: string | null };
}

export interface AppData {
  version: 2;
  home: Item[];        // home improvement projects (Home tab)
  weekday: CycleItems; // Work / Me / Home sub-sections for the weekday cycle
  weekend: CycleItems; // Work / Me / Home sub-sections for the weekend cycle
  cycle: { lastProcessedKey: string | null };
}
