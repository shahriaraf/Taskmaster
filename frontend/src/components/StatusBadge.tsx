import { TaskStatus } from '@/types';

const map: Record<TaskStatus, { cls: string; label: string }> = {
  PENDING:    { cls: 'badge-pending',    label: 'Pending' },
  PROCESSING: { cls: 'badge-processing', label: 'Processing' },
  DONE:       { cls: 'badge-done',       label: 'Done' },
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  const { cls, label } = map[status] ?? { cls: 'badge', label: status };
  return <span className={cls}>{label}</span>;
}
