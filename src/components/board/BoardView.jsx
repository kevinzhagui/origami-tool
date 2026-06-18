import { useState } from 'react';
import { Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TaskCard from './TaskCard';
import TaskModal from '../shared/TaskModal';

const COLUMNS = [
  { status: 'not-started', label: 'Not Started', color: 'bg-red-500' },
  { status: 'in-progress', label: 'In Progress', color: 'bg-yellow-500' },
  { status: 'complete', label: 'Complete', color: 'bg-green-500' },
];

export default function BoardView({ filters }) {
  const { activeProject } = useApp();
  const [addingTask, setAddingTask] = useState(null); // { epicId }
  const [collapsedEpics, setCollapsedEpics] = useState({});

  if (!activeProject) return null;

  const { priority, search } = filters;

  function toggleEpic(epicId) {
    setCollapsedEpics(prev => ({ ...prev, [epicId]: !prev[epicId] }));
  }

  function filterTask(task) {
    if (priority !== 'all' && task.priority !== priority) return false;
    if (search && !task.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }

  return (
    <div className="space-y-8 pb-8">
      {activeProject.epics.map(epic => {
        const collapsed = collapsedEpics[epic.id];
        const epicTasks = epic.tasks.filter(filterTask);

        return (
          <div key={epic.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Epic header */}
            <button
              onClick={() => toggleEpic(epic.id)}
              className="w-full flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors text-left"
            >
              {collapsed ? <ChevronRight size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              <span className="font-semibold text-gray-800">{epic.name}</span>
              {epic.description && <span className="text-xs text-gray-400 hidden md:block">— {epic.description}</span>}
              <span className="ml-auto text-xs text-gray-400">{epicTasks.length} task{epicTasks.length !== 1 ? 's' : ''}</span>
            </button>

            {!collapsed && (
              <div className="grid grid-cols-3 gap-0 border-t border-gray-100">
                {COLUMNS.map(col => {
                  const colTasks = epicTasks.filter(t => t.status === col.status);
                  return (
                    <div key={col.status} className="border-r last:border-r-0 border-gray-100">
                      <div className={`flex items-center gap-2 px-4 py-2 ${col.color} bg-opacity-10`}>
                        <span className={`w-2 h-2 rounded-full ${col.color}`} />
                        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{col.label}</span>
                        <span className="ml-auto text-xs text-gray-400">{colTasks.length}</span>
                      </div>
                      <div className="p-3 space-y-2 min-h-[80px]">
                        {colTasks.map(task => (
                          <TaskCard key={task.id} task={task} epicId={epic.id} />
                        ))}
                        <button
                          onClick={() => setAddingTask({ epicId: epic.id })}
                          className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 w-full mt-1 py-1"
                        >
                          <Plus size={13} /> Add task
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {addingTask && (
        <TaskModal epicId={addingTask.epicId} onClose={() => setAddingTask(null)} />
      )}
    </div>
  );
}
