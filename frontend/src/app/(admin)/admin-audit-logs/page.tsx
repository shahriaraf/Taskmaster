'use client';
import { useEffect, useState, useCallback } from 'react';
import { auditApi } from '@/lib/api';
import { AuditLog, AuditAction } from '@/types';
import { format } from 'date-fns';

const actionMeta: Record<AuditAction, { label: string; cls: string }> = {
  TASK_CREATED:       { label: 'Created',    cls: 'bg-green-100 text-green-700' },
  TASK_UPDATED:       { label: 'Updated',    cls: 'bg-blue-100 text-blue-700' },
  TASK_DELETED:       { label: 'Deleted',    cls: 'bg-red-100 text-red-700' },
  STATUS_CHANGED:     { label: 'Status',     cls: 'bg-amber-100 text-amber-700' },
  ASSIGNMENT_CHANGED: { label: 'Reassigned', cls: 'bg-purple-100 text-purple-700' },
};

function SnapshotCell({ data }: { data: Record<string, any> | null }) {
  if (!data) return <span className="text-surface-400 italic">—</span>;
  return (
    <pre className="text-xs bg-surface-50 border border-surface-200 rounded p-2 max-w-xs overflow-auto max-h-24 font-mono">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const limit = 20;

  const load = useCallback(() => {
    setLoading(true);
    auditApi.getAll(page, limit)
      .then((r) => { setLogs(r.data.data); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Audit Logs</h1>
        <p className="text-surface-500 text-sm mt-1">{total} total entries — complete action history</p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-50 border-b border-surface-200">
            <tr>
              {['Timestamp', 'Actor', 'Action', 'Task', 'Details', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12">
                <div className="inline-block w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-surface-400">No audit logs yet</td></tr>
            ) : logs.map((log) => {
              const meta = actionMeta[log.action];
              const isExpanded = expandedId === log.id;
              return (
                <>
                  <tr key={log.id} className="hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-surface-500 whitespace-nowrap font-mono">
                      {format(new Date(log.createdAt), 'MM/dd HH:mm:ss')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
                          {log.actorName[0]}
                        </div>
                        <span className="text-surface-700 font-medium">{log.actorName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${meta?.cls ?? 'bg-surface-100 text-surface-600'}`}>
                        {meta?.label ?? log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-surface-700 max-w-[180px] truncate">
                      {log.taskTitle ?? <span className="text-surface-400 italic">deleted</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-500 max-w-[200px]">
                      {log.action === 'STATUS_CHANGED' && log.before && log.after && (
                        <span>{log.before.status} → {log.after.status}</span>
                      )}
                      {log.action === 'ASSIGNMENT_CHANGED' && log.before && log.after && (
                        <span>{log.before.assignedUserName ?? 'none'} → {log.after.assignedUserName ?? 'none'}</span>
                      )}
                      {log.action === 'TASK_CREATED' && <span className="text-green-600">New task created</span>}
                      {log.action === 'TASK_DELETED' && <span className="text-red-600">Task removed</span>}
                      {log.action === 'TASK_UPDATED' && <span className="text-blue-600">Fields updated</span>}
                    </td>
                    <td className="px-4 py-3">
                      <button className="btn-ghost py-1 px-2 text-xs" onClick={() => setExpandedId(isExpanded ? null : log.id)}>
                        {isExpanded ? 'Hide' : 'Raw'}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${log.id}-exp`} className="bg-surface-50">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-surface-500 uppercase mb-1">Before</p>
                            <SnapshotCell data={log.before} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-surface-500 uppercase mb-1">After</p>
                            <SnapshotCell data={log.after} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-surface-200 flex items-center justify-between">
            <span className="text-xs text-surface-500">Page {page} of {totalPages} ({total} entries)</span>
            <div className="flex gap-2">
              <button className="btn-secondary py-1 px-3 text-xs" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
              <button className="btn-secondary py-1 px-3 text-xs" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
