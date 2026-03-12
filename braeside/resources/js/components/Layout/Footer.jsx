import React from 'react';

export default function Footer() {
    return (
        <footer className="py-4 px-6 border-t border-slate-200 bg-white text-center">
            <p className="text-xs text-slate-400">
                &copy; {new Date().getFullYear()} Braeside Church Management System. All rights reserved.
            </p>
        </footer>
    );
}
