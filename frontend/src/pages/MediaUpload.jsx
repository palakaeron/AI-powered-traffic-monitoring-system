import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Upload, 
  Image as ImageIcon, 
  Video, 
  Camera, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  FileVideo,
  Play,
  X,
  Zap,
  ShieldCheck,
  CreditCard,
  Download,
  ScanLine
} from 'lucide-react';

export default function MediaUpload() {
  const [activeTab, setActiveTab] = useState('image');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const [liveLogs, setLiveLogs] = useState([]);

  const fileInputRef = useRef(null);

  useEffect(() => {
    let socket;
    if (isLive) {
      socket = new WebSocket('ws://localhost:8000/ws/alerts');
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setLiveLogs(prev => [data, ...prev].slice(0, 5));
      };
      return () => { if (socket) socket.close(); };
    }
  }, [isLive]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setIsLive(false);
    }
  };

  const uploadImage = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8000/upload-image', formData);
      setResult({
        type: 'image',
        url: `http://localhost:8000/processed-image/${res.data.job_id}`,
        data: res.data
      });
    } catch (err) {
      console.error(err);
      alert('Error connecting to backend API');
    } finally {
      setLoading(false);
    }
  };

  const uploadVideo = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8000/upload-video', formData);
      const jobId = res.data.job_id;
      
      const interval = setInterval(async () => {
        try {
          const statusRes = await axios.get(`http://localhost:8000/processing-status/${jobId}`);
          setProgress(statusRes.data.progress);
          
          if (statusRes.data.status === 'completed') {
            clearInterval(interval);
            setResult({
              type: 'video',
              url: `http://localhost:8000/processed-video/${jobId}`,
              data: statusRes.data
            });
            setLoading(false);
          }
        } catch (e) {
          clearInterval(interval);
          setLoading(false);
        }
      }, 2000);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const toggleLive = () => {
    setIsLive(!isLive);
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Detection Center</h2>
        <p className="text-slate-500 font-medium">Process media files or start live monitoring session.</p>
      </div>

      {/* Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-100 card-shadow flex max-w-lg">
        {[
          { id: 'image', label: 'Image', icon: ImageIcon },
          { id: 'video', label: 'Video', icon: Video },
          { id: 'live', label: 'Live Cam', icon: Camera }
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => { 
              if (tab.id === 'live') toggleLive();
              else {
                setActiveTab(tab.id); 
                setFile(null); 
                setPreview(null); 
                setResult(null);
                setIsLive(false);
              }
            }}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold transition-all duration-200 ${((activeTab === tab.id && !isLive) || (tab.id === 'live' && isLive)) ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
          >
            <tab.icon size={18} />
            <span className="text-sm">{tab.label}</span>
          </button>
        ))}
      </div>

      {!result && !isLive && (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border-2 border-dashed border-slate-200 rounded-[32px] p-16 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group relative overflow-hidden"
        >
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef}
            accept={activeTab === 'image' ? 'image/*' : 'video/*'} 
            onChange={handleFileChange} 
          />
          
          {preview ? (
            <div className="space-y-8 relative z-10" onClick={(e) => e.stopPropagation()}>
              <div className="relative inline-block">
                {activeTab === 'image' ? (
                  <img src={preview} alt="Preview" className="max-h-72 rounded-2xl shadow-2xl border-4 border-white" />
                ) : (
                  <video src={preview} className="max-h-72 rounded-2xl shadow-2xl border-4 border-white" />
                )}
                <button 
                  onClick={() => { setFile(null); setPreview(null); }}
                  className="absolute -top-3 -right-3 w-8 h-8 bg-white text-slate-400 hover:text-red-500 rounded-full shadow-lg border border-slate-100 flex items-center justify-center transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div className="flex justify-center">
                <button 
                  onClick={activeTab === 'image' ? uploadImage : uploadVideo}
                  disabled={loading}
                  className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg flex items-center space-x-3 shadow-xl shadow-blue-600/30 disabled:opacity-50 transition-all active:scale-95"
                >
                  {loading ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      <span>{activeTab === 'video' ? `Processing ${progress}%` : 'Analyzing...'}</span>
                    </>
                  ) : (
                    <>
                      <Zap size={24} />
                      <span>Execute Detection</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center mx-auto text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                {activeTab === 'image' ? <ImageIcon size={40} /> : <FileVideo size={40} />}
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Drop your {activeTab} here</h3>
                <p className="text-slate-400 font-bold mt-2">or click to browse your local files</p>
              </div>
              <div className="inline-flex items-center space-x-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-widest">
                Supported formats: {activeTab === 'image' ? 'JPG, PNG, WEBP' : 'MP4, MOV'}
              </div>
            </div>
          )}
        </div>
      )}

      {isLive && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 relative aspect-video bg-slate-900 rounded-[32px] border-4 border-white card-shadow overflow-hidden group">
            <img 
              src="http://localhost:8000/live-stream" 
              alt="Live Feed" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden absolute inset-0 flex flex-col items-center justify-center text-white bg-slate-900 space-y-4">
              <Camera size={64} className="text-slate-700" />
              <p className="text-lg font-bold opacity-50 tracking-tight">Camera Feed Disconnected</p>
            </div>
            
            <div className="absolute top-6 left-6 flex items-center space-x-3 bg-red-600/90 backdrop-blur px-4 py-2 rounded-full text-white text-xs font-black tracking-widest uppercase animate-pulse shadow-lg">
              <span className="w-2.5 h-2.5 bg-white rounded-full"></span>
              <span>Live Analysis Active</span>
            </div>
            
            <div className="absolute bottom-6 right-6 flex space-x-2">
              <button className="p-3 bg-white/10 backdrop-blur hover:bg-white/20 text-white rounded-xl transition-all">
                <Play size={20} />
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-slate-100 card-shadow">
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center tracking-tight">
              <ShieldCheck size={24} className="text-blue-600 mr-2" />
              Live Events
            </h3>
            <div className="space-y-4">
              {liveLogs.length > 0 ? liveLogs.map(log => (
                <div key={log.id} className="p-4 bg-slate-50 rounded-2xl border-l-4 border-red-500 animate-in slide-in-from-right duration-300">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{log.status}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{log.time}</span>
                  </div>
                  <p className="text-lg font-black font-mono text-slate-700 uppercase tracking-tight">{log.plate}</p>
                </div>
              )) : (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center py-12">
                  <p className="text-slate-400 font-bold text-sm">Monitoring stream for helmet violations...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white p-4 rounded-[32px] border border-slate-100 card-shadow">
            <div className="flex items-center justify-between mb-4 px-4 pt-2">
              <h3 className="text-lg font-black text-slate-800 tracking-tight uppercase tracking-widest text-xs opacity-50">Processed Inference</h3>
              <div className="flex space-x-2">
                <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">YOLO11-ENHANCED</span>
              </div>
            </div>
            {result.type === 'image' ? (
              <img src={result.url} alt="Result" className="w-full rounded-2xl border border-slate-50 shadow-inner" />
            ) : (
              <div className="bg-black rounded-2xl overflow-hidden aspect-video flex flex-col items-center justify-center">
                <video controls className="w-full flex-1" key={result.url}>
                  <source src={result.url} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <div className="bg-slate-900 p-4 w-full flex items-center justify-between border-t border-white/10">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">Inference Playback</span>
                  </div>
                  <button 
                    onClick={() => window.open(result.url, '_blank')}
                    className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-lg text-[10px] font-black transition-all"
                  >
                    <Download size={14} />
                    <span>DOWNLOAD RESULT</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 card-shadow h-full flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Security Audit</h3>
                <div className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${result.data.violation_status === 'Safe' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                  {result.data.violation_status === 'Safe' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  <span>{result.data.violation_status}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Riders</p>
                  <p className="text-3xl font-black text-slate-800 mt-1">{result.data.rider_count || 0}</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Alerts</p>
                  <p className="text-3xl font-black text-red-600 mt-1">{result.data.total_violations || 0}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[400px] scrollbar-hide">
                {((result.type === 'image' && result.data?.detections?.violations?.length > 0) || (result.type === 'video' && result.data?.violation_details?.length > 0)) ? (
                  <>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest sticky top-0 bg-white py-2">Detailed Infractions</p>
                    {(result.type === 'image' ? (result.data?.detections?.violations || []) : (result.data?.violation_details || [])).map((v, i) => (
                      <div key={i} className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-red-200 transition-colors group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="bg-red-50 text-red-600 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">
                            {v.status}
                          </div>
                          <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">
                            CONF {((v.confidence || 0) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                              <CreditCard size={20} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identified Plate</p>
                              <p className="text-xl font-black text-slate-800 font-mono tracking-tight uppercase">{v.plate_text || 'NOT_CAPTURED'}</p>
                            </div>
                          </div>
                          {result.type === 'video' && v.snapshot_url && (
                            <button 
                              onClick={() => window.open(v.snapshot_url, '_blank')}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                              title="View Evidence Snapshot"
                            >
                              <ImageIcon size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="py-8 text-center bg-emerald-50 rounded-2xl border border-emerald-100 h-full flex flex-col items-center justify-center">
                    <CheckCircle2 size={40} className="text-emerald-500 mb-3" />
                    <p className="text-sm font-bold text-emerald-700 uppercase tracking-wider">No Violations Detected</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => { setResult(null); setFile(null); setPreview(null); setIsLive(false); }}
                className="w-full mt-8 py-4 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl font-black transition-all active:scale-[0.98] shadow-lg shadow-slate-200"
              >
                Reset Scanner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
