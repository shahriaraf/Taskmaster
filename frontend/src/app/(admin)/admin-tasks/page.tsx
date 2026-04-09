'use client';
import { useEffect, useState, useCallback } from 'react';
import { tasksApi } from '@/lib/api';
import { Task } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import TaskForm from '@/components/TaskForm';
import ConfirmDialog from '@/components/ConfirmDialog';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    tasksApi.getAll().then((r) => setTasks(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete() {
    if (!deleteTask) return;
    setDeleting(true);
    try {
      await tasksApi.delete(deleteTask.id);
      toast.success('Task deleted');
      setDeleteTask(null);
      load();
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  }

  const filtered = tasks.filter((t) => {
    const matchSearch = !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.assignedUser?.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Tasks</h1>
          <p className="text-surface-500 text-sm mt-1">{tasks.length} total tasks</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditTask(null); setShowForm(true); }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Task
        </button>
      </div>

      <div className="flex gap-3 mb-5">
        <input className="input max-w-xs" placeholder="Search tasks or assignee…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-[160px]" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-50 border-b border-surface-200">
            <tr>
              {['Title', 'Assignee', 'Status', 'Created', 'Updated', 'Actions'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12">
                <div className="inline-block w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-surface-400">
                {search || filterStatus ? 'No matching tasks' : 'No tasks yet — create one!'}
              </td></tr>
            ) : filtered.map((task) => (
              <tr key={task.id} className="hover:bg-surface-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-surface-900">{task.title}</p>
                  {task.description && <p className="text-xs text-surface-400 mt-0.5 line-clamp-1">{task.description}</p>}
                </td>
                <td className="px-4 py-3">
                  {task.assignedUser ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
                        {task.assignedUser.name[0]}
                      </div>
                      <span className="text-surface-700">{task.assignedUser.name}</span>
                    </div>
                  ) : (
                    <span className="text-surface-400 italic">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                <td className="px-4 py-3 text-surface-400 text-xs">{format(new Date(task.createdAt), 'MMM d, yyyy')}</td>
                <td className="px-4 py-3 text-surface-400 text-xs">{format(new Date(task.updatedAt), 'MMM d, HH:mm')}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="btn-ghost py-1 px-2 text-xs" onClick={() => { setEditTask(task); setShowForm(true); }}>Edit</button>
                    <button className="btn py-1 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => setDeleteTask(task)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <TaskForm
          task={editTask}
          onClose={() => { setShowForm(false); setEditTask(null); }}
          onSaved={() => { setShowForm(false); setEditTask(null); load(); }}
        />
      )}
      {deleteTask && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${deleteTask.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTask(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
