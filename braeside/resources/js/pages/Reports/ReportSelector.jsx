import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function ReportSelector() {
    const [reportType, setReportType] = useState('members');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [exporting, setExporting] = useState(false);

    const { data, isLoading, refetch, isFetched } = useQuery({
        queryKey: ['report', reportType, from, to],
        queryFn: () => api.get(`/reports/${reportType}`, { params: { from, to } }).then(r => r.data),
        enabled: false,
    });

    const reports = [
        { key: 'members', label: 'Members' }, { key: 'tithes', label: 'Tithes' },
        { key: 'offerings', label: 'Offerings' }, { key: 'cell-groups', label: 'Cell Groups' },
        { key: 'sunday-services', label: 'Sunday Services' },
    ];

    const handleExport = async (format) => {
        if (!from || !to) return;
        setExporting(true);
        try {
            const response = await api.get(`/reports/${reportType}`, {
                params: { from, to, format },
                responseType: 'blob',
            });
            const url = URL.createObjectURL(response.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${reportType}_report.${format}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    const inputCls = "px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Reports</h1>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
                <div className="flex flex-wrap gap-3 items-end">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Report Type</label>
                        <select value={reportType} onChange={(e) => setReportType(e.target.value)} className={inputCls}>
                            {reports.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">From</label>
                        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">To</label>
                        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
                    </div>
                    <button onClick={() => refetch()} disabled={!from || !to || isLoading}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                        {isLoading ? 'Loading...' : 'Generate'}
                    </button>
                    <button onClick={() => handleExport('xlsx')} disabled={!from || !to || exporting}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        {exporting ? '...' : '📊 Excel'}
                    </button>
                    <button onClick={() => handleExport('pdf')} disabled={!from || !to || exporting}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        {exporting ? '...' : '📄 PDF'}
                    </button>
                    <button onClick={() => window.print()} disabled={!isFetched}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        🖨️ Print
                    </button>
                </div>
            </div>

            {isFetched && data && (() => {
                const rows = data.data?.data || data.data || [];
                const hasAmounts = reportType !== 'members' && rows.length > 0;
                const maxAmount = hasAmounts ? Math.max(...rows.map(r => Number(r.amount || r.total || r.attendance || 0))) : 1;

                return (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        {data.summary && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                {Object.entries(data.summary).filter(([k, v]) => typeof v !== 'object').map(([k, v]) => (
                                    <div key={k} className="bg-slate-50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 uppercase">{k.replace(/_/g, ' ')}</p>
                                        <p className="text-lg font-bold text-slate-900">{typeof v === 'number' ? v.toLocaleString() : v}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Inline bar chart for financial/attendance reports */}
                        {hasAmounts && rows.length > 1 && (
                            <div className="mb-6 bg-slate-50 rounded-xl p-4">
                                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Distribution</h4>
                                <div className="flex items-end gap-1 h-24">
                                    {rows.slice(0, 24).map((r, i) => {
                                        const val = Number(r.amount || r.total || r.attendance || 0);
                                        const pct = Math.max((val / maxAmount) * 100, 4);
                                        const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-amber-500', 'bg-green-500', 'bg-blue-500'];
                                        return (
                                            <div key={i} className="flex-1 flex flex-col items-center group relative" title={`${val.toLocaleString()}`}>
                                                <div className={`w-full ${colors[i % colors.length]}/80 rounded-t transition-all hover:opacity-100 opacity-70`}
                                                    style={{ height: `${pct}%` }} />
                                                <span className="text-[8px] text-slate-400 mt-1 truncate w-full text-center">
                                                    {(r.date_paid || r.date || r.month || '').toString().slice(5)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Data table */}
                        {Array.isArray(rows) && rows.length > 0 && (
                            <div className="overflow-auto rounded-lg border border-slate-200">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            {Object.keys(rows[0]).filter(k => !k.endsWith('_id') && k !== 'id').slice(0, 8).map(k => (
                                                <th key={k} className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
                                                    {k.replace(/_/g, ' ')}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {rows.slice(0, 50).map((row, i) => (
                                            <tr key={i} className="hover:bg-slate-50">
                                                {Object.entries(row).filter(([k]) => !k.endsWith('_id') && k !== 'id').slice(0, 8).map(([k, v], j) => (
                                                    <td key={j} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                                                        {typeof v === 'number' ? v.toLocaleString() : String(v ?? '—').substring(0, 40)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {rows.length > 50 && (
                                    <div className="px-4 py-2 bg-slate-50 text-xs text-slate-500 text-center">
                                        Showing first 50 of {rows.length} rows. Export for full data.
                                    </div>
                                )}
                            </div>
                        )}
                        {(!Array.isArray(rows) || rows.length === 0) && (
                            <p className="text-center text-slate-400 py-8">No data found for the selected filters</p>
                        )}
                    </div>
                );
            })()}
        </div>
    );
}
