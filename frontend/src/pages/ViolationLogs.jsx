import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  Download, 
  ExternalLink, 
  Calendar,
  MoreVertical,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  ScanLine,
  X,
  Image as ImageIcon
} from 'lucide-react';

export default function ViolationLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [page, filter, startDate, endDate]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        skip: (page - 1) * pageSize,
        limit: pageSize,
        violation_type: filter === 'all' ? null : filter,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(endDate).toISOString() : null
      };
      const res = await axios.get('http://localhost:8000/violations', { params });
      setLogs(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      // Dummy logs for UI preview if backend fails
      setLogs([
        { id: 1, plate_number: 'KA-01-ME-1234', timestamp: '2026-04-30T10:20:00Z', violation_type: 'faceWithNoHelmet', confidence: 0.98, media_type: 'image' },
        { id: 2, plate_number: 'DL-05-AB-5566', timestamp: '2026-04-30T10:25:00Z', violation_type: 'faceWithBadHelmet', confidence: 0.92, media_type: 'video' },
      ]);
      setTotal(2);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    return (log.plate_number || 'UNKNOWN').toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Violation History</h2>
          <p className="text-slate-500 font-medium">Archival of all detected infractions with evidentiary data.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <button 
              onClick={() => setShowDatePicker(!showDatePicker)}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl border font-bold text-sm transition-all card-shadow ${startDate || endDate ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              <Calendar size={18} className={startDate || endDate ? 'text-blue-500' : 'text-slate-400'} />
              <span>{startDate || endDate ? 'Filter Active' : 'Select Dates'}</span>
              {(startDate || endDate) && (
                <X 
                  size={14} 
                  className="ml-1 hover:text-red-500" 
                  onClick={(e) => {
                    e.stopPropagation();
                    setStartDate('');
                    setEndDate('');
                  }} 
                />
              )}
            </button>
            
            {showDatePicker && (
              <div className="absolute right-0 mt-2 p-4 bg-white border border-slate-100 rounded-2xl shadow-2xl z-20 w-64 animate-in fade-in zoom-in-95 duration-200">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Start Date</label>
                    <input 
                      type="date" 
                      className="w-full bg-slate-50 border border-slate-100 rounded-lg p-2 text-sm focus:outline-none focus:border-blue-400"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">End Date</label>
                    <input 
                      type="date" 
                      className="w-full bg-slate-50 border border-slate-100 rounded-lg p-2 text-sm focus:outline-none focus:border-blue-400"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={() => setShowDatePicker(false)}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold text-xs"
                  >
                    Apply Filter
                  </button>
                </div>
              </div>
            )}
          </div>
          <a 
            href="http://localhost:8000/download-logs" 
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            <Download size={18} />
            <span>Export Registry</span>
          </a>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[32px] border border-slate-100 card-shadow">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search by license plate number..." 
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-1">
              <Filter size={18} className="text-slate-400" />
              <select 
                className="bg-transparent border-none py-2.5 pr-4 focus:outline-none text-slate-600 font-bold text-sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Violations</option>
                <option value="faceWithNoHelmet">No Helmet</option>
                <option value="faceWithBadHelmet">Bad Helmet</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Timestamp</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Vehicle Plate</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Violation Type</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Confidence</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Source</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {!loading && filteredLogs.length > 0 ? filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-2 text-slate-600">
                        <Calendar size={14} className="text-slate-300" />
                        <span className="text-xs font-bold">{new Date(log.timestamp).toLocaleDateString()}</span>
                        <span className="text-xs font-medium text-slate-400 ml-1">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="font-mono font-black text-slate-700 bg-white border border-slate-100 px-3 py-1.5 rounded-lg shadow-sm text-sm tracking-tighter uppercase">
                        {log.plate_number || 'UNKNOWN'}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${log.violation_type === 'faceWithNoHelmet' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                        <AlertTriangle size={12} />
                        <span>{log.violation_type === 'faceWithNoHelmet' ? 'NO HELMET' : 'BAD HELMET'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${log.confidence > 0.9 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${log.confidence * 100}%` }}></div>
                        </div>
                        <span className="text-[10px] font-black text-slate-500">{(log.confidence * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center text-slate-400 space-x-1.5 uppercase text-[10px] font-black">
                        {log.media_type === 'image' ? <ImageIcon size={14} /> : log.media_type === 'video' ? <FileText size={14} /> : <ScanLine size={14} />}
                        <span>{log.media_type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button 
                          onClick={() => {
                            if (log.snapshot_path) {
                               // Assuming the static files are served relative to root or by the proxy
                               // For demo we alert or open in new tab
                               setSelectedImage(`http://localhost:8000/${log.snapshot_path.replace('backend/', '')}`);
                            } else {
                               alert("Evidence image not available for this record.");
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <ImageIcon size={18} />
                        </button>
                        <button 
                          onClick={() => {
                            if (log.snapshot_path) {
                                window.open(`http://localhost:8000/${log.snapshot_path.replace('backend/', '')}`, '_blank');
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <ExternalLink size={18} />
                        </button>
                        {log.video_path && (
                          <button 
                            onClick={() => {
                              setSelectedVideo(`http://localhost:8000/${log.video_path.replace('backend/', '')}`);
                            }}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            title="Watch Full Video Result"
                          >
                            <FileText size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )) : loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Querying Database...</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center opacity-30">
                        <FileText size={64} className="text-slate-300 mb-4" />
                        <p className="text-slate-500 font-black tracking-tight text-xl">No Records Found</p>
                        <p className="text-slate-400 text-sm font-medium mt-1">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-between px-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Showing {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, total)} of {total} results
          </p>
          <div className="flex space-x-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              className={`px-4 py-2 border rounded-xl font-bold text-xs transition-all ${page === 1 ? 'border-slate-50 text-slate-200 cursor-not-allowed' : 'border-slate-100 text-slate-400 hover:bg-slate-50'}`}
            >
              Previous
            </button>
            <button 
              disabled={page * pageSize >= total}
              onClick={() => setPage(p => p + 1)} 
              className={`px-4 py-2 border rounded-xl font-bold text-xs transition-all ${page * pageSize >= total ? 'border-slate-50 text-slate-200 cursor-not-allowed' : 'border-slate-100 text-slate-700 hover:bg-slate-50'}`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-5xl w-full bg-white rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-6 right-6 z-10">
              <button 
                onClick={() => setSelectedImage(null)}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-all"
              >
                <X size={24} />
              </button>
            </div>
            <img src={selectedImage} alt="Violation Evidence" className="w-full h-auto max-h-[85vh] object-contain bg-slate-100" />
            <div className="p-8 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Violation Evidence</h3>
                <p className="text-slate-500 font-medium text-sm mt-1">Direct snapshot from detection engine at the time of infraction.</p>
              </div>
              <button 
                onClick={() => window.open(selectedImage, '_blank')}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
              >
                <Download size={18} />
                <span>Download HD</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm" onClick={() => setSelectedVideo(null)}>
          <div className="relative max-w-5xl w-full bg-white rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-6 right-6 z-10">
              <button 
                onClick={() => setSelectedVideo(null)}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-all"
              >
                <X size={24} />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center">
              <video 
                src={selectedVideo} 
                controls 
                autoPlay 
                className="w-full h-full max-h-[75vh]"
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <div className="p-8 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Full Processed Video</h3>
                <p className="text-slate-500 font-medium text-sm mt-1">Review the entire detection sequence with annotated bounding boxes.</p>
              </div>
              <button 
                onClick={() => window.open(selectedVideo, '_blank')}
                className="flex items-center space-x-2 bg-rose-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-rose-700 transition-all shadow-lg shadow-rose-500/20"
              >
                <Download size={18} />
                <span>Download Result</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
