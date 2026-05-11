import React from 'react';
import Sidebar from '../components/nav/Sidebar';
import TopNav from '../components/nav/TopNav';

export default function AppShell({ title, children }) {
  return (
    <div className="min-h-screen">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-10 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <Sidebar />
        <main className="min-w-0">{title ? <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-cream mb-5">{title}</h1> : null}{children}</main>
      </div>
    </div>
  );
}

