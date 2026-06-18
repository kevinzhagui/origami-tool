const KEY = 'taskboard_projects';

export function loadProjects() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects) {
  localStorage.setItem(KEY, JSON.stringify(projects));
}
