import { useState } from 'react';
import { Pencil, Trash2, Lock, CalendarDays } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getTaskColor, COLOR_CLASSES, PRIORITY_CLASSES } from '../../utils/taskStatus';
import TaskModal from '../shared/TaskModal';

export default function TaskCard({ task, epicId }) {
  const { activeProject, dispatch } = useApp();
  const [editing, setEditing] = useState(false);

  const color = getTaskColor(task);
  const cls = COLOR_CLASSES[color];

  // Is this task blocked by an incomplete task?
  const allTasks = (activeProject?.epics ?? []).flatMap(e => e.tasks);
  const isBlocked = task.blockedBy.some(bid => {
    const blocker = allTasks.find(t => t.id === bid);
    return blocker && blocker.status !== 'complete';
  });

  function deleteTask() {
    dispatch({ type: 'DELETE_TASK', projectId: activeProject.id, epicId, taskId: task.id });
  }

  return (
    <>
      <div className={`border-l-4 rounded-lg p-3 shadow-sm ${cls.card} ${isBlocked ? 'opacity-60' : ''}`}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-gray-800 leading-snug flex-1">{task.title}</p>
          <div className="flex gap-1 shrink-0">
            {isBlocked && <Lock size={13} className="text-gray-400 mt-0.5" />}
            <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-indigo-600"><Pencil size={13} /></button>
            <button onClick={deleteTask} className="text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
          </div>
        </div>

        {task.description && (
          <p className="text-xs text-gray-500 mt-1 leading-snug line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${PRIORITY_CLASSES[task.priority]}`}>
            {task.priority}
          </span>
          {task.dueDate && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <CalendarDays size={11} />
              {task.dueDate}
            </span>
          )}
        </div>
      </div>
      {editing && <TaskModal epicId={epicId} task={task} onClose={() => setEditing(false)} />}
    </>
  );
}
