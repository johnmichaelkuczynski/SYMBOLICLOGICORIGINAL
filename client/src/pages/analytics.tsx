import { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Globe, Users, Eye, Clock, TrendingUp, Calendar, Activity } from "lucide-react";

interface Stats {
  total: number;
  uniqueSessions: number;
  last24h: number;
  last7d: number;
  last30d: number;
  byCountry: { country: string; countryCode: string; count: number }[];
  byDay: { date: string; count: number; unique: number }[];
  byHour: { hour: number; count: number }[];
}

interface Visit {
  id: number;
  ip: string;
  sessionId: string;
  userAgent: string | null;
  referrer: string | null;
  path: string;
  country: string | null;
  countryCode: string | null;
  city: string | null;
  timestamp: string;
}

const FLAG_COLORS = [
  "#6366f1","#8b5cf6","#a855f7","#ec4899","#ef4444",
  "#f97316","#eab308","#22c55e","#14b8a6","#3b82f6",
];

function StatCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: number | string; sub?: string }) {
  return (
    <Card className="border border-gray-200 dark:border-gray-700">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950 rounded-lg">
            <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            {sub && <p className="text-xs text-indigo-500">{sub}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function hourLabel(h: number) {
  if (h === 0) return "12am";
  if (h < 12) return `${h}am`;
  if (h === 12) return "12pm";
  return `${h - 12}pm`;
}

export default function Analytics() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Visit[]>([]);

  const login = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analytics/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Wrong password");
      } else {
        setStats(data.stats);
        setRecent(data.recent || []);
        setAuthed(true);
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok) { setStats(data.stats); setRecent(data.recent || []); }
    } finally {
      setLoading(false);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm shadow-2xl border-0">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-3 p-3 bg-indigo-100 dark:bg-indigo-900 rounded-full w-fit">
              <Lock className="h-7 w-7 text-indigo-600 dark:text-indigo-300" />
            </div>
            <CardTitle className="text-xl">Analytics Dashboard</CardTitle>
            <p className="text-sm text-gray-500 mt-1">Enter password to access</p>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-3">
              <Input
                data-testid="input-analytics-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && login()}
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button
                data-testid="button-analytics-login"
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                onClick={login}
                disabled={loading}
              >
                {loading ? "Checking…" : "Enter"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats) return null;

  const topCountries = [...stats.byCountry].slice(0, 10);
  const allHours = Array.from({ length: 24 }, (_, i) => {
    const found = stats.byHour.find(h => h.hour === i);
    return { hour: i, label: hourLabel(i), count: found?.count ?? 0 };
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Visitor Analytics</h1>
            <Badge variant="secondary" className="text-xs">symboliclogic.xyz</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Button
              data-testid="button-analytics-refresh"
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              {loading ? "…" : "↻ Refresh"}
            </Button>
            <Button
              data-testid="button-analytics-logout"
              variant="ghost"
              size="sm"
              onClick={() => setAuthed(false)}
            >
              Lock
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon={Eye}        label="All Time"      value={stats.total} />
          <StatCard icon={Users}      label="Unique"        value={stats.uniqueSessions} />
          <StatCard icon={Clock}      label="Last 24 h"     value={stats.last24h} />
          <StatCard icon={Calendar}   label="Last 7 days"   value={stats.last7d} />
          <StatCard icon={TrendingUp} label="Last 30 days"  value={stats.last30d} />
          <StatCard icon={Globe}      label="Countries"     value={topCountries.length} />
        </div>

        {/* Daily chart + Hourly chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-500" /> Visits — Last 30 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.byDay.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={stats.byDay} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10 }}
                      tickFormatter={d => d.slice(5)}
                    />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip
                      labelFormatter={l => `Date: ${l}`}
                      formatter={(v: any, name: string) => [v, name === 'count' ? 'Total' : 'Unique']}
                    />
                    <Legend formatter={v => v === 'count' ? 'Total' : 'Unique'} />
                    <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="unique" stroke="#a855f7" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-indigo-500" /> Visits by Hour of Day (UTC)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.byHour.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={allHours} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={2} />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip labelFormatter={l => `Hour: ${l}`} formatter={(v: any) => [v, 'Visits']} />
                    <Bar dataKey="count" fill="#6366f1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Geography */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4 text-indigo-500" /> Visits by Country
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topCountries.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={topCountries}
                    layout="vertical"
                    margin={{ top: 4, right: 30, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={110} />
                    <Tooltip formatter={(v: any) => [v, 'Visits']} />
                    <Bar dataKey="count" radius={[0, 3, 3, 0]}>
                      {topCountries.map((_, i) => (
                        <Cell key={i} fill={FLAG_COLORS[i % FLAG_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4 text-indigo-500" /> Geographic Share
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topCountries.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={topCountries}
                      dataKey="count"
                      nameKey="country"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ country, percent }) =>
                        percent > 0.04 ? `${country} ${(percent * 100).toFixed(0)}%` : ''
                      }
                      labelLine={false}
                    >
                      {topCountries.map((_, i) => (
                        <Cell key={i} fill={FLAG_COLORS[i % FLAG_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any, _: any, p: any) => [v, p.payload.country]} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Country table */}
        {topCountries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Country Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400">Country</th>
                      <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400">Visits</th>
                      <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400">Share</th>
                      <th className="py-2 px-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCountries.map((c, i) => (
                      <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900">
                        <td className="py-2 px-3 font-medium">{c.country}</td>
                        <td className="py-2 px-3 text-right">{c.count.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right text-gray-500">
                          {stats.total > 0 ? ((c.count / stats.total) * 100).toFixed(1) : 0}%
                        </td>
                        <td className="py-2 px-3">
                          <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden w-24 ml-auto">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${stats.total > 0 ? (c.count / topCountries[0].count) * 100 : 0}%`,
                                background: FLAG_COLORS[i % FLAG_COLORS.length],
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent visits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-500" /> Recent Visits (last 7 days, up to 200)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">No visits recorded yet — data appears after the first tracked page load.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">Time (UTC)</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400">Country</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400">City</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400">IP</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400">Referrer</th>
                      <th className="text-left py-2 px-2 font-medium text-gray-600 dark:text-gray-400 max-w-xs">User Agent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((v, i) => (
                      <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900">
                        <td className="py-1.5 px-2 whitespace-nowrap text-gray-500">
                          {new Date(v.timestamp).toLocaleString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })}
                        </td>
                        <td className="py-1.5 px-2 whitespace-nowrap font-medium">{v.country || '—'}</td>
                        <td className="py-1.5 px-2 whitespace-nowrap text-gray-500">{v.city || '—'}</td>
                        <td className="py-1.5 px-2 text-gray-400 font-mono">{v.ip}</td>
                        <td className="py-1.5 px-2 text-gray-400 max-w-[120px] truncate">{v.referrer || '—'}</td>
                        <td className="py-1.5 px-2 text-gray-400 max-w-[200px] truncate">{v.userAgent || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
