import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp, nanoid } from '../../context/AppContext';

const DEFAULT = {
  title: '', description: '', status: 'not-started',
  priority: 'medium', dueDate: '', blockedBy: [],
};

export default function TaskModal({ epicId, task, onClose }) {
  const { activeProject, dispatch } = useApp();
  const isEdit = Boolean(task);
  const [form, setForm] = useState(isEdit ? { ...task } : { ...DEFAULT, id: nanoid() });

  // All tasks in the project except the current one — for dependency picker
  const allTasks = (activeProject?.epics ?? []).flatMap(e =>
    e.tasks.filter(t => t.id !== form.id).map(t => ({ ...t, epicName: e.name }))
  );

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function toggleBlocked(taskId) {
    setForm(f => ({
      ...f,
      blockedBy: f.blockedBy.includes(taskId)
        ? f.blockedBy.filter(id => id !== taskId)
        : [...f.blockedBy, taskId],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (isEdit) {
      dispatch({ type: 'UPDATE_TASK', projectId: activeProject.id, epicId, task: form });
    } else {
      dispatch({ type: 'ADD_TASK', projectId: activeProject.id, epicId, task: form });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => set('title', e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={3}
              placeholder="Optional details..."
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.status}
                onChange={e => set('status', e.target.value)}
              >
                <option value="not-started">Not Started</option>
                <option value="in-progress">In Progress</option>
                <option value="complete">Complete</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.priority}
                onChange={e => set('priority', e.target.value)}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input
              type="date"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)}
            />
          </div>

          {allTasks.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Blocked by</label>
              <div className="space-y-1 max-h-36 overflow-y-auto border border-gray-200 rounded-lg p-2">
                {allTasks.map(t => (
                  <label key={t.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-1 py-0.5">
                    <input
                      type="checkbox"
                      checked={form.blockedBy.includes(t.id)}
                      onChange={() => toggleBlocked(t.id)}
                      className="accent-indigo-600"
                    />
                    <span className="text-xs text-gray-600 truncate">{t.title}</span>
                    <span className="text-xs text-gray-400 ml-auto shrink-0">{t.epicName}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
              {isEdit ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
