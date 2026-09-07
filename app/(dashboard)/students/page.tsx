"use client";

import React, { useEffect, useState } from 'react';
import StudentHeroBanner from '@/components/students/StudentHeroBanner';
import StudentStatCards from '@/components/students/StudentStatCards';
import StudentScheduleCard from '@/components/students/StudentScheduleCard';
import StudentGradesOverview from '@/components/students/StudentGradesOverview';
import StudentAttendanceChart from '@/components/students/StudentAttendanceChart';
import StudentAnnouncementsAndDeadlines from '@/components/students/StudentAnnouncementsAndDeadlines';
import { StudentsRosterTable } from '@/components/students/StudentsRosterTable';
import { Sparkles, Download, MessageSquare, BookOpen, RefreshCw, TableProperties, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentDashboardPage() {
  const [studentName, setStudentName] = useState('Alex Harrison');
  const [studentCode, setStudentCode] = useState('STU-849201');
  const [userRole, setUserRole] = useState<string>('STUDENT');
  const [viewMode, setViewMode] = useState<'ROSTER' | 'PORTAL'>('ROSTER');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          if (user.role) {
            setUserRole(user.role);
            // If student, default to PORTAL. If admin/teacher/superadmin, default to ROSTER.
            if (user.role === 'STUDENT') {
              setViewMode('PORTAL');
            } else {
              setViewMode('ROSTER');
            }
          }
          if (user.firstName) {
            setStudentName(`${user.firstName} ${user.lastName || ''}`.trim());
          }
          if (user.studentCode) {
            setStudentCode(user.studentCode);
          } else if (user.student?.studentCode) {
            setStudentCode(user.student.studentCode);
          }
        }
      } catch (e) {
        console.error('Failed to parse user from storage', e);
      }
    }
  }, []);

  const handleDownloadReport = () => {
    toast.success('Downloading Official Academic Transcript...', {
      icon: '📄',
    });
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-16">
      {/* View Mode Switcher (For Multi-role flexibility) */}


      {/* View Mode: Administrative Students Roster & AI Risk Evaluation */}
      {viewMode === 'ROSTER' ? (
        <StudentsRosterTable />
      ) : (
        /* View Mode: Personalized Student Academic Portal */
        <>
          {/* Top Student Welcome Banner */}
          <StudentHeroBanner
            studentName={studentName}
            studentCode={studentCode}
            gradeLevel="Grade 11 - STEM & Advanced Track"
            academicYear="Academic Year 2025 - 2026"
          />

          {/* Quick Action Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Live Academic Overview
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#1D70B8]" />
                <span>Transcript PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  toast('Advising messaging center will open in sidebar', {
                    icon: '💬',
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-3.5 py-2 text-xs font-bold text-white shadow-2xs hover:opacity-90 transition-all cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Contact Academic Advisor</span>
              </button>
            </div>
          </div>

          {/* Stat Cards Grid */}
          <StudentStatCards
            gpa={3.88}
            gpaScale={4.0}
            attendanceRate="97.4%"
            presentDays={142}
            totalDays={146}
            enrolledSubjectsCount={6}
            pendingAssignmentsCount={2}
          />

          {/* Main Content Grid: Schedule & Grades */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left (7 cols): Daily Timetable Schedule */}
            <div className="lg:col-span-7">
              <StudentScheduleCard />
            </div>

            {/* Right (5 cols): Attendance Log & Streak */}
            <div className="lg:col-span-5">
              <StudentAttendanceChart />
            </div>
          </div>

          {/* Subject Performance and Grades Breakdown */}
          <div>
            <StudentGradesOverview />
          </div>

          {/* Announcements and Upcoming Deadlines */}
          <div>
            <StudentAnnouncementsAndDeadlines />
          </div>
        </>
      )}
    </div>
  );
}
