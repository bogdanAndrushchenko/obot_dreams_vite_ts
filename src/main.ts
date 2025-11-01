import './style.css'
import { listTasks, createTask, deleteTask } from "./tasksApi";

const tasksListEl = document.getElementById('tasks-list') as HTMLUListElement | null;
const form = document.getElementById('task-form') as HTMLFormElement | null;

function escapeHtml(s: string | undefined) {
  if (!s) return '';
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

async function renderTasks() {
  if (!tasksListEl) return;
  tasksListEl.innerHTML = '<li>Loading tasks…</li>';
  try {
    const tasks = await listTasks();
    if (!tasks || tasks.length === 0) {
      tasksListEl.innerHTML = '<li>No tasks yet</li>';
      return;
    }
    tasksListEl.innerHTML = '';
    tasks.forEach(t => {
      const li = document.createElement('li');
      li.style.border = '1px solid #e6e6e6';
      li.style.padding = '8px';
      li.style.marginBottom = '8px';
      li.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:start;">
          <div>
            <strong>${escapeHtml(t.title)}</strong>
            <div style="color:#444;">${t.description ? escapeHtml(t.description) : ''}</div>
          </div>
          <div style="text-align:right; font-size:12px; color:#666;">
            <div>${escapeHtml(t.status || 'todo')} / ${escapeHtml(t.priority || 'medium')}</div>
            ${t.deadline ? `<div>Deadline: ${escapeHtml(typeof t.deadline === 'string' ? t.deadline : String(t.deadline))}</div>` : ''}
            <div>Created: ${t.createdAt ? new Date(String(t.createdAt)).toLocaleString() : '-'}</div>
            <div style="margin-top:8px;"><button class="delete-btn" data-id="${escapeHtml(String(t.id))}" type="button">Delete</button></div>
          </div>
        </div>
      `;
      tasksListEl.appendChild(li);

      const delBtn = li.querySelector('button.delete-btn') as HTMLButtonElement | null;
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          const id = delBtn.dataset.id;
          if (!id) return;
          if (!confirm('Delete this task?')) return;
          try {
            await deleteTask(Number(id));
            await renderTasks();
          } catch (err) {
            console.error(err);
            alert('Failed to delete task. See console for details.');
          }
        });
      }
    });
  } catch (err) {
    tasksListEl.innerHTML = '<li>Error loading tasks</li>';
    console.error(err);
  }
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = (fd.get('title') as string || '').trim();
    if (!title) { alert('Title is required'); return; }
    const description = (fd.get('description') as string || '').trim();
    const status = (fd.get('status') as string) || 'todo';
    const priority = (fd.get('priority') as string) || 'medium';
    const deadlineVal = (fd.get('deadline') as string) || undefined;

    const payload: any = { title, description, status, priority };
    if (deadlineVal) payload.deadline = deadlineVal;

    try {
      await createTask(payload);
      form.reset();
      await renderTasks();
    } catch (err) {
      console.error(err);
      alert('Failed to create task. See console for details.');
    }
  });
}

renderTasks();
