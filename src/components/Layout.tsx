import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  CalendarCheck, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Bell,
  Search,
  School
} from 'lucide-react';
import { auth } from '../firebase';
import { useAuth } from '../App';
import socket from '../socket';

import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notification, setNotification] = useState<any>(null);
  const { userData } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (userData?.schoolId) {
      socket.emit('join-school', userData.schoolId);
    } else {
      socket.emit('join-school', 'demo-school');
    }

    socket.on('new-attendance', (data) => {
      setNotification(data);
      setTimeout(() => setNotification(null), 5000);
    });

    return () => {
      socket.off('new-attendance');
    };
  }, [userData]);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/', roles: ['super-admin', 'school-admin', 'teacher', 'student', 'parent'] },
    { icon: School, label: 'Schools', path: '/schools', roles: ['super-admin'] },
    { icon: BookOpen, label: 'Classes', path: '/classes', roles: ['school-admin', 'teacher'] },
    { icon: Users, label: 'Students', path: '/students', roles: ['school-admin', 'teacher'] },
    { icon: CalendarCheck, label: 'Attendance', path: '/attendance', roles: ['teacher', 'student', 'parent'] },
    { icon: Settings, label: 'Settings', path: '/settings', roles: ['super-admin', 'school-admin', 'teacher', 'student', 'parent'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(userData?.role));

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-stone-200 transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white shrink-0">
            <School size={18} />
          </div>
          {isSidebarOpen && <span className="font-serif font-bold text-xl text-stone-900">EduTrack</span>}
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {filteredMenu.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-colors group ${
                location.pathname === item.path 
                ? 'bg-emerald-50 text-emerald-600' 
                : 'text-stone-600 hover:bg-stone-50 hover:text-emerald-600'
              }`}
            >
              <item.icon size={22} className="shrink-0" />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-stone-100">
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-4 p-3 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut size={22} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Navbar */}
        <header className="h-20 bg-white border-b border-stone-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-stone-100 rounded-lg text-stone-500"
            >
              <Menu size={20} />
            </button>
            <div className="hidden md:flex items-center gap-2 bg-stone-50 px-4 py-2 rounded-xl border border-stone-200 w-64">
              <Search size={18} className="text-stone-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none focus:outline-none text-sm w-full"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-stone-100 rounded-lg text-stone-500 relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-stone-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-stone-900">{userData?.name}</p>
                <p className="text-xs text-stone-500 capitalize">{userData?.role.replace('-', ' ')}</p>
              </div>
              <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden border border-stone-300">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userData?.email}`} 
                  alt="avatar" 
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 overflow-y-auto relative">
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: 50, x: '-50%' }}
                animate={{ opacity: 1, y: 0, x: '-50%' }}
                exit={{ opacity: 0, y: 50, x: '-50%' }}
                className="fixed bottom-8 left-1/2 z-50 bg-stone-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10 min-w-[320px]"
              >
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                  <CalendarCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">{notification.studentName} marked {notification.status}</p>
                  <p className="text-xs text-stone-400">Class {notification.classId} • Marked by {notification.markedBy}</p>
                </div>
                <button 
                  onClick={() => setNotification(null)}
                  className="ml-auto p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          {children}
        </div>
      </main>
    </div>
  );
}
