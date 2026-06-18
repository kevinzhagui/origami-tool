import { useState } from 'react';
import { Pencil, Trash2, Lock, Plus, ChevronUp, ChevronDown as ChevronDownIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getTaskColor, COLOR_CLASSES, PRIORITY_CLASSES, STATUS_LABELS } from '../../utils/taskStatus';
import TaskModal from '../shared/TaskModal';

export default function ListView({ filters }) {
  const { activeProject, dispatch } = useApp();
  const [sortField, setSortField] = useState('dueDate');
  const [sortDir, setSortDir] = useState('asc');
  const [editingTask, setEditingTask] = useState(null);
  const [addingEpicId, setAddingEpicId] = useState(null);

  if (!activeProject) return null;

  const { priority, search } = filters;

  const allTaskIds = activeProject.epics.flatMap(e => e.tasks.map(t => t.id));

  function isBlocked(task) {
    const allTasks = activeProject.epics.flatMap(e => e.tasks);
    return task.blockedBy.some(bid => {
      const blocker = allTasks.find(t => t.id === bid);
      return blocker && blocker.status !== 'complete';
    });
  }

  function sortTasks(tasks) {
    return [...tasks].sort((a, b) => {
      let av, bv;
      if (sortField === 'dueDate') {
        av = a.dueDate || '9999';
        bv = b.dueDate || '9999';
      } else if (sortField === 'priority') {
        const order = { high: 0, medium: 1, low: 2 };
        av = order[a.priority] ?? 1;
        bv = order[b.priority] ?? 1;
      } else if (sortField === 'status') {
        const order = { 'not-started': 0, 'in-progress': 1, complete: 2 };
        av = order[a.status] ?? 0;
        bv = order[b.status] ?? 0;
      } else {
        av = a.title.toLowerCase();
        bv = b.title.toLowerCase();
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  function toggleSort(field) {
    if (sortField === field) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDownIcon size={12} />;
  };

  const thClass = (field) =>
    `px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-800 select-none`;

  return (
    <div className="space-y-6 pb-8">
      {activeProject.epics.map(epic => {
        const filtered = epic.tasks.filter(t => {
          if (priority !== 'all' && t.priority !== priority) return false;
          if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
          return true;
        });
        const sorted = sortTasks(filtered);

        return (
          <div key={epic.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
              <span className="font-semibold text-gray-800">{epic.name}</span>
              {epic.description && <span className="text-xs text-gray-400 hidden md:block">— {epic.description}</span>}
              <span className="ml-auto text-xs text-gray-400">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className={thClass('title')} onClick={() => toggleSort('title')}>
                    <span className="flex items-center gap-1">Title <SortIcon field="title" /></span>
                  </th>
                  <th className={thClass('status')} onClick={() => toggleSort('status')}>
                    <span className="flex items-center gap-1">Status <SortIcon field="status" /></span>
                  </th>
                  <th className={thClass('priority')} onClick={() => toggleSort('priority')}>
                    <span className="flex items-center gap-1">Priority <SortIcon field="priority" /></span>
                  </th>
                  <th className={thClass('dueDate')} onClick={() => toggleSort('dueDate')}>
                    <span className="flex items-center gap-1">Due Date <SortIcon field="dueDate" /></span>
                  </th>
                  <th className="px-4 py-2 w-16" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sorted.map(task => {
                  const color = getTaskColor(task);
                  const cls = COLOR_CLASSES[color];
                  const blocked = isBlocked(task);
                  return (
                    <tr key={task.id} className={`hover:bg-gray-50 transition-colors ${blocked ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${cls.dot}`} />
                          <span className="font-medium text-gray-800">{task.title}</span>
                          {blocked && <Lock size={12} className="text-gray-400" />}
                        </div>
                        {task.description && (
                          <p className="text-xs text-gray-400 mt-0.5 ml-4 line-clamp-1">{task.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${cls.badge}`}>
                          {STATUS_LABELS[task.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded font-medium ${PRIORITY_CLASSES[task.priority]}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {task.dueDate || <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingTask({ task, epicId: epic.id })} className="text-gray-400 hover:text-indigo-600"><Pencil size={14} /></button>
                          <button
                            onClick={() => dispatch({ type: 'DELETE_TASK', projectId: activeProject.id, epicId: epic.id, taskId: task.id })}
                            className="text-gray-400 hover:text-red-500"
                          ><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td colSpan={5} className="px-4 py-2">
                    <button
                      onClick={() => setAddingEpicId(epic.id)}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600"
                    >
                      <Plus size={13} /> Add task
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}

      {editingTask && (
        <TaskModal epicId={editingTask.epicId} task={editingTask.task} onClose={() => setEditingTask(null)} />
      )}
      {addingEpicId && (
        <TaskModal epicId={addingEpicId} onClose={() => setAddingEpicId(null)} />
      )}
    </div>
  );
}
