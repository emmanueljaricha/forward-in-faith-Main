import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function TitheList() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['tithes', { page, from, to, search }],
        queryFn: () => api.get('/tithes', {
            params: { page, per_page: 20, from: from || undefined, to: to || undefined, member_id: search || undefined }
        }).then(r => r.data),
    });

    const columns = [
        { accessorFn: (row) => `${row.firstname} ${row.surname}`, header: 'Member' },
        {
            accessorKey: 'amount', header: 'Amount',
            cell: ({ getValue }) => <span className="font-medium">ZAR {Number(getValue()).toLocaleString()}</span>
        },
        { accessorKey: 'date_paid', header: 'Date', cell: ({ getValue }) => getValue()?.split('T')[0] },
        {
            accessorKey: 'receipt', header: 'Receipt',
            cell: ({ getValue }) => <span className="font-mono text-xs text-indigo-600">{getValue()}</span>
        },
        { accessorKey: 'payment_mode', header: 'Payment' },
        {
            accessorKey: 'sms_sent', header: 'SMS',
            cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs ${getValue() ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {getValue() ? 'Sent' : 'Pending'}
                </span>
            ),
        },
    ];

    const tithes = data?.data?.data || [];
    const pagination = data?.data;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Tithes</h1>
                <button onClick={() => navigate('/tithes/new')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors">
                    + Record Tithe
                </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-4">
                <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="From" />
                <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="To" />
            </div>

            <DataTable
                data={tithes}
                columns={columns}
                loading={isLoading}
                serverPagination
                currentPage={pagination?.current_page || 1}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
            />
        </div>
    );
}
