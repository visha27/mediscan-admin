export function formatDate(dateString: string | undefined): string {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string | undefined): string {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function getStatusColor(status: string): string {
  const normalized = status ? status.toLowerCase() : '';
  switch (normalized) {
    case 'genuine':
    case 'active':
    case 'valid':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'suspicious':
    case 'warning':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'recalled':
    case 'expired':
    case 'rejected':
    case 'critical':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'pending':
    case 'info':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function formatStatus(status: string): { label: string; colorClass: string } {
  if (!status) return { label: 'Unknown', colorClass: getStatusColor('') };
  const label = status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
  const colorClass = getStatusColor(status);
  return { label, colorClass };
}
