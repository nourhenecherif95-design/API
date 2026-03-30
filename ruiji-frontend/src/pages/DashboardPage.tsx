import { useAuthStore } from '@/store/authStore';
import { Users, Shield, Activity, Server } from 'lucide-react';

const stats = [
  { label: 'Total Users', value: '5', icon: Users, color: 'text-primary' },
  { label: 'Active Sessions', value: '12', icon: Activity, color: 'text-success' },
  { label: 'Servers Online', value: '8', icon: Server, color: 'text-primary' },
  { label: 'Security Alerts', value: '0', icon: Shield, color: 'text-success' },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {user?.name}. Here's your network overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card-elevated p-6 card-interactive">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold text-foreground">{stat.value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-muted ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card-elevated p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {[
            { action: 'User login', detail: 'admin@netwatch.io logged in', time: '2 min ago' },
            { action: 'Server check', detail: 'All 8 servers passed health check', time: '15 min ago' },
            { action: 'User created', detail: 'New manager account added', time: '1 hour ago' },
            { action: 'Config update', detail: 'Firewall rules updated', time: '3 hours ago' },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between rounded-xl bg-muted/50 p-3">
              <div>
                <p className="text-sm font-medium text-foreground">{item.action}</p>
                <p className="text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
