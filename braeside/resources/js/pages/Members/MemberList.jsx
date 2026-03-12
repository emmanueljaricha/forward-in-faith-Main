import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function MemberList() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(20);
    const [typeFilter, setTypeFilter] = useState('Full Member');
    const [statusFilter, setStatusFilter] = useState('');
    const [churchTitleFilter, setChurchTitleFilter] = useState('');
    const [cellGroupFilter, setCellGroupFilter] = useState('');
    const [assemblyFilter, setAssemblyFilter] = useState('');
    const [includeDeleted, setIncludeDeleted] = useState(false);
    const [sortField, setSortField] = useState('surname');
    const [sortOrder, setSortOrder] = useState('asc');
    const [exporting, setExporting] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.access_level === 'Admin';

    const queryParams = {
        search: search || undefined,
        page,
        per_page: perPage,
        membership_type: typeFilter || undefined,
        status_level: statusFilter || undefined,
        church_title: churchTitleFilter || undefined,
        cell_group_id: cellGroupFilter || undefined,
        assembly_id: assemblyFilter || undefined,
        include_deleted: includeDeleted || undefined,
        sort: sortField,
        order: sortOrder,
    };

    const { data, isLoading } = useQuery({
        queryKey: ['members', queryParams],
        queryFn: () => api.get('/members', { params: queryParams }).then(r => r.data),
    });

    const { data: membershipTypes } = useQuery({
        queryKey: ['lookups', 'membership-types'],
        queryFn: () => api.get('/lookups/membership-types').then(r => r.data.data),
    });

    const { data: churchTitles } = useQuery({
        queryKey: ['lookups', 'church-titles'],
        queryFn: () => api.get('/lookups/church-titles').then(r => r.data.data),
    });

    const { data: cellGroups } = useQuery({
        queryKey: ['cell-groups-lookup'],
        queryFn: () => api.get('/cell-groups').then(r => r.data.data?.data || r.data.data || []),
    });

    const { data: assemblies } = useQuery({
        queryKey: ['lookups', 'assemblies'],
        queryFn: () => api.get('/lookups/assemblies').then(r => r.data.data),
        enabled: isAdmin,
    });

    // Restore mutation for deleted members
    const restoreMutation = useMutation({
        mutationFn: (id) => api.post(`/members/${id}/restore`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
    });

    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
        setPage(1);
    };

    const handleExport = async (format) => {
        setExporting(true);
        try {
            const response = await api.get('/members/export', {
                params: { format, ...queryParams, page: undefined, per_page: undefined },
                responseType: 'blob',
            });
            const url = URL.createObjectURL(response.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `members.${format}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    const resetPage = () => setPage(1);

    const columns = [
        {
            accessorKey: 'name', header: () => (
                <SortHeader field="name" label="First Name" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
        },
        {
            accessorKey: 'surname', header: () => (
                <SortHeader field="surname" label="Last Name" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
        },
        {
            accessorKey: 'email', header: () => (
                <SortHeader field="email" label="Email" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
        },
        { accessorKey: 'cell', header: 'Cell' },
        {
            accessorKey: 'join_date', header: () => (
                <SortHeader field="join_date" label="Join Date" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
        },
        {
            accessorKey: 'membership_type', header: () => (
                <SortHeader field="membership_type" label="Type" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
            cell: ({ getValue }) => (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                    {getValue()}
                </span>
            )
        },
        {
            accessorKey: 'status_level', header: () => (
                <SortHeader field="status_level" label="Status" current={sortField} order={sortOrder} onClick={handleSort} />
            ),
            cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getValue() === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                    }`}>{getValue()}</span>
            )
        },
        { accessorKey: 'church_title', header: 'Church Title' },
        { accessorKey: 'assembly', header: 'Assembly' },
    ];

    // Add restore column if showing deleted members
    if (includeDeleted) {
        columns.push({
            id: 'actions',
            header: '',
            cell: ({ row }) => row.original.deleted_at ? (
                <button
                    onClick={(e) => { e.stopPropagation(); restoreMutation.mutate(row.original.member_id); }}
                    className="px-2 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors"
                >
                    Restore
                </button>
            ) : null,
        });
    }

    const members = data?.data?.data || [];
    const pagination = data?.data;

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Members</h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleExport('xlsx')}
                        disabled={exporting}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        {exporting ? '...' : '📊 Export Excel'}
                    </button>
                    <button
                        onClick={() => handleExport('pdf')}
                        disabled={exporting}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        {exporting ? '...' : '📄 Export PDF'}
                    </button>
                    <button
                        onClick={() => navigate('/members/new')}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                    >
                        + Add Member
                    </button>
                </div>
            </div>

            {/* Filters Row 1: Search + Dropdowns */}
            <div className="flex flex-wrap gap-3 mb-3">
                <input
                    type="search"
                    placeholder="Search members..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); resetPage(); }}
                    className="flex-1 min-w-[200px] max-w-md px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <select
                    value={typeFilter}
                    onChange={(e) => { setTypeFilter(e.target.value); resetPage(); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Types</option>
                    {membershipTypes?.map(t => (
                        <option key={t.id || t.name} value={t.name}>{t.name}</option>
                    ))}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); resetPage(); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
                <select
                    value={churchTitleFilter}
                    onChange={(e) => { setChurchTitleFilter(e.target.value); resetPage(); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Church Titles</option>
                    {churchTitles?.map(t => (
                        <option key={t.id || t.name} value={t.name}>{t.name}</option>
                    ))}
                </select>
                <select
                    value={cellGroupFilter}
                    onChange={(e) => { setCellGroupFilter(e.target.value); resetPage(); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                    <option value="">All Cell Groups</option>
                    {cellGroups?.map(g => (
                        <option key={g.group_id} value={g.group_id}>{g.group_name}</option>
                    ))}
                </select>
                {isAdmin && (
                    <select
                        value={assemblyFilter}
                        onChange={(e) => { setAssemblyFilter(e.target.value); resetPage(); }}
                        className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    >
                        <option value="">All Assemblies</option>
                        {assemblies?.map(a => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Filters Row 2: Show Deleted + Per-page */}
            <div className="flex items-center justify-between mb-4">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={includeDeleted}
                        onChange={(e) => { setIncludeDeleted(e.target.checked); resetPage(); }}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Show Deleted Members
                </label>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span>Show</span>
                    <select
                        value={perPage}
                        onChange={(e) => { setPerPage(Number(e.target.value)); resetPage(); }}
                        className="px-2 py-1.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    <span>per page</span>
                </div>
            </div>

            <DataTable
                data={members}
                columns={columns}
                loading={isLoading}
                pageSize={perPage}
                onRowClick={(row) => navigate(`/members/${row.member_id}`)}
                serverPagination
                currentPage={pagination?.current_page || 1}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
                rowClassName={(row) => row.deleted_at ? 'opacity-50 bg-red-50/30' : ''}
            />
        </div>
    );
}

function SortHeader({ field, label, current, order, onClick }) {
    const isActive = current === field;
    return (
        <button
            onClick={(e) => { e.stopPropagation(); onClick(field); }}
            className="flex items-center gap-1 text-left font-semibold"
        >
            {label}
            {isActive && (
                <span className="text-indigo-600">{order === 'asc' ? '▲' : '▼'}</span>
            )}
            {!isActive && <span className="text-slate-300">⇅</span>}
        </button>
    );
}
