import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function AuditLog() {
    const [page, setPage] = useState(1);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [userFilter, setUserFilter] = useState('');
    const [tableFilter, setTableFilter] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['audit-log', { page, from, to, userFilter, tableFilter }],
        queryFn: () => api.get('/audit-log', {
            params: {
                page, per_page: 50, from: from || undefined, to: to || undefined,
                user: userFilter || undefined, table: tableFilter || undefined,
            }
        }).then(r => r.data),
    });

    const columns = [
        { accessorKey: 'created_at', header: 'Date/Time', cell: ({ getValue }) => getValue()?.replace('T', ' ').slice(0, 19) },
        { accessorKey: 'user_name', header: 'User' },
        { accessorKey: 'table_name', header: 'Table' },
        {
            accessorKey: 'action', header: 'Action', cell: ({ getValue }) => (
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">{getValue()}</span>
            )
        },
        { accessorKey: 'ip_address', header: 'IP' },
        { accessorKey: 'record_id', header: 'Record ID' },
    ];

    const handleExport = async (format) => {
        try {
            const response = await api.get('/audit-log/export', {
                params: { format, from: from || undefined, to: to || undefined, user: userFilter || undefined, table: tableFilter || undefined },
                responseType: 'blob',
            });
            const url = URL.createObjectURL(response.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit_log.${format}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const inputCls = "px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Audit Log</h1>
                <div className="flex gap-2">
                    <button onClick={() => handleExport('csv')}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                        📋 Export CSV
                    </button>
                    <button onClick={() => handleExport('pdf')}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                        📄 Export PDF
                    </button>
                </div>
            </div>
            <div className="flex flex-wrap gap-3 mb-4">
                <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={inputCls} placeholder="From" />
                <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={inputCls} placeholder="To" />
                <input type="text" value={userFilter} onChange={(e) => { setUserFilter(e.target.value); setPage(1); }} placeholder="User..." className={inputCls} />
                <select value={tableFilter} onChange={(e) => { setTableFilter(e.target.value); setPage(1); }} className={inputCls}>
                    <option value="">All Tables</option>
                    <option value="administrators">Users</option>
                    <option value="people_info">Members</option>
                    <option value="tithing">Tithes</option>
                    <option value="pledges">Pledges</option>
                </select>
            </div>
            <DataTable data={data?.data?.data || []} columns={columns} loading={isLoading}
                serverPagination currentPage={data?.data?.current_page || 1} totalPages={data?.data?.last_page || 1} onPageChange={setPage} />
        </div>
    );
}
