'use client';
import { useEffect, useState, useCallback } from 'react';
import { tasksApi } from '@/lib/api';
import { Task, TaskStatus } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const statusOptions: TaskStatus[] = ['PENDING', 'PROCESSING', 'DONE'];

export default function UserTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    tasksApi.getMy().then((r) => setTasks(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleStatusChange(task: Task, newStatus: TaskStatus) {
    if (newStatus === task.status) return;
    setUpdating(task.id);
    try {
      await tasksApi.updateStatus(task.id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
    }
  }

  const filtered = tasks.filter((t) => !filterStatus || t.status === filterStatus);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">My Tasks</h1>
          <p className="text-surface-500 text-sm mt-1">{tasks.length} tasks assigned to you</p>
        </div>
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
              {['Title', 'Description', 'Status', 'Created', 'Last Updated'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12">
                <div className="inline-block w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-surface-400">
                {filterStatus ? 'No tasks with this status' : 'No tasks assigned to you yet'}
              </td></tr>
            ) : filtered.map((task) => (
              <tr key={task.id} className="hover:bg-surface-50 transition-colors">
                <td className="px-4 py-3 font-medium text-surface-900 max-w-[200px]">{task.title}</td>
                <td className="px-4 py-3 text-surface-500 max-w-[240px]">
                  <span className="line-clamp-2 text-xs">
                    {task.description || <span className="italic text-surface-300">No description</span>}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={task.status} />
                    <select
                      className="text-xs border border-surface-300 rounded-md px-2 py-1 bg-white text-surface-700 focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      value={task.status}
                      disabled={updating === task.id}
                      onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                    >
                      {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {updating === task.id && (
                      <div className="w-3.5 h-3.5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-surface-400 text-xs whitespace-nowrap">{format(new Date(task.createdAt), 'MMM d, yyyy')}</td>
                <td className="px-4 py-3 text-surface-400 text-xs whitespace-nowrap">{format(new Date(task.updatedAt), 'MMM d, HH:mm')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
