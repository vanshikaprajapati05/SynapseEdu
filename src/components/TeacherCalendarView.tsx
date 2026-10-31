import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  MapPin, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Video, 
  Sparkles, 
  X, 
  GripVertical,
  Layers,
  CalendarCheck,
  CalendarDays
} from 'lucide-react';
import { CourseData, Student } from '../data/mockData';

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'revision_session' | 'meeting_1on1' | 'deadline';
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  timeSlot: string; // e.g. '10:00 - 11:00'
  attendees: string[];
  location: string;
  topic: string;
  description: string;
  priority: 'high' | 'medium' | 'normal';
  status: 'Scheduled' | 'Confirmed' | 'Pending';
}

interface TeacherCalendarViewProps {
  course: CourseData;
  onSelectStudent?: (student: Student) => void;
  onOpenScheduleModal?: (defaultTopic?: string) => void;
}

const DAYS: Array<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'> = [
  'Monday', 
  'Tuesday', 
  'Wednesday', 
  'Thursday', 
  'Friday'
];

const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00'
];

export const TeacherCalendarView: React.FC<TeacherCalendarViewProps> = ({
  course,
  onSelectStudent,
  onOpenScheduleModal,
}) => {
  // Calendar Events State
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: 'evt-1',
      title: 'Recursion Activation Records Visual Clinic',
      type: 'revision_session',
      dayOfWeek: 'Monday',
      timeSlot: '10:00 - 11:00',
      attendees: ['Aarav Sharma', 'Priya Patel', 'Manish Tiwari', '11 others'],
      location: 'Lecture Hall 101 / Hybrid',
      topic: 'Recursion & Call Stack Activation Records',
      description: 'Step-by-step visualizer walkthrough addressing the 18:45 lecture confusion spike and quiz drops.',
      priority: 'high',
      status: 'Confirmed',
    },
    {
      id: 'evt-2',
      title: '1:1 Diagnostic: Aarav Sharma',
      type: 'meeting_1on1',
      dayOfWeek: 'Monday',
      timeSlot: '14:00 - 15:00',
      attendees: ['Aarav Sharma'],
      location: 'Bharti Building, Room 402',
      topic: 'Quiz 5 Remediation & Stack Frame Traces',
      description: 'Reviewing mutual recursion memory traces and setting Personal Learning Goals.',
      priority: 'high',
      status: 'Scheduled',
    },
    {
      id: 'evt-3',
      title: 'Lab 5 Tree Recursion Code Submission',
      type: 'deadline',
      dayOfWeek: 'Tuesday',
      timeSlot: '11:00 - 12:00',
      attendees: ['Entire Class (20 students)'],
      location: 'SynapseEdu Automated Grader',
      topic: 'Dual Recursive Stack Frame Lab',
      description: 'Automated test suites evaluate stack depth and base-condition recursion safety.',
      priority: 'medium',
      status: 'Confirmed',
    },
    {
      id: 'evt-4',
      title: '1:1 Diagnostic: Manish Tiwari',
      type: 'meeting_1on1',
      dayOfWeek: 'Tuesday',
      timeSlot: '15:00 - 16:00',
      attendees: ['Manish Tiwari'],
      location: 'Google Meet / Online',
      topic: 'Dijkstra Priority Queue Negative Edges',
      description: 'Follow-up on lecture doubt at timestamp 17:30 regarding negative weight cycle edge cases.',
      priority: 'high',
      status: 'Confirmed',
    },
    {
      id: 'evt-5',
      title: 'AVL Tree Double Rotations (LR/RL) Clinic',
      type: 'revision_session',
      dayOfWeek: 'Wednesday',
      timeSlot: '14:00 - 15:00',
      attendees: ['Diya Sengupta', 'Naveen Choudhary', '9 others'],
      location: 'Seminar Room 3',
      topic: 'AVL Tree Self-Balancing Rotations',
      description: 'Hands-on pointer re-attachment exercise on whiteboard for grandchild node promotions.',
      priority: 'high',
      status: 'Scheduled',
    },
    {
      id: 'evt-6',
      title: '1:1 Attendance Check-in: Harsh Vardhan',
      type: 'meeting_1on1',
      dayOfWeek: 'Thursday',
      timeSlot: '10:00 - 11:00',
      attendees: ['Harsh Vardhan'],
      location: 'Bharti Building, Room 402',
      topic: 'Attendance Restoration & Lab Deadlines',
      description: 'Addressing consecutive lab absences and organizing milestone recovery timeline.',
      priority: 'high',
      status: 'Scheduled',
    },
    {
      id: 'evt-7',
      title: 'Faculty Walk-in Office Hours Doubt Clinic',
      type: 'revision_session',
      dayOfWeek: 'Thursday',
      timeSlot: '15:00 - 16:00',
      attendees: ['Open to All Students'],
      location: 'Bharti 402 / Meet',
      topic: 'General Syllabus Doubts & PYQ Review',
      description: 'Weekly open doubt resolution hours with Prof. Rajesh Kothari.',
      priority: 'normal',
      status: 'Confirmed',
    },
    {
      id: 'evt-8',
      title: 'Quiz 6: Dynamic Programming Memoization',
      type: 'deadline',
      dayOfWeek: 'Friday',
      timeSlot: '09:00 - 10:00',
      attendees: ['Entire Class (20 students)'],
      location: 'Packard 101 Lecture Hall',
      topic: 'Module 4: DP State Space & Tabulation',
      description: '30-minute formative in-class diagnostic on 1D rolling array optimization and Coin Change recurrence.',
      priority: 'high',
      status: 'Confirmed',
    },
    {
      id: 'evt-9',
      title: 'Dynamic Programming 1D Rolling Array Demo',
      type: 'revision_session',
      dayOfWeek: 'Friday',
      timeSlot: '14:00 - 15:00',
      attendees: ['Vikram Joshi', 'Tanvi Kulkarni', '8 others'],
      location: 'Computer Lab 2',
      topic: 'Space Optimization in DP Tabulation',
      description: 'Interactive code walkthrough reducing O(N*W) knapsack table to O(W) rolling buffer.',
      priority: 'medium',
      status: 'Scheduled',
    },
  ]);

  const [activeFilter, setActiveFilter] = useState<'all' | 'revision_session' | 'meeting_1on1' | 'deadline'>('all');
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [dragOverCell, setDragOverCell] = useState<{ day: string; slot: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'week' | 'agenda'>('week');

  // New Event Form State
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CalendarEvent['type']>('revision_session');
  const [newDay, setNewDay] = useState<CalendarEvent['dayOfWeek']>('Wednesday');
  const [newSlot, setNewSlot] = useState(TIME_SLOTS[1]);
  const [newLocation, setNewLocation] = useState('Bharti Building, Room 402');
  const [newTopic, setNewTopic] = useState('Recursion & Call Stack Activation Records');

  // Filtered Events
  const filteredEvents = events.filter((e) => {
    if (activeFilter === 'all') return true;
    return e.type === activeFilter;
  });

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, eventId: string) => {
    e.dataTransfer.setData('text/plain', eventId);
    setDraggedEventId(eventId);
  };

  const handleDragOver = (e: React.DragEvent, day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', slot: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!dragOverCell || dragOverCell.day !== day || dragOverCell.slot !== slot) {
      setDragOverCell({ day, slot });
    }
  };

  const handleDragLeave = () => {
    setDragOverCell(null);
  };

  const handleDrop = (e: React.DragEvent, targetDay: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', targetSlot: string) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('text/plain') || draggedEventId;
    setDragOverCell(null);
    setDraggedEventId(null);

    if (!eventId) return;

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === eventId) {
          const updated = {
            ...evt,
            dayOfWeek: targetDay,
            timeSlot: targetSlot,
          };
          setToastMessage(`Rescheduled "${evt.title}" to ${targetDay} at ${targetSlot}`);
          setTimeout(() => setToastMessage(null), 3800);
          return updated;
        }
        return evt;
      })
    );
  };

  // Add Event Handler
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newEvt: CalendarEvent = {
      id: `evt-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      dayOfWeek: newDay,
      timeSlot: newSlot,
      attendees: newType === 'meeting_1on1' ? ['Selected Student'] : ['Enrolled Cohort'],
      location: newLocation,
      topic: newTopic,
      description: `Scheduled by Prof. Rajesh Kothari for ${newTopic}.`,
      priority: 'high',
      status: 'Confirmed',
    };

    setEvents((prev) => [newEvt, ...prev]);
    setIsAddModalOpen(false);
    setNewTitle('');
    setToastMessage(`Added "${newEvt.title}" to ${newDay} at ${newSlot}`);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Delete event
  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    if (selectedEvent?.id === id) {
      setSelectedEvent(null);
    }
    setToastMessage('Session removed from timetable.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getTypeBadge = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'revision_session':
        return {
          bg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
          dot: 'bg-indigo-400',
          label: 'Revision Clinic',
        };
      case 'meeting_1on1':
        return {
          bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
          dot: 'bg-amber-400',
          label: '1:1 Meeting',
        };
      case 'deadline':
        return {
          bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
          dot: 'bg-rose-400',
          label: 'Deadline / Quiz',
        };
    }
  };

  return (
    <div className="rounded-2xl bg-[#0E1526] border border-slate-800 p-6 space-y-6 shadow-xl relative overflow-hidden">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 right-4 z-50 bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 border border-indigo-400/40 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <CalendarIcon className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Teacher Schedule & Interactive Calendar
                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <GripVertical className="w-3 h-3 text-emerald-400" /> Drag & Drop Enabled
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Aggregates revision clinics, 1:1 student interventions, and upcoming syllabus milestones. Drag any card to reschedule instantly.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                viewMode === 'week' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly Grid</span>
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                viewMode === 'agenda' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Agenda Stream</span>
            </button>
          </div>

          {/* Add Session CTA */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Session / Meeting</span>
          </button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <Filter className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
              activeFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Events ({events.length})
          </button>
          <button
            onClick={() => setActiveFilter('revision_session')}
            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeFilter === 'revision_session' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-400" />
            Revision Clinics ({events.filter(e => e.type === 'revision_session').length})
          </button>
          <button
            onClick={() => setActiveFilter('meeting_1on1')}
            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeFilter === 'meeting_1on1' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            1:1 Interventions ({events.filter(e => e.type === 'meeting_1on1').length})
          </button>
          <button
            onClick={() => setActiveFilter('deadline')}
            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeFilter === 'deadline' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            Deadlines & Quizzes ({events.filter(e => e.type === 'deadline').length})
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
          <span>Tip:</span> Grab any event by its handle and drop into any day/time slot to reschedule.
        </div>
      </div>

      {/* Main Weekly Visual Grid with Drag & Drop */}
      {viewMode === 'week' ? (
        <div className="bg-[#090D16] rounded-2xl border border-slate-800/90 overflow-x-auto select-none">
          <div className="min-w-[760px]">
            
            {/* Days Header Row */}
            <div className="grid grid-cols-6 border-b border-slate-800 text-xs font-bold text-slate-300">
              <div className="p-3 text-slate-500 font-mono uppercase tracking-wider border-r border-slate-800/80 bg-slate-950/60">
                Time Slot
              </div>
              {DAYS.map((day) => {
                const dayEventCount = filteredEvents.filter((e) => e.dayOfWeek === day).length;
                return (
                  <div
                    key={day}
                    className="p-3 text-center border-r border-slate-800/80 last:border-r-0 bg-slate-900/60"
                  >
                    <span className="block text-white font-extrabold">{day}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {dayEventCount} scheduled
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Time Slot Rows with Drop Targets */}
            <div className="divide-y divide-slate-800/70">
              {TIME_SLOTS.map((slot) => (
                <div key={slot} className="grid grid-cols-6 min-h-[92px]">
                  
                  {/* Left Time Label */}
                  <div className="p-2.5 text-[11px] font-mono text-slate-400 border-r border-slate-800/80 bg-slate-950/40 flex items-center justify-center">
                    {slot}
                  </div>

                  {/* Day Cells */}
                  {DAYS.map((day) => {
                    const cellEvents = filteredEvents.filter(
                      (e) => e.dayOfWeek === day && e.timeSlot === slot
                    );
                    const isCellTargeted = dragOverCell?.day === day && dragOverCell?.slot === slot;

                    return (
                      <div
                        key={`${day}-${slot}`}
                        onDragOver={(e) => handleDragOver(e, day, slot)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, day, slot)}
                        className={`p-1.5 border-r border-slate-800/80 last:border-r-0 transition-colors flex flex-col gap-1.5 ${
                          isCellTargeted
                            ? 'bg-indigo-600/25 border-2 border-dashed border-indigo-400'
                            : 'hover:bg-slate-900/40'
                        }`}
                      >
                        {cellEvents.map((event) => {
                          const badge = getTypeBadge(event.type);
                          return (
                            <div
                              key={event.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, event.id)}
                              onClick={() => setSelectedEvent(event)}
                              className={`p-2 rounded-xl border text-xs cursor-grab active:cursor-grabbing transition-all hover:scale-[1.02] shadow-sm relative group ${badge.bg}`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 font-mono">
                                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                                  {badge.label}
                                </span>
                                <GripVertical className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100" />
                              </div>

                              <h4 className="font-bold text-white text-[11px] leading-tight line-clamp-2">
                                {event.title}
                              </h4>

                              <div className="flex items-center justify-between text-[10px] text-slate-300 mt-1.5 pt-1 border-t border-slate-800/60 font-mono">
                                <span className="truncate max-w-[80px]">{event.location.split(',')[0]}</span>
                                <span className="text-slate-400">{event.attendees.length > 1 ? `${event.attendees.length}p` : '1:1'}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}

                </div>
              ))}
            </div>

          </div>
        </div>
      ) : (
        /* Agenda Stream View */
        <div className="space-y-4">
          {DAYS.map((day) => {
            const dayEvents = filteredEvents.filter((e) => e.dayOfWeek === day);
            if (dayEvents.length === 0) return null;

            return (
              <div key={day} className="bg-[#090D16] p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-indigo-400" />
                    {day}
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    {dayEvents.length} session{dayEvents.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dayEvents.map((evt) => {
                    const badge = getTypeBadge(evt.type);
                    return (
                      <div
                        key={evt.id}
                        onClick={() => setSelectedEvent(evt)}
                        className={`p-3.5 rounded-xl border cursor-pointer hover:border-indigo-400/50 transition-all ${badge.bg}`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded-full bg-slate-900/60">
                            {evt.timeSlot}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-300">
                            {evt.location}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-white mb-1">
                          {evt.title}
                        </h4>
                        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                          {evt.description}
                        </p>

                        <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Topic: <strong>{evt.topic}</strong></span>
                          <span className="text-indigo-300 font-medium">Details →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Event Details Modal Drawer */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className="bg-[#0E1526] border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${getTypeBadge(selectedEvent.type).bg}`}>
                  {getTypeBadge(selectedEvent.type).label}
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  {selectedEvent.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">
                {selectedEvent.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {selectedEvent.description}
              </p>
            </div>

            <div className="space-y-2 text-xs bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" /> Day & Time:
                </span>
                <span className="font-mono font-bold text-white">
                  {selectedEvent.dayOfWeek} • {selectedEvent.timeSlot}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" /> Venue / Room:
                </span>
                <span className="font-semibold text-slate-200">
                  {selectedEvent.location}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Target Topic:
                </span>
                <span className="font-semibold text-indigo-300">
                  {selectedEvent.topic}
                </span>
              </div>
            </div>

            {/* Attendees list */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Registered Attendees ({selectedEvent.attendees.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedEvent.attendees.map((att, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300"
                  >
                    {att}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold cursor-pointer transition-colors"
              >
                Remove Session
              </button>

              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Session Modal Form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className="bg-[#0E1526] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                Schedule New Session / Meeting
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-medium">Session Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Recursion Stack Tracing Diagnostic Clinic"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Event Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as CalendarEvent['type'])}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="revision_session">Revision Clinic</option>
                    <option value="meeting_1on1">1:1 Student Meeting</option>
                    <option value="deadline">Deadline / Quiz</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Day of Week</label>
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(e.target.value as CalendarEvent['dayOfWeek'])}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Time Slot</label>
                  <select
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">Curriculum Topic</label>
                <select
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {course.topics.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer shadow-md shadow-indigo-600/30"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
