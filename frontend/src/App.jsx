import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ScanLine, 
  History, 
  BarChart3, 
  ShieldCheck,
  Home,
  Menu,
  Bell,
  User
} from 'lucide-react';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import MediaUpload from './pages/MediaUpload';
import ViolationLogs from './pages/ViolationLogs';
import Reports from './pages/Reports';

const SidebarLink = ({ to, icon: Icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 ${
        isActive 
          ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100' 
          : 'hover:bg-slate-50 text-slate-600 hover:text-blue-600'
      }`}
    >
      <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400'} />
      <span className="font-semibold">{label}</span>
    </Link>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/*" element={
          <div className="flex min-h-screen bg-[#f8fafc]">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-100 flex flex-col p-6 fixed h-full sidebar-shadow z-20">
              <div className="flex items-center space-x-3 mb-10 px-2">
                <div className="bg-blue-600 p-2 rounded-xl">
                  <ShieldCheck className="text-white" size={24} />
                </div>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">GuardEye <span className="text-blue-600 text-xs font-black bg-blue-50 px-1.5 py-0.5 rounded ml-1 uppercase">Pro</span></h1>
              </div>
              
              <nav className="flex-1 space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Main Menu</p>
                <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                <SidebarLink to="/detection" icon={ScanLine} label="Detection" />
                <SidebarLink to="/logs" icon={History} label="Violation Logs" />
                <SidebarLink to="/reports" icon={BarChart3} label="Analytics" />
              </nav>

              <div className="pt-6 border-t border-slate-100">
                <SidebarLink to="/" icon={Home} label="Landing Page" />
              </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
              {/* Top Header */}
              <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-10 px-8 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 lg:hidden">
                    <Menu size={20} />
                  </button>
                  <h2 className="text-lg font-bold text-slate-800">Traffic Safety Console</h2>
                </div>
                
                <div className="flex items-center space-x-6">
                  <button className="relative p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                  </button>
                  <div className="h-8 w-[1px] bg-slate-100"></div>
                  <div className="flex items-center space-x-3 cursor-pointer group">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Admin Officer</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Operations</p>
                    </div>
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <User size={20} />
                    </div>
                  </div>
                </div>
              </header>

              {/* Page Content */}
              <main className="p-8 flex-1">
                <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/detection" element={<MediaUpload />} />
                  <Route path="/logs" element={<ViolationLogs />} />
                  <Route path="/reports" element={<Reports />} />
                </Routes>
              </main>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
