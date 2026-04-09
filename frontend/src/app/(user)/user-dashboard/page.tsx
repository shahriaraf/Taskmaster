'use client';
import { useEffect, useState } from 'react';
import { tasksApi } from '@/lib/api';
import { Task } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import { getUser } from '@/lib/auth';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

export default function UserDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    tasksApi.getMy().then((r) => setTasks(r.data)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'PENDING').length,
    processing: tasks.filter((t) => t.status === 'PROCESSING').length,
    done: tasks.filter((t) => t.status === 'DONE').length,
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-900">Welcome, {user?.name} 👋</h1>
        <p className="text-surface-500 text-sm mt-1">Here's a summary of your assigned work</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Assigned',   value: stats.total,      color: 'text-surface-900' },
          { label: 'Pending',    value: stats.pending,    color: 'text-amber-600' },
          { label: 'Processing', value: stats.processing, color: 'text-blue-600' },
          { label: 'Done',       value: stats.done,       color: 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider">{s.label}</p>
            <p className={`text-3xl font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <h2 className="font-semibold text-surface-900 text-sm">My Tasks</h2>
          <Link href="/user-tasks" className="text-xs text-brand-600 hover:text-brand-700 font-medium">View all →</Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-surface-400 text-sm">No tasks assigned to you yet</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-100">
            {tasks.slice(0, 6).map((task) => (
              <div key={task.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-surface-800">{task.title}</p>
                  {task.description && <p className="text-xs text-surface-400 mt-0.5 line-clamp-1">{task.description}</p>}
                  <p className="text-xs text-surface-400 mt-1">
                    Updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
