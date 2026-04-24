import React, { useEffect, useState } from "react";
import { Users, UserCheck, UserX, TrendingUp } from "lucide-react";

const DASHBOARD_API_URL = "http://127.0.0.1:8000/api/attendance/dashboard/";

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState([
    { label: "Total Students", value: "0", icon: Users, color: "bg-blue-500" },
    { label: "Present Today", value: "0", icon: UserCheck, color: "bg-green-500" },
    { label: "Absent Today", value: "0", icon: UserX, color: "bg-red-500" },
    { label: "Attendance Rate", value: "0%", icon: TrendingUp, color: "bg-purple-500" },
  ]);
  const [recentActivity, setRecentActivity] = useState<
    Array<{ student: string; id: string; time: string; status: string }>
  >([]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(DASHBOARD_API_URL);
        if (!response.ok) {
          throw new Error(`Dashboard API failed (${response.status})`);
        }
        const data = await response.json();

        setStats([
          { label: "Total Students", value: String(data.stats?.total_students ?? 0), icon: Users, color: "bg-blue-500" },
          { label: "Present Today", value: String(data.stats?.present_today ?? 0), icon: UserCheck, color: "bg-green-500" },
          { label: "Absent Today", value: String(data.stats?.absent_today ?? 0), icon: UserX, color: "bg-red-500" },
          {
            label: "Attendance Rate",
            value: `${Number(data.stats?.attendance_rate ?? 0).toFixed(1)}%`,
            icon: TrendingUp,
            color: "bg-purple-500",
          },
        ]);

        setRecentActivity(Array.isArray(data.recent_activity) ? data.recent_activity : []);
      } catch (e) {
        setError("Could not load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-zinc-900 mb-1">Dashboard</h2>
        <p className="text-zinc-500">Real-time attendance overview</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-6 rounded-lg border border-zinc-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-3xl text-zinc-900 mb-1">{stat.value}</div>
              <div className="text-zinc-500">{stat.label}</div>
            </div>
          );
        })}
      </div>
      {loading && <p className="text-zinc-500 mb-6">Loading dashboard...</p>}
      {error && <p className="text-red-500 mb-6">{error}</p>}

      <div className="bg-white rounded-lg border border-zinc-200">
        <div className="p-6 border-b border-zinc-200">
          <h3 className="text-zinc-900">Recent Activity</h3>
        </div>
        <div className="divide-y divide-zinc-200">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                  {activity.student.charAt(0)}
                </div>
                <div>
                  <div className="text-zinc-900">{activity.student}</div>
                  <div className="text-zinc-500">{activity.id}</div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-zinc-500">{activity.time}</div>
                <div className="px-3 py-1 bg-green-50 text-green-600 rounded-full capitalize">
                  {activity.status}
                </div>
              </div>
            </div>
          ))}
          {!loading && recentActivity.length === 0 && (
            <div className="p-6 text-zinc-500">No recent attendance activity.</div>
          )}
        </div>
      </div>
    </div>
  );
}
