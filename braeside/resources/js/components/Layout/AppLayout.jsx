import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

export default function AppLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile overlay */}
            {mobileSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setMobileSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                isMobileOpen={mobileSidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
                onMobileClose={() => setMobileSidebarOpen(false)}
            />

            {/* Main content */}
            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
                <Header
                    onMenuClick={() => setMobileSidebarOpen(true)}
                    sidebarOpen={sidebarOpen}
                />
                <main className="flex-1 p-4 md:p-6 lg:p-8">
                    {children}
                </main>
                <Footer />
            </div>
        </div>
    );
}
