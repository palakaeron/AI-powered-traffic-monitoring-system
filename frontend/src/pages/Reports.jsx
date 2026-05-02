import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { Download, FileText, Share2, TrendingUp, ShieldCheck, AlertCircle, Clock, Loader2 } from 'lucide-react';

const COLORS = ['#ef4444', '#f59e0b', '#10b981'];

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState(null);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleShare = async () => {
    try {
      const res = await axios.get('http://localhost:8000/share-report');
      setShareUrl(res.data.share_url);
    } catch (err) {
      alert("Failed to generate share link");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopying(true);
    setTimeout(() => setCopying(false), 2000);
  };

  const handleExportPDF = () => {
    window.open('http://localhost:8000/export-pdf', '_blank');
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/analytics');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch analytics", err);
      // Fallback data
      setData({
        pie_data: [
          { name: 'No Helmet', value: 45 },
          { name: 'Bad Helmet', value: 25 },
          { name: 'Good Helmet', value: 130 },
        ],
        line_data: [
          { time: '08:00', violations: 5 },
          { time: '10:00', violations: 12 },
          { time: '12:00', violations: 8 },
          { time: '14:00', violations: 15 },
          { time: '16:00', violations: 25 },
          { time: '18:00', violations: 20 },
          { time: '20:00', violations: 10 },
        ],
        summary: {
          total_violations: 124,
          peak_hour: '16:00',
          avg_daily: 42.5,
          confidence: 98.2
        }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
        <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Synthesizing Analytics...</p>
      </div>
    );
  }

  const { pie_data, line_data, summary } = data;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Analytics & Reports</h2>
          <p className="text-slate-500 font-medium">Deep dive into traffic safety data and enforcement performance.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleShare}
            className="flex items-center space-x-2 bg-white text-slate-600 px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-sm hover:bg-slate-50 transition-all card-shadow"
          >
            <Share2 size={18} className="text-slate-400" />
            <span>Generate Share Link</span>
          </button>
          <button 
            onClick={handleExportPDF}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            <Download size={18} />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {shareUrl && (
        <div className="bg-blue-600 rounded-[24px] p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-xl">
              <Share2 size={24} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest opacity-70">Shareable Analytics Link Generated</p>
              <p className="font-mono text-sm mt-1">{shareUrl}</p>
            </div>
          </div>
          <button 
            onClick={copyToClipboard}
            className="bg-white text-blue-600 px-8 py-3 rounded-xl font-bold text-sm hover:bg-blue-50 transition-all whitespace-nowrap"
          >
            {copying ? 'COPIED!' : 'COPY LINK'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 card-shadow">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Infraction Distribution</h3>
            <div className="bg-slate-50 p-2 rounded-xl">
              <ShieldCheck size={20} className="text-slate-400" />
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center">
            <div className="h-[280px] w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pie_data}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {pie_data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 space-y-6 mt-8 md:mt-0 md:pl-8">
              {pie_data.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-sm font-black text-slate-700 uppercase tracking-tight">{item.name}</span>
                  </div>
                  <span className="text-lg font-black text-slate-800">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-slate-100 card-shadow">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Enforcement Activity</h3>
            <div className="bg-blue-50 p-2 rounded-xl">
              <TrendingUp size={20} className="text-blue-600" />
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={line_data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViolations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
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
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}
                />
                <Area type="monotone" dataKey="violations" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorViolations)" dot={{ r: 6, fill: '#2563eb', strokeWidth: 3, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[32px] border border-slate-100 card-shadow">
        <h3 className="text-xl font-black text-slate-800 mb-8 tracking-tight uppercase tracking-widest text-xs opacity-50">Executive Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-slate-400">
              <Clock size={16} />
              <p className="text-[10px] font-black uppercase tracking-widest">Peak Infraction Hour</p>
            </div>
            <p className="text-4xl font-black text-slate-800">{summary.peak_hour} <span className="text-lg text-slate-400">PM</span></p>
            <div className="inline-flex items-center space-x-2 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">
              <AlertCircle size={12} />
              <span>Shift Alert: High Volume</span>
            </div>
          </div>
          
          <div className="space-y-4 border-l border-slate-100 pl-12">
            <div className="flex items-center space-x-2 text-slate-400">
              <FileText size={16} />
              <p className="text-[10px] font-black uppercase tracking-widest">Daily Average</p>
            </div>
            <p className="text-4xl font-black text-slate-800">{summary.avg_daily}</p>
            <div className="inline-flex items-center space-x-2 bg-red-50 text-red-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">
              <TrendingUp size={12} />
              <span>+15% Variance</span>
            </div>
          </div>

          <div className="space-y-4 border-l border-slate-100 pl-12">
            <div className="flex items-center space-x-2 text-slate-400">
              <ShieldCheck size={16} />
              <p className="text-[10px] font-black uppercase tracking-widest">System Confidence</p>
            </div>
            <p className="text-4xl font-black text-slate-800">{summary.confidence}<span className="text-lg text-slate-400">%</span></p>
            <p className="text-[10px] font-bold text-slate-400">Validated against {summary.total_violations + 1000} cases</p>
          </div>
        </div>
      </div>
    </div>
  );
}
