import React, { useState } from 'react';
import { CourseData, Student } from '../data/mockData';
import { 
  Users, 
  Search, 
  Filter, 
  Calendar, 
  Mail, 
  ChevronRight, 
  Sparkles, 
  GraduationCap, 
  ArrowUpDown,
  FileText
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';

interface RosterPageProps {
  course: CourseData;
  onSelectStudent: (student: Student) => void;
  onScheduleMeeting: (student: Student) => void;
  onSendInterventionPack: (student: Student) => void;
  onGenerateWeeklyInsight?: (student: Student) => void;
}

export const RosterPage: React.FC<RosterPageProps> = ({
  course,
  onSelectStudent,
  onScheduleMeeting,
  onSendInterventionPack,
  onGenerateWeeklyInsight,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTier, setFilterTier] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'riskScore' | 'predictedExamScore' | 'attendance'>('riskScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [batchNotice, setBatchNotice] = useState<string | null>(null);

  const filteredStudents = course.students
    .filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase());
      if (filterTier === 'all') return matchesSearch;
      return matchesSearch && s.engagementCategory === filterTier;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'riskScore') {
        comparison = a.riskScore - b.riskScore;
      } else if (sortBy === 'predictedExamScore') {
        comparison = a.predictedExamScore - b.predictedExamScore;
      } else if (sortBy === 'attendance') {
        comparison = a.attendanceRate - b.attendanceRate;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      {batchNotice && (
        <div className="bg-emerald-600 text-white text-xs py-2 px-4 rounded-xl text-center font-medium shadow-md flex items-center justify-center gap-2 animate-in fade-in">
          <FileText className="w-4 h-4 text-emerald-200" />
          <span>{batchNotice}</span>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Complete Cohort Roster & Diagnostic Dossiers
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold tabular-nums">
              {course.enrolledCount} Enrolled ({course.activeToday} Active)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Individual student profiles with multi-factor risk scores, attendance percentages, and formative quiz mastery histories.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              if (onGenerateWeeklyInsight && course.students.length > 0) {
                onGenerateWeeklyInsight(course.students[0]);
              }
              setBatchNotice(`Weekly Insight PDF generation initiated for all ${course.students.length} students!`);
              setTimeout(() => setBatchNotice(null), 4000);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/30 transition-all shrink-0"
            title="Generate and preview Weekly Insight PDFs for the cohort"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Weekly Insight PDFs ({course.students.length})</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-48 sm:w-56"
            />
          </div>

          <div className="flex items-center p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setFilterTier('all')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                filterTier === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Tiers
            </button>
            <button
              onClick={() => setFilterTier('High')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                filterTier === 'High' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              High Engagement
            </button>
            <button
              onClick={() => setFilterTier('Medium')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                filterTier === 'Medium' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Medium
            </button>
            <button
              onClick={() => setFilterTier('Low')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                filterTier === 'Low' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Low / At-Risk
            </button>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider select-none">
                <th className="py-3 px-3 cursor-pointer" onClick={() => toggleSort('name')}>
                  <div className="flex items-center gap-1 hover:text-white">
                    <span>Student</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer" onClick={() => toggleSort('riskScore')}>
                  <div className="flex items-center gap-1 hover:text-white">
                    <span>Risk Level</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort('attendance')}>
                  <div className="flex items-center justify-end gap-1 hover:text-white">
                    <span>Attendance</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-right">Quiz Avg</th>
                <th className="py-3 px-3 text-right cursor-pointer" onClick={() => toggleSort('predictedExamScore')}>
                  <div className="flex items-center justify-end gap-1 hover:text-white">
                    <span>Predicted Exam</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Attention</th>
                <th className="py-3 px-3">Intervention Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredStudents.map((student) => {
                const isHigh = student.riskCategory === 'High';
                return (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    className="hover:bg-slate-850/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <AvatarBadge name={student.name} size="sm" />
                        <div>
                          <span className="font-bold text-white group-hover:text-indigo-300 block">
                            {student.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {student.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold tabular-nums inline-block ${
                        isHigh
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : student.riskCategory === 'Moderate'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {student.riskScore}% {student.riskCategory}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-200">
                      <span className={student.attendanceRate < 70 ? 'text-rose-400 font-bold' : ''}>
                        {student.attendanceRate}%
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-200">
                      <span className={student.avgQuizScore < 60 ? 'text-rose-400 font-bold' : ''}>
                        {student.avgQuizScore}%
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums font-extrabold text-amber-400">
                      {student.predictedExamScore}%
                    </td>

                    <td className="py-3 px-3 text-center tabular-nums text-slate-300">
                      {student.attentionIndex}%
                    </td>

                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                        student.interventionStatus === 'Action Required' ? 'bg-rose-500/10 text-rose-400' :
                        student.interventionStatus === 'Scheduled' ? 'bg-amber-500/10 text-amber-300' :
                        student.interventionStatus === 'In Progress' ? 'bg-indigo-500/10 text-indigo-300' :
                        'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {student.interventionStatus}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {onGenerateWeeklyInsight && (
                          <button
                            onClick={() => onGenerateWeeklyInsight(student)}
                            className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-colors cursor-pointer border border-indigo-500/30"
                            title="Generate Summarized Weekly Insight PDF"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onScheduleMeeting(student)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="Schedule 1:1 Intervention Call"
                        >
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        </button>
                        <button
                          onClick={() => onSendInterventionPack(student)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="Send Targeted Diagnostic Review"
                        >
                          <Mail className="w-3.5 h-3.5 text-cyan-400" />
                        </button>
                        <button
                          onClick={() => onSelectStudent(student)}
                          className="px-2 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          Dossier
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
