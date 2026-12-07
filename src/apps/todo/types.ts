export type Category = 'work' | 'personal';
export type Filter = 'all' | Category;

export interface TodoItem {
  id: string;
  text: string;
  note: string;
  done: boolean;
  due: string; // local 'YYYY-MM-DD', '' when no due date
  category: Category;
  createdAt: number; // epoch ms; tie-break for undated items
  completedAt: number | null; // epoch ms; Done tab sorts by this, newest first
}

export interface TodoData {
  version: 1;
  items: TodoItem[];
}
