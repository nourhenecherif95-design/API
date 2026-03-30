import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppSidebar, TopNav } from './AppSidebar';
import { cn } from '@/lib/utils';

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300',
          collapsed ? 'lg:ml-[68px]' : 'lg:ml-64'
        )}
      >
        <TopNav onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
