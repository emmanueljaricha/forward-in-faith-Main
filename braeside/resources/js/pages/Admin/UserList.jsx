import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function UserList() {
    const queryClient = useQueryClient();
    const [showForm, setShowForm] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    // Fetch users
    const { data, isLoading } = useQuery({
        queryKey: ['users', { search, page }],
        queryFn: () => api.get('/users', { params: { search, page, per_page: 20 } }).then(r => r.data),
    });

    // Create/Update mutation
    const saveMutation = useMutation({
        mutationFn: (userData) => {
            if (editUser) {
                return api.put(`/users/${editUser.id}`, userData);
            }
            return api.post('/users', userData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            setShowForm(false);
            setEditUser(null);
        },
    });

    // Disable mutation
    const disableMutation = useMutation({
        mutationFn: (id) => api.patch(`/users/${id}/disable`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    });

    // Enable mutation
    const enableMutation = useMutation({
        mutationFn: (id) => api.patch(`/users/${id}/enable`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    });

    // Reset password mutation
    const resetPwMutation = useMutation({
        mutationFn: (id) => api.post(`/users/${id}/reset-password`),
    });

    const columns = [
        { accessorKey: 'firstname', header: 'First Name' },
        { accessorKey: 'surname', header: 'Last Name' },
        { accessorKey: 'username', header: 'Username' },
        {
            accessorKey: 'access_level', header: 'Role',
            cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getValue() === 'Admin'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>{getValue()}</span>
            )
        },
        { accessorKey: 'email', header: 'Email' },
        {
            accessorKey: 'active', header: 'Status',
            cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getValue() ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>{getValue() ? 'Active' : 'Disabled'}</span>
            )
        },
        {
            id: 'actions', header: 'Actions',
            cell: ({ row }) => (
                <div className="flex gap-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); setEditUser(row.original); setShowForm(true); }}
                        className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
                    >Edit</button>
                    {row.original.active ? (
                        <button
                            onClick={(e) => { e.stopPropagation(); if (confirm('Disable this user?')) disableMutation.mutate(row.original.id); }}
                            className="px-2 py-1 text-xs bg-red-50 hover:bg-red-100 rounded text-red-600 transition-colors"
                        >Disable</button>
                    ) : (
                        <button
                            onClick={(e) => { e.stopPropagation(); enableMutation.mutate(row.original.id); }}
                            className="px-2 py-1 text-xs bg-green-50 hover:bg-green-100 rounded text-green-600 transition-colors"
                        >Enable</button>
                    )}
                    <button
                        onClick={(e) => { e.stopPropagation(); if (confirm('Force reset password?')) resetPwMutation.mutate(row.original.id); }}
                        className="px-2 py-1 text-xs bg-amber-50 hover:bg-amber-100 rounded text-amber-600 transition-colors"
                    >Reset PW</button>
                </div>
            ),
        },
    ];

    const users = data?.data?.data || [];
    const pagination = data?.data;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                <button
                    onClick={() => { setEditUser(null); setShowForm(true); }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                >
                    + Add User
                </button>
            </div>

            {/* Search */}
            <div className="mb-4">
                <input
                    type="search"
                    placeholder="Search by name, username, or email..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="w-full max-w-md px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
            </div>

            <DataTable
                data={users}
                columns={columns}
                loading={isLoading}
                serverPagination
                currentPage={pagination?.current_page || 1}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
            />

            {/* Create/Edit Modal */}
            {showForm && (
                <UserFormModal
                    user={editUser}
                    onClose={() => { setShowForm(false); setEditUser(null); }}
                    onSave={(data) => saveMutation.mutate(data)}
                    saving={saveMutation.isPending}
                    error={saveMutation.error?.response?.data?.message}
                />
            )}
        </div>
    );
}

function UserFormModal({ user, onClose, onSave, saving, error }) {
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: user || {},
    });

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">{user ? 'Edit User' : 'Create User'}</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
                )}

                <form onSubmit={handleSubmit(onSave)} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                            <input {...register('firstname', { required: 'Required' })}
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                            {errors.firstname && <p className="mt-1 text-xs text-red-500">{errors.firstname.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                            <input {...register('surname', { required: 'Required' })}
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                            {errors.surname && <p className="mt-1 text-xs text-red-500">{errors.surname.message}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Username *</label>
                        <input {...register('username', { required: 'Required' })}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                        {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username.message}</p>}
                    </div>

                    {!user && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                            <input type="password" {...register('password', { required: !user ? 'Required' : false })}
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                            <p className="mt-1 text-xs text-slate-400">Min 8 chars, 1 uppercase, 1 number, 1 symbol</p>
                            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                        <input type="email" {...register('email', { required: 'Required' })}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Access Level *</label>
                        <select {...register('access_level', { required: 'Required' })}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                            <option value="">Select...</option>
                            <option value="Admin">Admin</option>
                            <option value="User">User</option>
                        </select>
                        {errors.access_level && <p className="mt-1 text-xs text-red-500">{errors.access_level.message}</p>}
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50">
                            {saving ? 'Saving...' : (user ? 'Update' : 'Create')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
