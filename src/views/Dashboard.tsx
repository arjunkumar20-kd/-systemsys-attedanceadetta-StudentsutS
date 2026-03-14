import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  School, 
  CalendarCheck, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../App';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import socket from '../socket';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function Dashboard() {
  const { userData } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentAttendance, setRecentAttendance] = useState<any[]>([]);

  useEffect(() => {
    if (!userData) return;

    // Join school room for real-time updates
    socket.emit('join-school', userData.schoolId || 'demo-school');

    const fetchDashboardData = async () => {
      if (!userData) return;

      // Mock data for demo if no real data exists
      const mockStats = {
        'super-admin': [
          { label: 'Total Schools', value: '124', icon: School, color: 'bg-blue-500' },
          { label: 'Total Students', value: '45,230', icon: Users, color: 'bg-emerald-500' },
          { label: 'Revenue', value: '$12,450', icon: TrendingUp, color: 'bg-amber-500' },
          { label: 'Active Trials', value: '12', icon: Clock, color: 'bg-purple-500' },
        ],
        'school-admin': [
          { label: 'Total Students', value: '1,240', icon: Users, color: 'bg-blue-500' },
          { label: 'Teachers', value: '86', icon: School, color: 'bg-emerald-500' },
          { label: 'Today Attendance', value: '94%', icon: CalendarCheck, color: 'bg-amber-500' },
          { label: 'Classes', value: '24', icon: TrendingUp, color: 'bg-purple-500' },
        ],
        'teacher': [
          { label: 'My Students', value: '42', icon: Users, color: 'bg-blue-500' },
          { label: 'Attendance Rate', value: '98%', icon: CalendarCheck, color: 'bg-emerald-500' },
          { label: 'Pending Reports', value: '2', icon: AlertCircle, color: 'bg-amber-500' },
          { label: 'Classes Today', value: '4', icon: Clock, color: 'bg-purple-500' },
        ],
        'student': [
          { label: 'Attendance', value: '92%', icon: CheckCircle2, color: 'bg-emerald-500' },
          { label: 'Days Present', value: '18', icon: CalendarCheck, color: 'bg-blue-500' },
          { label: 'Days Absent', value: '2', icon: XCircle, color: 'bg-rose-500' },
          { label: 'Rank in Class', value: '5th', icon: TrendingUp, color: 'bg-amber-500' },
        ],
        'parent': [
          { label: 'Child Attendance', value: '95%', icon: CalendarCheck, color: 'bg-emerald-500' },
          { label: 'Days Present', value: '19', icon: CheckCircle2, color: 'bg-blue-500' },
          { label: 'Days Absent', value: '1', icon: XCircle, color: 'bg-rose-500' },
          { label: 'Teacher Notes', value: '3', icon: AlertCircle, color: 'bg-amber-500' },
        ]
      };

      setStats(mockStats[userData.role as keyof typeof mockStats] || mockStats['student']);

      // Fetch recent attendance (mocked for now)
      setRecentAttendance([
        { id: 1, name: 'John Doe', class: '10-A', time: '08:15 AM', status: 'Present', method: 'Face ID' },
        { id: 2, name: 'Jane Smith', class: '10-A', time: '08:20 AM', status: 'Present', method: 'QR Scan' },
        { id: 3, name: 'Mike Ross', class: '10-A', time: '08:45 AM', status: 'Late', method: 'Manual' },
        { id: 4, name: 'Sarah Connor', class: '10-A', time: '-', status: 'Absent', method: '-' },
      ]);
    };

    fetchDashboardData();

    // Listen for real-time attendance
    socket.on('new-attendance', (data) => {
      // Update recent attendance list for everyone in the school
      setRecentAttendance(prev => {
        const newItem = {
          id: Date.now(),
          name: data.studentName,
          class: data.classId,
          time: new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: data.status.charAt(0).toUpperCase() + data.status.slice(1),
          method: 'Real-time'
        };
        return [newItem, ...prev].slice(0, 10);
      });

      // Update stats if it's the current student or parent's child
      if (userData.role === 'student' || userData.role === 'parent') {
        setStats((prevStats: any) => {
          if (!prevStats) return prevStats;
          return prevStats.map((stat: any) => {
            if (stat.label === 'Days Present' && data.status === 'present') {
              return { ...stat, value: (parseInt(stat.value) + 1).toString() };
            }
            if (stat.label === 'Days Absent' && data.status === 'absent') {
              return { ...stat, value: (parseInt(stat.value) + 1).toString() };
            }
            return stat;
          });
        });
      }
    });

    return () => {
      socket.off('new-attendance');
    };
  }, [userData]);

  const chartData = [
    { name: 'Mon', attendance: 95 },
    { name: 'Tue', attendance: 92 },
    { name: 'Wed', attendance: 98 },
    { name: 'Thu', attendance: 94 },
    { name: 'Fri', attendance: 90 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-serif font-bold text-stone-900">Welcome back, {userData?.name}</h2>
        <p className="text-stone-500">Here's what's happening in your school today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats?.map((stat: any, index: number) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-2xl text-white`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">+12%</span>
            </div>
            <p className="text-stone-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-stone-900 mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-stone-900">Attendance Overview</h3>
            <select className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none">
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="attendance" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAttendance)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
          <h3 className="text-lg font-bold text-stone-900 mb-6">Recent Attendance</h3>
          <div className="space-y-6">
            {recentAttendance.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-600 font-bold">
                    {item.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-900">{item.name}</p>
                    <p className="text-xs text-stone-500">{item.class} • {item.method}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    item.status === 'Present' ? 'bg-emerald-50 text-emerald-600' : 
                    item.status === 'Late' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                  }`}>
                    {item.status}
                  </p>
                  <p className="text-[10px] text-stone-400 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 text-sm font-bold text-emerald-600 bg-emerald-50 rounded-2xl hover:bg-emerald-100 transition-colors">
            View All Records
          </button>
        </div>
      </div>
    </div>
  );
}
