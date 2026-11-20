import React, { useEffect, useState } from 'react';
import {
  Pill,
  Package,
  Scan,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  RefreshCw,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { statsApi } from '../../services/endpoints/stats';
import { Stats, BackendStatsData } from '../../types';
import { StatCard } from './StatCard';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatDateTime } from '../../utils/formatters';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [rawStats, setRawStats] = useState<BackendStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await statsApi.getStats();
      setStats(data.stats);
      setRawStats(data.raw);
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Spinner size="lg" />
        <p className="text-sm text-slate-500">Loading system overview...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-lg mx-auto my-12">
        <AlertTriangle size={36} className="text-red-500 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-red-800">Error Loading Dashboard</h3>
        <p className="text-sm text-red-600 mt-1 mb-4">{error || 'Unknown error occurred.'}</p>
        <Button variant="primary" onClick={fetchStats}>
          <RefreshCw size={16} className="mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time analytics, verification scan metrics, and system status
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={fetchStats}>
            <RefreshCw size={14} className="mr-1.5" /> Refresh
          </Button>
          <Link to="/medicines">
            <Button size="sm">
              <Plus size={14} className="mr-1.5" /> Add Medicine
            </Button>
          </Link>
        </div>
      </div>

      {/* Row 1: High Level Stats (4 Columns on Desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Medicines"
          value={stats.totalMedicines}
          icon={Pill}
          subtext="Active in catalog"
          colorScheme="emerald"
        />
        <StatCard
          label="Total Batches"
          value={stats.totalBatches}
          icon={Package}
          subtext={`${rawStats?.batches?.byStatus?.active || 0} currently active`}
          colorScheme="sky"
        />
        <StatCard
          label="Total Scans"
          value={stats.totalScans}
          icon={Scan}
          subtext="Consumer verifications"
          colorScheme="indigo"
        />
        <StatCard
          label="Pending Reports"
          value={stats.pendingReports}
          icon={AlertTriangle}
          subtext="Requiring investigation"
          colorScheme={stats.pendingReports > 0 ? 'rose' : 'slate'}
        />
      </div>

      {/* Row 2: Scan Verification Breakdown */}
      <div>
        <h2 className="text-base font-semibold text-slate-800 mb-3">Verification Scan Breakdown</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-xl p-5 border border-emerald-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Genuine</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.genuineScans}</p>
                <p className="text-xs text-slate-500 mt-1">Verified legitimate batches</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-amber-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Suspicious</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.suspiciousScans}</p>
                <p className="text-xs text-slate-500 mt-1">Potential counterfeits/clones</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-rose-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-rose-700 uppercase tracking-wider">Expired</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.expiredScans}</p>
                <p className="text-xs text-slate-500 mt-1">Past shelf-life date</p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
                <Clock size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Unregistered</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {rawStats?.scans?.byResult?.not_found || 0}
                </p>
                <p className="text-xs text-slate-500 mt-1">Not in database</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 text-slate-600">
                <XCircle size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Batches Status & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batches Overview */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-800">Batch Health Overview</h3>
              <Link to="/batches" className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center">
                Manage <ArrowRight size={12} className="ml-1" />
              </Link>
            </div>
            <div className="mt-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-sm text-slate-600">Active & Circulating</span>
                </div>
                <span className="text-sm font-bold text-slate-800">{rawStats?.batches?.byStatus?.active || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-sm text-slate-600">Recalled Batches</span>
                </div>
                <span className="text-sm font-bold text-slate-800">{rawStats?.batches?.byStatus?.recalled || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-sm text-slate-600">Flagged Suspicious</span>
                </div>
                <span className="text-sm font-bold text-slate-800">{rawStats?.batches?.byStatus?.suspicious || 0}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Users size={14} /> Registered Consumers:</span>
            <span className="font-semibold text-slate-700">{stats.totalUsers} users</span>
          </div>
        </div>

        {/* Recent Scans Table */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">Recent Consumer Scans</h3>
            <span className="text-xs text-slate-400">Live feed</span>
          </div>

          <div className="mt-3 overflow-x-auto">
            {rawStats?.recentScans && rawStats.recentScans.length > 0 ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100">
                    <th className="pb-2 font-medium">Scanned Code</th>
                    <th className="pb-2 font-medium">Medicine</th>
                    <th className="pb-2 font-medium">Result</th>
                    <th className="pb-2 font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700">
                  {rawStats.recentScans.map((scan) => (
                    <tr key={scan._id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 font-mono font-medium text-slate-900">{scan.scannedCode}</td>
                      <td className="py-2.5">{scan.batch?.medicine?.name || 'Unknown / Unregistered'}</td>
                      <td className="py-2.5">
                        <Badge status={scan.result} />
                      </td>
                      <td className="py-2.5 text-slate-500">{formatDateTime(scan.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No recent scans recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
