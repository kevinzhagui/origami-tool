import { nanoid } from '../context/AppContext';

// Export a project to standardized markdown
export function exportToMarkdown(project) {
  const lines = [];
  lines.push(`# Project: ${project.name}`);
  lines.push('');
  lines.push('## Meta');
  if (project.dueDate) lines.push(`- Due: ${project.dueDate}`);
  if (project.description) lines.push(`- Description: ${project.description}`);
  lines.push('');

  for (const epic of project.epics) {
    lines.push(`## Epic: ${epic.name}`);
    if (epic.description) lines.push(`> ${epic.description}`);
    lines.push('');
    for (const task of epic.tasks) {
      let line = `- [${task.status === 'complete' ? 'x' : ' '}] ${task.title}`;
      const meta = [];
      if (task.priority) meta.push(`priority:${task.priority}`);
      if (task.dueDate) meta.push(`due:${task.dueDate}`);
      if (task.status && task.status !== 'not-started') meta.push(`status:${task.status}`);
      if (meta.length) line += ` | ${meta.join(' | ')}`;
      lines.push(line);
      if (task.description) lines.push(`  > ${task.description}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

// Parse standardized markdown into a project object
export function importFromMarkdown(text) {
  const lines = text.split('\n');
  const project = { id: nanoid(), name: '', description: '', dueDate: '', epics: [] };
  let currentEpic = null;
  let lastTask = null;

  for (const raw of lines) {
    const line = raw.trimEnd();

    // Project title
    if (line.startsWith('# Project:')) {
      project.name = line.replace('# Project:', '').trim();
      continue;
    }

    // Meta block
    if (line.startsWith('- Due:')) {
      project.dueDate = line.replace('- Due:', '').trim();
      continue;
    }
    if (line.startsWith('- Description:')) {
      project.description = line.replace('- Description:', '').trim();
      continue;
    }

    // Epic heading
    if (line.startsWith('## Epic:')) {
      currentEpic = { id: nanoid(), name: line.replace('## Epic:', '').trim(), description: '', tasks: [] };
      project.epics.push(currentEpic);
      lastTask = null;
      continue;
    }

    // Epic description (blockquote after epic heading, before any task)
    if (line.startsWith('>') && currentEpic && lastTask === null) {
      currentEpic.description = line.replace(/^>\s*/, '').trim();
      continue;
    }

    // Task line: - [ ] or - [x]
    const taskMatch = line.match(/^- \[( |x)\] (.+)/);
    if (taskMatch && currentEpic) {
      const done = taskMatch[1] === 'x';
      const rest = taskMatch[2];
      const parts = rest.split('|').map(p => p.trim());
      const title = parts[0];
      const task = {
        id: nanoid(),
        title,
        description: '',
        status: done ? 'complete' : 'not-started',
        priority: 'medium',
        dueDate: '',
        blockedBy: [],
      };
      for (let i = 1; i < parts.length; i++) {
        const [k, v] = parts[i].split(':').map(s => s.trim());
        if (k === 'priority') task.priority = v;
        if (k === 'due') task.dueDate = v;
        if (k === 'status') task.status = v;
      }
      currentEpic.tasks.push(task);
      lastTask = task;
      continue;
    }

    // Task description (indented blockquote)
    if (line.startsWith('  >') && lastTask) {
      lastTask.description = line.replace(/^\s*>\s*/, '').trim();
      continue;
    }
  }

  return project;
}
