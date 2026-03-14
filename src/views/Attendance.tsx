import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  QrCode, 
  UserCheck, 
  Camera, 
  Search, 
  Filter,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import socket from '../socket';
import { useAuth } from '../App';

export default function Attendance() {
  const [view, setView] = useState<'manual' | 'qr' | 'face'>('manual');
  const [selectedClass, setSelectedClass] = useState('10-A');
  const [cameraActive, setCameraActive] = useState(false);
  const { userData } = useAuth();

  const [students, setStudents] = useState([
    { id: '1', name: 'Arjun Kumar', roll: '101', status: 'pending' },
    { id: '2', name: 'Priya Sharma', roll: '102', status: 'present' },
    { id: '3', name: 'Rahul Singh', roll: '103', status: 'absent' },
    { id: '4', name: 'Anjali Gupta', roll: '104', status: 'pending' },
    { id: '5', name: 'Vikram Aditya', roll: '105', status: 'present' },
  ]);

  const markAttendance = (studentId: string, status: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Update local state
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status } : s));

    // Emit real-time event
    socket.emit('new-attendance', {
      studentId,
      studentName: student.name,
      classId: selectedClass,
      schoolId: userData?.schoolId || 'demo-school',
      status,
      timestamp: new Date().toISOString(),
      markedBy: userData?.name
    });
  };

  const startCamera = () => {
    setCameraActive(true);
    // In a real app, this would call navigator.mediaDevices.getUserMedia
    console.log("Camera started");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold text-stone-900">Mark Attendance</h2>
          <p className="text-stone-500">Select a method to record attendance for Class {selectedClass}.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-stone-200 shadow-sm">
          <button 
            onClick={() => setView('manual')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'manual' ? 'bg-stone-900 text-white shadow-lg' : 'text-stone-500 hover:bg-stone-50'}`}
          >
            <UserCheck size={18} />
            Manual
          </button>
          <button 
            onClick={() => setView('qr')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'qr' ? 'bg-stone-900 text-white shadow-lg' : 'text-stone-500 hover:bg-stone-50'}`}
          >
            <QrCode size={18} />
            QR Code
          </button>
          <button 
            onClick={() => setView('face')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'face' ? 'bg-stone-900 text-white shadow-lg' : 'text-stone-500 hover:bg-stone-50'}`}
          >
            <Camera size={18} />
            AI Face
          </button>
        </div>
      </div>

      {view === 'manual' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 bg-stone-50 px-4 py-2 rounded-xl border border-stone-200 w-full md:w-96">
              <Search size={18} className="text-stone-400" />
              <input type="text" placeholder="Search student..." className="bg-transparent border-none focus:outline-none text-sm w-full" />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors">
              Submit Attendance
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-8 py-4 font-semibold">Roll No</th>
                  <th className="px-8 py-4 font-semibold">Student Name</th>
                  <th className="px-8 py-4 font-semibold">Status</th>
                  <th className="px-8 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="px-8 py-4 text-sm font-mono text-stone-500">{student.roll}</td>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-stone-100 rounded-full flex items-center justify-center text-xs font-bold text-stone-600">
                          {student.name[0]}
                        </div>
                        <span className="text-sm font-bold text-stone-900">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className={`text-xs font-bold px-2 py-1 rounded-lg capitalize ${
                        student.status === 'present' ? 'bg-emerald-50 text-emerald-600' : 
                        student.status === 'absent' ? 'bg-rose-50 text-rose-600' : 'bg-stone-100 text-stone-500'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => markAttendance(student.id, 'present')}
                          className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors" title="Present"
                        >
                          <CheckCircle2 size={20} />
                        </button>
                        <button 
                          onClick={() => markAttendance(student.id, 'absent')}
                          className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors" title="Absent"
                        >
                          <XCircle size={20} />
                        </button>
                        <button 
                          onClick={() => markAttendance(student.id, 'late')}
                          className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors" title="Late"
                        >
                          <Clock size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {view === 'qr' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-12 bg-white rounded-3xl border border-stone-200 shadow-sm"
        >
          <div className="bg-stone-50 p-8 rounded-3xl border-2 border-dashed border-stone-200 mb-6">
            <QRCodeSVG 
              value={`attendance-session-${selectedClass}-${new Date().toISOString().split('T')[0]}`} 
              size={256}
              level="H"
              includeMargin={true}
            />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">Scan to Mark Attendance</h3>
          <p className="text-stone-500 text-center max-w-xs mb-8">
            Students can scan this QR code using their mobile app to mark themselves present.
          </p>
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-bold animate-pulse">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            Session Active: 14:52 remaining
          </div>
        </motion.div>
      )}

      {view === 'face' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-stone-900 rounded-3xl aspect-video relative overflow-hidden flex flex-col items-center justify-center text-white"
        >
          <Camera size={64} className="mb-4 opacity-20" />
          <p className="text-stone-400">{cameraActive ? 'Camera active. Scanning faces...' : 'Ready for AI Face Recognition'}</p>
          <div className="absolute inset-0 border-2 border-emerald-500/30 m-12 rounded-2xl pointer-events-none">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl"></div>
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
            {!cameraActive ? (
              <button 
                onClick={startCamera}
                className="bg-white text-stone-900 px-6 py-3 rounded-2xl font-bold hover:bg-stone-100 transition-all"
              >
                Start Scanning
              </button>
            ) : (
              <button 
                onClick={() => setCameraActive(false)}
                className="bg-rose-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-rose-700 transition-all"
              >
                Stop Scanning
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
