import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/shared/Sidebar';
import FilterBar from './components/shared/FilterBar';
import BoardView from './components/board/BoardView';
import ListView from './components/list/ListView';
import ProjectWizard from './components/wizard/ProjectWizard';

function Main() {
  const { activeProject } = useApp();
  const [showWizard, setShowWizard] = useState(false);
  const [view, setView] = useState('board');
  const [filters, setFilters] = useState({ priority: 'all', search: '' });

  if (showWizard) {
    return <ProjectWizard onDone={() => setShowWizard(false)} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar onNewProject={() => setShowWizard(true)} />

      <main className="flex-1 flex flex-col min-w-0">
        {activeProject ? (
          <>
            <div className="bg-white border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800 text-lg">{activeProject.name}</h2>
              {activeProject.description && (
                <p className="text-sm text-gray-500 mt-0.5">{activeProject.description}</p>
              )}
              {activeProject.dueDate && (
                <p className="text-xs text-gray-400 mt-1">Target: {activeProject.dueDate}</p>
              )}
            </div>

            <div className="px-6 py-3 border-b border-gray-100 bg-white">
              <FilterBar view={view} setView={setView} filters={filters} setFilters={setFilters} />
            </div>

            <div className="flex-1 p-6">
              {view === 'board'
                ? <BoardView filters={filters} />
                : <ListView filters={filters} />
              }
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
              <span className="text-3xl">📋</span>
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">No project selected</h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs">
              Create a new project to get started, or select one from the sidebar.
            </p>
            <button
              onClick={() => setShowWizard(true)}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700"
            >
              Create your first project
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}
