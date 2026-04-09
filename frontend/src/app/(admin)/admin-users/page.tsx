'use client';
import { useEffect, useState } from 'react';
import { usersApi } from '@/lib/api';
import { User } from '@/types';
import { format } from 'date-fns';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.getAll().then((r) => setUsers(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Users</h1>
        <p className="text-surface-500 text-sm mt-1">{users.length} registered users</p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-50 border-b border-surface-200">
            <tr>
              {['User', 'Email', 'Role', 'Joined'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {loading ? (
              <tr><td colSpan={4} className="text-center py-12">
                <div className="inline-block w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </td></tr>
            ) : users.map((user) => (
              <tr key={user.id} className="hover:bg-surface-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shrink-0">
                      {user.name[0]}
                    </div>
                    <span className="font-medium text-surface-900">{user.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-surface-600">{user.email}</td>
                <td className="px-4 py-3">
                  <span className={user.role === 'admin' ? 'badge-admin' : 'badge-user'}>{user.role}</span>
                </td>
                <td className="px-4 py-3 text-surface-400 text-xs">{format(new Date(user.createdAt), 'MMM d, yyyy')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
