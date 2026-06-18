import { useState } from 'react';
import { FolderOpen, Plus, Trash2, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportToMarkdown } from '../../utils/markdown';

export default function Sidebar({ onNewProject }) {
  const { state, dispatch, activeProject } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(null);

  function handleExport(project) {
    const md = exportToMarkdown(project);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDelete(projectId) {
    dispatch({ type: 'DELETE_PROJECT', id: projectId });
    setConfirmDelete(null);
  }

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-gray-100 min-h-screen flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100">
        <h1 className="font-bold text-indigo-700 text-lg tracking-tight">TaskBoard</h1>
        <p className="text-xs text-gray-400 mt-0.5">Personal project manager</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-2 mb-2">Projects</p>
        {state.projects.length === 0 && (
          <p className="text-xs text-gray-400 px-2">No projects yet.</p>
        )}
        {state.projects.map(project => (
          <div
            key={project.id}
            className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors ${
              activeProject?.id === project.id
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => dispatch({ type: 'SET_ACTIVE_PROJECT', id: project.id })}
          >
            <FolderOpen size={15} className="shrink-0" />
            <span className="text-sm font-medium truncate flex-1">{project.name}</span>
            <div className="hidden group-hover:flex gap-1">
              <button
                onClick={e => { e.stopPropagation(); handleExport(project); }}
                title="Export as Markdown"
                className="text-gray-400 hover:text-indigo-600 p-0.5"
              ><Download size={13} /></button>
              <button
                onClick={e => { e.stopPropagation(); setConfirmDelete(project.id); }}
                title="Delete project"
                className="text-gray-400 hover:text-red-500 p-0.5"
              ><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={onNewProject}
          className="flex items-center gap-2 w-full px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus size={15} /> New Project
        </button>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full">
            <p className="font-semibold text-gray-800 mb-2">Delete project?</p>
            <p className="text-sm text-gray-500 mb-4">This will permanently delete the project and all its tasks.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
