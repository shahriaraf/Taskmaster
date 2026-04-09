'use client';
import React, { useEffect, useState } from 'react';
import { tasksApi, auditApi } from '@/lib/api';
import { Task, AuditLog } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import { formatDistanceToNow } from 'date-fns';

const actionColors: Record<string, string> = {
  TASK_CREATED:       'bg-green-100 text-green-700',
  TASK_UPDATED:       'bg-blue-100 text-blue-700',
  TASK_DELETED:       'bg-red-100 text-red-700',
  STATUS_CHANGED:     'bg-amber-100 text-amber-700',
  ASSIGNMENT_CHANGED: 'bg-purple-100 text-purple-700',
};

export default function AdminDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([tasksApi.getAll(), auditApi.getAll(1, 5)]).then(([t, l]) => {
      setTasks(t.data);
      setLogs(l.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'PENDING').length,
    processing: tasks.filter((t) => t.status === 'PROCESSING').length,
    done: tasks.filter((t) => t.status === 'DONE').length,
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-900">Admin Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Overview of all tasks and recent activity</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Tasks', value: stats.total, color: 'text-surface-900' },
          { label: 'Pending',     value: stats.pending,    color: 'text-amber-700' },
          { label: 'Processing',  value: stats.processing, color: 'text-blue-700' },
          { label: 'Done',        value: stats.done,       color: 'text-green-700' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider">{s.label}</p>
            <p className={`text-3xl font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="px-5 py-4 border-b border-surface-100">
            <h2 className="font-semibold text-surface-900 text-sm">Recent Tasks</h2>
          </div>
          <div className="divide-y divide-surface-100">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="px-5 py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-surface-800 truncate">{task.title}</p>
                  <p className="text-xs text-surface-400">{task.assignedUser?.name ?? 'Unassigned'}</p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
            {tasks.length === 0 && <p className="px-5 py-6 text-sm text-surface-400 text-center">No tasks yet</p>}
          </div>
        </div>
        <div className="card">
          <div className="px-5 py-4 border-b border-surface-100">
            <h2 className="font-semibold text-surface-900 text-sm">Recent Activity</h2>
          </div>
          <div className="divide-y divide-surface-100">
            {logs.map((log) => (
              <div key={log.id} className="px-5 py-3">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`badge text-xs ${actionColors[log.action] ?? 'bg-surface-100 text-surface-600'}`}>
                    {log.action.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-surface-400">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-surface-600">
                  <span className="font-medium">{log.actorName}</span>{' → '}{log.taskTitle ?? 'unknown task'}
                </p>
              </div>
            ))}
            {logs.length === 0 && <p className="px-5 py-6 text-sm text-surface-400 text-center">No activity yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
