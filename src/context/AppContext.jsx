import { createContext, useContext, useReducer, useEffect } from 'react';
import { loadProjects, saveProjects } from '../utils/storage';

export function nanoid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

const AppContext = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.project] };

    case 'UPDATE_PROJECT': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.project.id ? action.project : p
        ),
      };
    }

    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(p => p.id !== action.id),
        activeProjectId:
          state.activeProjectId === action.id ? null : state.activeProjectId,
      };

    case 'SET_ACTIVE_PROJECT':
      return { ...state, activeProjectId: action.id };

    case 'ADD_EPIC': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? { ...p, epics: [...p.epics, action.epic] }
            : p
        ),
      };
    }

    case 'UPDATE_EPIC': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? {
                ...p,
                epics: p.epics.map(e =>
                  e.id === action.epic.id ? action.epic : e
                ),
              }
            : p
        ),
      };
    }

    case 'DELETE_EPIC': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? { ...p, epics: p.epics.filter(e => e.id !== action.epicId) }
            : p
        ),
      };
    }

    case 'ADD_TASK': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? {
                ...p,
                epics: p.epics.map(e =>
                  e.id === action.epicId
                    ? { ...e, tasks: [...e.tasks, action.task] }
                    : e
                ),
              }
            : p
        ),
      };
    }

    case 'UPDATE_TASK': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? {
                ...p,
                epics: p.epics.map(e =>
                  e.id === action.epicId
                    ? {
                        ...e,
                        tasks: e.tasks.map(t =>
                          t.id === action.task.id ? action.task : t
                        ),
                      }
                    : e
                ),
              }
            : p
        ),
      };
    }

    case 'DELETE_TASK': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.projectId
            ? {
                ...p,
                epics: p.epics.map(e =>
                  e.id === action.epicId
                    ? { ...e, tasks: e.tasks.filter(t => t.id !== action.taskId) }
                    : e
                ),
              }
            : p
        ),
      };
    }

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => ({
    projects: loadProjects(),
    activeProjectId: null,
  }));

  useEffect(() => {
    saveProjects(state.projects);
  }, [state.projects]);

  const activeProject = state.projects.find(p => p.id === state.activeProjectId) || null;

  return (
    <AppContext.Provider value={{ state, dispatch, activeProject }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
