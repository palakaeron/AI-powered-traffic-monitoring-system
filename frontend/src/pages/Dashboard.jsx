import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  Calendar
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, trend, trendUp, colorClass }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 card-shadow transition-all duration-300 hover:shadow-lg">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${colorClass}`}>
        <Icon size={24} />
      </div>
      {trend && (
        <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-lg ${trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          <TrendingUp size={14} className="mr-1" /> {trend}
        </div>
      )}
    </div>
    <div>
      <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{label}</p>
      <h3 className="text-3xl font-black text-slate-800 mt-1">{value}</h3>
    </div>
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_violations: 0,
    total_riders_detected: 0,
    helmet_compliance: 0,
    recent_violations: 0
  });

  const [recentViolations, setRecentViolations] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchRecentViolations();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:8000/dashboard-stats');
      setStats(res.data);
    } catch (err) {
      // Fallback for demo
      setStats({
        total_violations: 124,
        total_riders_detected: 850,
        helmet_compliance: 85.4,
        recent_violations: 12
      });
    }
  };

  const fetchRecentViolations = async () => {
    try {
      const res = await axios.get('http://localhost:8000/violations?limit=5');
      setRecentViolations(res.data.items || []);
    } catch (err) {
      // Dummy data
      setRecentViolations([
        { id: 1, plate_number: 'KA-01-ME-1234', timestamp: new Date().toISOString(), confidence: 0.98, violation_type: 'faceWithNoHelmet' },
        { id: 2, plate_number: 'DL-05-AB-5566', timestamp: new Date().toISOString(), confidence: 0.92, violation_type: 'faceWithBadHelmet' },
        { id: 3, plate_number: 'MH-12-RS-9988', timestamp: new Date().toISOString(), confidence: 0.95, violation_type: 'faceWithNoHelmet' },
      ]);
    }
  };

  const chartData = [
    { name: 'Mon', count: 12 }, { name: 'Tue', count: 19 },
    { name: 'Wed', count: 15 }, { name: 'Thu', count: 22 },
    { name: 'Fri', count: 30 }, { name: 'Sat', count: 45 },
    { name: 'Sun', count: 38 },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Overview Dashboard</h2>
          <p className="text-slate-500 font-medium">Real-time road safety metrics and violation analysis.</p>
        </div>
        <div className="flex items-center space-x-3 bg-white p-2 rounded-2xl border border-slate-100 card-shadow">
          <div className="bg-slate-50 p-2 rounded-xl text-slate-400">
            <Calendar size={20} />
          </div>
          <div className="pr-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Period</p>
            <p className="text-sm font-bold text-slate-700">Last 7 Days</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={ShieldAlert}
          label="Total Violations"
          value={stats.total_violations}
          trend="+8.2%"
          trendUp={false}
          colorClass="bg-red-50 text-red-600"
        />
        <StatCard 
          icon={Users}
          label="Riders Tracked"
          value={stats.total_riders_detected}
          trend="+12%"
          trendUp={true}
          colorClass="bg-blue-50 text-blue-600"
        />
        <StatCard 
          icon={CheckCircle2}
          label="Compliance Rate"
          value={`${stats.helmet_compliance}%`}
          trend="+2.4%"
          trendUp={true}
          colorClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard 
          icon={Clock}
          label="Active Session"
          value="04h 12m"
          colorClass="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 card-shadow">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Violation Trends</h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <span className="text-xs font-bold text-slate-500">Violations</span>
              </div>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '16px', 
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    padding: '12px'
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 5 ? '#2563eb' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 card-shadow flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Recent Activity</h3>
            <button 
              onClick={() => navigate('/logs')}
              className="text-blue-600 hover:text-blue-700 font-bold text-xs uppercase tracking-wider"
            >
              View All
            </button>
          </div>
          <div className="space-y-6 flex-1">
            {recentViolations.map((v, i) => (
              <div key={i} className="group flex items-center space-x-4 p-4 rounded-2xl bg-slate-50 border border-transparent hover:border-blue-100 hover:bg-white hover:shadow-sm transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${v.violation_type === 'faceWithNoHelmet' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                  <AlertCircle size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-slate-800 truncate tracking-tight">{v.plate_number || 'UNKNOWN'}</p>
                  <p className="text-xs text-slate-400 font-bold flex items-center mt-0.5">
                    <Clock size={12} className="mr-1" />
                    {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight size={18} className="text-blue-600" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 bg-blue-600 rounded-2xl text-white text-center shadow-lg shadow-blue-600/20">
            <p className="text-xs font-black uppercase tracking-widest opacity-80 mb-1">Weekly Goal</p>
            <p className="text-lg font-black">95% Compliance</p>
            <div className="w-full bg-blue-400/30 h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-white h-full w-[85%] rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
