import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout from './components/Layout/AppLayout';
import LoginPage from './pages/Auth/LoginPage';
import UserList from './pages/Admin/UserList';
import AuditLog from './pages/Admin/AuditLog';
import MemberList from './pages/Members/MemberList';
import MemberForm from './pages/Members/MemberForm';
import MemberProfile from './pages/Members/MemberProfile';
import Dashboard from './pages/Dashboard';
import TitheForm from './pages/Finance/TitheForm';
import TitheList from './pages/Finance/TitheList';
import PledgeList from './pages/Finance/PledgeList';
import PledgeForm from './pages/Finance/PledgeForm';
import OfferingForm from './pages/Finance/OfferingForm';
import OfferingList from './pages/Finance/OfferingList';
import CellGroupList from './pages/CellGroups/CellGroupList';
import CellGroupDetail from './pages/CellGroups/CellGroupDetail';
import AnnouncementSend from './pages/Announcements/AnnouncementSend';
import AnnouncementHistory from './pages/Announcements/AnnouncementHistory';
import MemberImport from './pages/Members/MemberImport';
import ReportSelector from './pages/Reports/ReportSelector';
import SundayServiceForm from './pages/Services/SundayServiceForm';
import SundayServiceList from './pages/Services/SundayServiceList';
import '../css/app.css';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { staleTime: 5 * 60 * 1000, retry: 1, refetchOnWindowFocus: false },
    },
});

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
                    <Route path="/members" element={<AppLayout><MemberList /></AppLayout>} />
                    <Route path="/members/new" element={<AppLayout><MemberForm /></AppLayout>} />
                    <Route path="/members/:id" element={<AppLayout><MemberProfile /></AppLayout>} />
                    <Route path="/members/:id/edit" element={<AppLayout><MemberForm /></AppLayout>} />
                    <Route path="/members/import" element={<AppLayout><MemberImport /></AppLayout>} />
                    <Route path="/tithes" element={<AppLayout><TitheList /></AppLayout>} />
                    <Route path="/tithes/new" element={<AppLayout><TitheForm /></AppLayout>} />
                    <Route path="/pledges" element={<AppLayout><PledgeList /></AppLayout>} />
                    <Route path="/pledges/new" element={<AppLayout><PledgeForm /></AppLayout>} />
                    <Route path="/offerings" element={<AppLayout><OfferingList /></AppLayout>} />
                    <Route path="/offerings/new" element={<AppLayout><OfferingForm /></AppLayout>} />
                    <Route path="/cell-groups" element={<AppLayout><CellGroupList /></AppLayout>} />
                    <Route path="/cell-groups/:id" element={<AppLayout><CellGroupDetail /></AppLayout>} />
                    <Route path="/announcements" element={<AppLayout><AnnouncementSend /></AppLayout>} />
                    <Route path="/announcements/history" element={<AppLayout><AnnouncementHistory /></AppLayout>} />
                    <Route path="/sunday-services" element={<AppLayout><SundayServiceList /></AppLayout>} />
                    <Route path="/sunday-services/new" element={<AppLayout><SundayServiceForm /></AppLayout>} />
                    <Route path="/reports/*" element={<AppLayout><ReportSelector /></AppLayout>} />
                    <Route path="/admin/users" element={<AppLayout><UserList /></AppLayout>} />
                    <Route path="/admin/audit-log" element={<AppLayout><AuditLog /></AppLayout>} />

                    <Route path="/" element={localStorage.getItem('auth_token') ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

const container = document.getElementById('app');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}

