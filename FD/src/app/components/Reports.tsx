import React, { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const REPORTS_API_URL = "http://127.0.0.1:8000/api/attendance/reports/";

export function Reports() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weeklyData, setWeeklyData] = useState<Array<{ id: string; day: string; present: number; absent: number }>>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<Array<{ id: string; month: string; rate: number }>>([]);
  const [departmentData, setDepartmentData] = useState<Array<{ name: string; value: number; id: string }>>([]);
  const [totalStudents, setTotalStudents] = useState(0);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(REPORTS_API_URL);
        if (!response.ok) {
          throw new Error(`Reports API failed (${response.status})`);
        }
        const data = await response.json();
        setWeeklyData(Array.isArray(data.weekly_data) ? data.weekly_data : []);
        setMonthlyTrend(Array.isArray(data.monthly_trend) ? data.monthly_trend : []);
        setDepartmentData(Array.isArray(data.department_data) ? data.department_data : []);
        setTotalStudents(Number(data.total_students ?? 0));
      } catch (e) {
        setError("Could not load reports data");
      } finally {
        setLoading(false);
      }
    };

    void loadReports();
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-zinc-900 mb-1">Reports & Analytics</h2>
        <p className="text-zinc-500">Attendance insights and trends</p>
      </div>
      {loading && <p className="text-zinc-500 mb-4">Loading reports...</p>}
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <h3 className="text-zinc-900 mb-4">Weekly Attendance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData} id="weekly-bar-chart">
              <CartesianGrid key="grid-weekly" strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis key="xaxis-weekly" dataKey="day" stroke="#71717a" />
              <YAxis key="yaxis-weekly" stroke="#71717a" />
              <Tooltip key="tooltip-weekly" />
              <Legend key="legend-weekly" />
              <Bar dataKey="present" fill="#10b981" name="Present" />
              <Bar dataKey="absent" fill="#ef4444" name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <h3 className="text-zinc-900 mb-4">Attendance Trend (6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrend} id="monthly-line-chart">
              <CartesianGrid key="grid-monthly" strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis key="xaxis-monthly" dataKey="month" stroke="#71717a" />
              <YAxis key="yaxis-monthly" stroke="#71717a" domain={[80, 95]} />
              <Tooltip key="tooltip-monthly" />
              <Legend key="legend-monthly" />
              <Line type="monotone" dataKey="rate" stroke="#3b82f6" strokeWidth={2} name="Attendance Rate (%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <h3 className="text-zinc-900 mb-4">Students by Department</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart id="department-pie-chart">
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={entry.id} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip key="tooltip-pie" />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-2 bg-white rounded-lg border border-zinc-200 p-6">
          <h3 className="text-zinc-900 mb-4">Department Statistics</h3>
          <div className="space-y-4">
            {departmentData.map((dept) => {
              const total = totalStudents || 1;
              const percentage = ((dept.value / total) * 100).toFixed(1);
              const colorIndex = departmentData.indexOf(dept);
              return (
                <div key={dept.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-zinc-900">{dept.name}</span>
                    <span className="text-zinc-600">{dept.value} students ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-zinc-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${percentage}%`, backgroundColor: COLORS[colorIndex] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
