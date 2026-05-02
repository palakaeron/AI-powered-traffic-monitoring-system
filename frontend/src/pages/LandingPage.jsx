import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart, Camera, ArrowRight, ShieldAlert } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="bg-white p-8 rounded-3xl border border-slate-100 card-shadow hover:translate-y-[-4px] transition-all duration-300">
    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
      <Icon size={28} />
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">{description}</p>
  </div>
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white selection:bg-blue-100">
      {/* Top Navbar */}
      <nav className="h-20 border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-xl z-50">
        <div className="container mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <ShieldCheck className="text-white" size={20} />
            </div>
            <span className="text-xl font-black text-slate-800 tracking-tight">GuardEye</span>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">Technology</a>
            <a href="#about" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">Case Studies</a>
            <Link to="/dashboard" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/25 active:scale-95">
              Launch Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Abstract background elements */}
        <div className="absolute top-20 right-[-10%] w-[500px] h-[500px] bg-blue-50 rounded-full blur-[120px] opacity-60 pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-indigo-50 rounded-full blur-[100px] opacity-60 pointer-events-none" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full mb-8 border border-blue-100">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
              <span className="text-blue-700 text-[10px] font-black uppercase tracking-widest">Advanced Vision Intelligence</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-[1.05]">
              AI Enforcement for <br />
              <span className="text-blue-600">Road Safety.</span>
            </h1>
            
            <p className="text-xl text-slate-500 mb-12 leading-relaxed max-w-2xl mx-auto">
              Deploy state-of-the-art YOLO11 detection and EasyOCR to automate helmet compliance. 
              Real-time monitoring for a safer tomorrow.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/detection" 
                className="group px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg transition-all shadow-xl shadow-blue-500/30 flex items-center space-x-3 active:scale-95"
              >
                <span>Start Detection</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/dashboard" 
                className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 rounded-2xl font-bold text-lg border border-slate-200 transition-all active:scale-95"
              >
                View Analytics
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-50 py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="text-4xl font-black text-slate-800 mb-1">98.4%</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Accuracy</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black text-slate-800 mb-1">20ms</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Latency</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black text-slate-800 mb-1">24/7</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Monitoring</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black text-slate-800 mb-1">0.1s</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">OCR Speed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Powerful Features</h2>
            <div className="h-1.5 w-20 bg-blue-600 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={ShieldAlert}
              title="Violation Alerts"
              description="Automatically flags riders without helmets or using non-standard headgear."
            />
            <FeatureCard 
              icon={Camera}
              title="LPR Technology"
              description="License Plate Recognition identifies vehicles associated with violations instantly."
            />
            <FeatureCard 
              icon={Zap}
              title="Real-time Engine"
              description="Optimized YOLO11 inference for sub-second detection in high-traffic areas."
            />
            <FeatureCard 
              icon={BarChart}
              title="Audit Logs"
              description="Comprehensive archival of all incidents with evidence snapshots and OCR data."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 text-center border-t border-slate-800">
        <div className="flex items-center justify-center space-x-2 mb-6">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <ShieldCheck className="text-white" size={18} />
          </div>
          <span className="text-lg font-black text-white tracking-tight">GuardEye</span>
        </div>
        <p className="text-slate-500 text-sm font-medium">© 2026 Traffic Intelligence Systems. All rights reserved.</p>
      </footer>
    </div>
  );
}
