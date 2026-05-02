import React, { useState, useEffect } from 'react';
import { Camera, VideoOff, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function LiveDetection() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [liveLogs, setLiveLogs] = useState([]);

  // In a real scenario, we might use WebSockets to get live log updates
  // For this demo, we'll just show the stream and some dummy live events
  
  useEffect(() => {
    let socket;
    if (isStreaming) {
      socket = new WebSocket('ws://localhost:8000/ws/alerts');
      
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setLiveLogs(prev => [data, ...prev].slice(0, 5));
      };

      socket.onerror = (error) => {
        console.error('WebSocket Error:', error);
      };

      return () => {
        if (socket) socket.close();
      };
    }
  }, [isStreaming]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Live Detection</h2>
          <p className="text-slate-400">Real-time surveillance from connected camera.</p>
        </div>
        <button 
          onClick={() => setIsStreaming(!isStreaming)}
          className={`px-6 py-3 rounded-xl font-bold flex items-center space-x-2 transition-all ${isStreaming ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
        >
          {isStreaming ? (
            <>
              <VideoOff size={20} />
              <span>Stop Stream</span>
            </>
          ) : (
            <>
              <Camera size={20} />
              <span>Start Live Stream</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 relative aspect-video bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
          {isStreaming ? (
            <img 
              src="http://localhost:8000/live-stream" 
              alt="Live Stream" 
              className="w-full h-full object-cover"
              onError={() => {
                setIsStreaming(false);
                alert("Could not connect to camera stream. Make sure the backend is running and camera is accessible.");
              }}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 space-y-4">
              <Camera size={64} className="opacity-20" />
              <p className="text-lg font-medium">Stream is offline</p>
            </div>
          )}
          
          {isStreaming && (
            <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 px-3 py-1 rounded-full text-white text-xs font-bold animate-pulse">
              <span className="w-2 h-2 bg-white rounded-full"></span>
              <span>LIVE FEED</span>
            </div>
          )}
        </div>

        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <AlertTriangle size={20} className="text-amber-500 mr-2" />
            Live Violation Log
          </h3>
          
          <div className="space-y-4">
            {isStreaming ? (
              liveLogs.length > 0 ? liveLogs.map(log => (
                <div key={log.id} className="p-4 bg-slate-900/80 rounded-xl border-l-4 border-red-500 animate-in slide-in-from-right duration-300">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-red-500">{log.status}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{log.time}</span>
                  </div>
                  <p className="text-lg font-bold font-mono tracking-wider">{log.plate}</p>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <ShieldCheck size={48} className="opacity-20 mb-4" />
                  <p className="text-sm">Monitoring for violations...</p>
                </div>
              )
            ) : (
              <p className="text-slate-500 text-center py-20">Start stream to see live logs.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
