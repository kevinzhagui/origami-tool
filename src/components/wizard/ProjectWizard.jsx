import { useState } from 'react';
import { useApp, nanoid } from '../../context/AppContext';
import { importFromMarkdown } from '../../utils/markdown';
import { Upload, Plus, Trash2, ChevronRight, ChevronLeft, FolderOpen, CheckCircle2, FileText, LayoutList } from 'lucide-react';

const EMPTY_TASK = () => ({ id: nanoid(), title: '', description: '', status: 'not-started', priority: 'medium', dueDate: '', blockedBy: [] });
const EMPTY_EPIC = () => ({ id: nanoid(), name: '', description: '', tasks: [EMPTY_TASK()] });

export default function ProjectWizard({ onDone }) {
  const { dispatch } = useApp();
  const [step, setStep] = useState(1);
  const [project, setProject] = useState({ name: '', description: '', dueDate: '' });
  const [epics, setEpics] = useState([EMPTY_EPIC()]);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(null); // { name, epicCount, taskCount }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = importFromMarkdown(ev.target.result);
        if (!parsed.name) {
          setImportError('Could not parse project name. Check that the file starts with "# Project: <name>".');
          return;
        }
        const epicCount = parsed.epics.length;
        const taskCount = parsed.epics.reduce((sum, ep) => sum + ep.tasks.length, 0);
        dispatch({ type: 'ADD_PROJECT', project: parsed });
        dispatch({ type: 'SET_ACTIVE_PROJECT', id: parsed.id });
        setImportSuccess({ name: parsed.name, epicCount, taskCount });
      } catch {
        setImportError('Failed to parse file. Ensure it uses the standard format.');
      }
    };
    reader.readAsText(file);
  }

  function addEpic() {
    setEpics(prev => [...prev, EMPTY_EPIC()]);
  }

  function removeEpic(epicId) {
    setEpics(prev => prev.filter(e => e.id !== epicId));
  }

  function updateEpic(epicId, field, value) {
    setEpics(prev => prev.map(e => e.id === epicId ? { ...e, [field]: value } : e));
  }

  function addTask(epicId) {
    setEpics(prev => prev.map(e =>
      e.id === epicId ? { ...e, tasks: [...e.tasks, EMPTY_TASK()] } : e
    ));
  }

  function removeTask(epicId, taskId) {
    setEpics(prev => prev.map(e =>
      e.id === epicId ? { ...e, tasks: e.tasks.filter(t => t.id !== taskId) } : e
    ));
  }

  function updateTask(epicId, taskId, field, value) {
    setEpics(prev => prev.map(e =>
      e.id === epicId
        ? { ...e, tasks: e.tasks.map(t => t.id === taskId ? { ...t, [field]: value } : t) }
        : e
    ));
  }

  function handleCreate() {
    const newProject = {
      id: nanoid(),
      name: project.name.trim(),
      description: project.description.trim(),
      dueDate: project.dueDate,
      epics: epics.map(e => ({
        ...e,
        name: e.name.trim(),
        tasks: e.tasks.filter(t => t.title.trim()),
      })).filter(e => e.name),
    };
    dispatch({ type: 'ADD_PROJECT', project: newProject });
    dispatch({ type: 'SET_ACTIVE_PROJECT', id: newProject.id });
    onDone();
  }

  const canNext1 = project.name.trim().length > 0;
  const canNext2 = epics.some(e => e.name.trim());

  // ── Import success screen ──────────────────────────────────────────────────
  if (importSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-md text-center p-10">
          <div className="flex justify-center mb-4">
            <CheckCircle2 size={56} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-1">Project imported!</h2>
          <p className="text-gray-500 text-sm mb-6">Your project was successfully loaded from the markdown file.</p>

          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3 mb-8">
            <div className="flex items-start gap-3">
              <FolderOpen size={16} className="text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Project</p>
                <p className="text-sm font-semibold text-gray-800">{importSuccess.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LayoutList size={16} className="text-indigo-500 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Epics</p>
                <p className="text-sm font-semibold text-gray-800">{importSuccess.epicCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FileText size={16} className="text-indigo-500 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Tasks</p>
                <p className="text-sm font-semibold text-gray-800">{importSuccess.taskCount}</p>
              </div>
            </div>
          </div>

          <button
            onClick={onDone}
            className="w-full px-5 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            View Project
          </button>
        </div>
      </div>
    );
  }

  // ── Wizard steps ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl">
        {/* Header */}
        <div className="bg-indigo-600 rounded-t-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-1">
            <FolderOpen size={24} />
            <h1 className="text-xl font-bold">New Project</h1>
          </div>
          <div className="flex gap-2 mt-4">
            {[1, 2, 3].map(n => (
              <div key={n} className={`h-1.5 rounded-full flex-1 transition-all ${step >= n ? 'bg-white' : 'bg-indigo-400'}`} />
            ))}
          </div>
          <p className="text-indigo-200 text-sm mt-2">
            Step {step} of 3 — {step === 1 ? 'Project Details' : step === 2 ? 'Add Epics' : 'Add Tasks'}
          </p>
        </div>

        <div className="p-6">
          {/* Import option */}
          {step === 1 && (
            <div className="mb-6">
              <label className="flex items-center gap-3 w-full border-2 border-dashed border-indigo-300 rounded-xl p-4 cursor-pointer hover:bg-indigo-50 transition-colors">
                <Upload size={20} className="text-indigo-500 shrink-0" />
                <div>
                  <p className="font-medium text-indigo-700 text-sm">Import from Markdown file</p>
                  <p className="text-xs text-gray-500">Or fill in the form below to create manually</p>
                </div>
                <input type="file" accept=".md" className="hidden" onChange={handleImport} />
              </label>
              {importError && (
                <div className="mt-2 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <span className="text-red-500 text-xs mt-0.5">✕</span>
                  <p className="text-red-600 text-xs">{importError}</p>
                </div>
              )}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 uppercase tracking-wide">or create manually</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
            </div>
          )}

          {/* Step 1: Project Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Sitecore XM Cloud — Cascade Regional Health"
                  value={project.name}
                  onChange={e => setProject(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  rows={3}
                  placeholder="Brief description of the project..."
                  value={project.description}
                  onChange={e => setProject(p => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Due Date</label>
                <input
                  type="date"
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={project.dueDate}
                  onChange={e => setProject(p => ({ ...p, dueDate: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* Step 2: Epics */}
          {step === 2 && (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
              {epics.map((epic, idx) => (
                <div key={epic.id} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">Epic {idx + 1}</span>
                    {epics.length > 1 && (
                      <button onClick={() => removeEpic(epic.id)} className="ml-auto text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <input
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Epic name, e.g. Sprint 0 — Discovery & Setup"
                    value={epic.name}
                    onChange={e => updateEpic(epic.id, 'name', e.target.value)}
                  />
                  <input
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Short description (optional)"
                    value={epic.description}
                    onChange={e => updateEpic(epic.id, 'description', e.target.value)}
                  />
                </div>
              ))}
              <button
                onClick={addEpic}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <Plus size={16} /> Add another epic
              </button>
            </div>
          )}

          {/* Step 3: Tasks */}
          {step === 3 && (
            <div className="space-y-6 max-h-96 overflow-y-auto pr-1">
              {epics.filter(e => e.name.trim()).map(epic => (
                <div key={epic.id}>
                  <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
                    {epic.name}
                  </h3>
                  <div className="space-y-3 pl-4">
                    {epic.tasks.map(task => (
                      <div key={task.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                        <div className="flex gap-2 mb-2">
                          <input
                            className="flex-1 border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Task title"
                            value={task.title}
                            onChange={e => updateTask(epic.id, task.id, 'title', e.target.value)}
                          />
                          {epic.tasks.length > 1 && (
                            <button onClick={() => removeTask(epic.id, task.id)} className="text-gray-400 hover:text-red-500">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <select
                            className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={task.priority}
                            onChange={e => updateTask(epic.id, task.id, 'priority', e.target.value)}
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                          <input
                            type="date"
                            className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={task.dueDate}
                            onChange={e => updateTask(epic.id, task.id, 'dueDate', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => addTask(epic.id)}
                      className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      <Plus size={13} /> Add task
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
            {step > 1 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
              >
                <ChevronLeft size={16} /> Back
              </button>
            ) : <div />}

            {step < 3 ? (
              <button
                disabled={step === 1 ? !canNext1 : !canNext2}
                onClick={() => setStep(s => s + 1)}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleCreate}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                Create Project
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
