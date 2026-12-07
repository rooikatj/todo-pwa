import type { PocketApp } from './types';
import TodoApp from './todo/TodoApp';
import DigestApp from './digest/DigestApp';

// Drawer order. The first entry is the fallback when no last-used app is saved.
export const apps: PocketApp[] = [
  { id: 'todo', name: 'To-Do', icon: '☑', Component: TodoApp },
  { id: 'digest', name: 'Daily digest', icon: '☕', Component: DigestApp },
];
