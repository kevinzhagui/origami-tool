// Returns the effective display color for a task card based on status + due date
export function getTaskColor(task) {
  if (task.status === 'complete') return 'green';

  if (task.dueDate) {
    const now = new Date();
    const due = new Date(task.dueDate);
    const diffDays = (due - now) / (1000 * 60 * 60 * 24);
    if (diffDays < 0) return 'red';
    if (diffDays <= 3) return 'yellow';
  }

  if (task.status === 'in-progress') return 'yellow';
  if (task.status === 'not-started') return 'red';

  return 'red';
}

export const COLOR_CLASSES = {
  green: {
    card: 'bg-green-50 border-green-400',
    badge: 'bg-green-100 text-green-800',
    dot: 'bg-green-400',
    header: 'bg-green-500',
  },
  yellow: {
    card: 'bg-yellow-50 border-yellow-400',
    badge: 'bg-yellow-100 text-yellow-800',
    dot: 'bg-yellow-400',
    header: 'bg-yellow-500',
  },
  red: {
    card: 'bg-red-50 border-red-400',
    badge: 'bg-red-100 text-red-800',
    dot: 'bg-red-400',
    header: 'bg-red-500',
  },
};

export const PRIORITY_CLASSES = {
  high: 'bg-rose-100 text-rose-700 border border-rose-300',
  medium: 'bg-orange-100 text-orange-700 border border-orange-300',
  low: 'bg-sky-100 text-sky-700 border border-sky-300',
};

export const STATUS_LABELS = {
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  'complete': 'Complete',
};
