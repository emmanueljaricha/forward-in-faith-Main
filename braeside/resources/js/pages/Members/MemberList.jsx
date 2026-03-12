import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function MemberList() {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['members', { search, page, typeFilter, statusFilter }],
        queryFn: () => api.get('/members', {
            params: {
                search: search || undefined,
                page,
                per_page: 20,
                membership_type: typeFilter || undefined,
                status_level: statusFilter || undefined,
            }
        }).then(r => r.data),
    });

    const { data: membershipTypes } = useQuery({
        queryKey: ['lookups', 'membership-types'],
        queryFn: () => api.get('/lookups/membership-types').then(r => r.data.data),
    });

    const columns = [
        { accessorKey: 'name', header: 'First Name' },
        { accessorKey: 'surname', header: 'Last Name' },
        { accessorKey: 'email', header: 'Email' },
        { accessorKey: 'cell', header: 'Cell' },
        {
            accessorKey: 'membership_type', header: 'Type',
            cell: ({ getValue }) => (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                    {getValue()}
                </span>
            )
        },
        {
            accessorKey: 'status_level', header: 'Status',
            cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getValue() === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                    }`}>{getValue()}</span>
            )
        },
        { accessorKey: 'assembly', header: 'Assembly' },
    ];

    const members = data?.data?.data || [];
    const pagination = data?.data;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Members</h1>
                <button
                    onClick={() => navigate('/members/new')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                >
                    + Add Member
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-4">
                <input
                    type="search"
                    placeholder="Search members..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="flex-1 min-w-[200px] max-w-md px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <select
                    value={typeFilter}
                    onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Types</option>
                    {membershipTypes?.map(t => (
                        <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            </div>

            <DataTable
                data={members}
                columns={columns}
                loading={isLoading}
                onRowClick={(row) => navigate(`/members/${row.original.member_id}`)}
                serverPagination
                currentPage={pagination?.current_page || 1}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
            />
        </div>
    );
}
