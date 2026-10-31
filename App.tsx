/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { COURSES, CourseData, Student, Recommendation } from './data/mockData';
import { AuthUser } from './types/auth';
import { LoginPage } from './components/LoginPage';
import { StudentPortal } from './components/StudentPortal';
import { Header } from './components/Header';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';
import { EngagementPage } from './pages/EngagementPage';
import { AtRiskPage } from './pages/AtRiskPage';
import { TopicsPage } from './pages/TopicsPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RosterPage } from './pages/RosterPage';
import { TutorPage } from './pages/TutorPage';
import { VisionTelemetryPage } from './pages/VisionTelemetryPage';
import { PracticeQuestionsSection } from './components/PracticeQuestionsSection';
import { LectureTimeline } from './components/LectureTimeline';
import { TeacherCalendarView } from './components/TeacherCalendarView';
import { WeeklyInsightModal } from './components/WeeklyInsightModal';
import { StudentDetailModal } from './components/StudentDetailModal';
import { Sidebar } from './components/Sidebar';
import { AITutorDrawer } from './components/AITutorDrawer';
import { 
  ScheduleRevisionModal, 
  OutreachEmailModal, 
  PracticePackModal, 
  PulsePollModal, 
  ExportReportModal 
} from './components/ActionModals';
import { TeacherFAB } from './components/TeacherFAB';
import { FlagStudentModal } from './components/FlagStudentModal';
import { ReviewLeaveRequestsModal } from './components/ReviewLeaveRequestsModal';
import { ExamGeneratorModal } from './components/ExamGeneratorModal';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { 
  testConnection, 
  submitExitTicketToFirestore, 
  saveFlaggedReviewToFirestore, 
  updateRecommendationInFirestore,
  saveLivePollToFirestore,
  subscribeToExitTickets,
  subscribeToAttendanceRequests,
  AttendanceRequestRecord
} from './services/firestoreService';
import { 
  subscribeToAuthState, 
  signOutUser, 
  getStoredUser,
  getCustomEnrolledStudents
} from './services/authService';

export default function App() {
  // Start with cached user or null so Login Screen is shown
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredUser());

  // Mobile sidebar drawer state
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  // Real-time Attendance Leave Requests
  const [leaveRequests, setLeaveRequests] = useState<AttendanceRequestRecord[]>([]);
  const [reviewLeaveModalOpen, setReviewLeaveModalOpen] = useState(false);

  // AI Exam Generator Studio Modal State
  const [examModalOpen, setExamModalOpen] = useState(false);

  // Separate AI Tutor Right-Hand Slide-Out Drawer State
  const [aiTutorDrawerOpen, setAiTutorDrawerOpen] = useState(false);

  // Active courses state, merged with any newly registered students
  const [courses, setCourses] = useState<CourseData[]>(() => {
    const customStudents = getCustomEnrolledStudents();
    if (!customStudents || customStudents.length === 0) return COURSES;
    const cloned = JSON.parse(JSON.stringify(COURSES)) as CourseData[];
    customStudents.forEach((cs) => {
      const exists = cloned[0].students.some((s) => s.id === cs.id || s.email.toLowerCase() === cs.email.toLowerCase());
      if (!exists) {
        cloned[0].students.unshift(cs);
      }
    });
    cloned[0].enrolledCount = cloned[0].students.length;
    return cloned;
  });
  const [selectedCourseId, setSelectedCourseId] = useState<string>('cs-201-sec-b');
  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  // Active page navigation in Teacher Portal
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // AI refresh & toast notifications
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  // Student Dossier Modal
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // At-Risk Filter
  const [atRiskFilter, setAtRiskFilter] = useState<'all' | 'High' | 'Moderate' | 'Low'>('all');

  // Action Modals State
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [defaultScheduleTopic, setDefaultScheduleTopic] = useState('Recursion & Call Stack Activation Records');

  const [outreachModalOpen, setOutreachModalOpen] = useState(false);
  const [outreachStudent, setOutreachStudent] = useState<Student | null>(null);

  const [practicePackModalOpen, setPracticePackModalOpen] = useState(false);
  const [practicePackTopic, setPracticePackTopic] = useState('Recursion & Call Stack Activation Records');

  const [pulsePollModalOpen, setPulsePollModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [flagStudentModalOpen, setFlagStudentModalOpen] = useState(false);
  const [weeklyInsightStudent, setWeeklyInsightStudent] = useState<Student | null>(null);
  const [weeklyInsightOpen, setWeeklyInsightOpen] = useState(false);

  // Test Firestore connection on boot
  useEffect(() => {
    testConnection().then((connected) => {
      if (connected) {
        console.log('Firebase Firestore connection active.');
      }
    });

    // Realtime subscription to exit tickets
    const unsubscribe = subscribeToExitTickets((tickets) => {
      if (tickets.length > 0) {
        const latest = tickets[0];
        setCourses((prev) =>
          prev.map((c) => {
            if (c.id !== 'cs-201-sec-b') return c;
            const updatedTopics = c.topics.map((t, idx) => {
              if (idx === 0) {
                const exists = t.exampleComments.some((cm) => cm.quote === latest.message);
                if (exists) return t;
                return {
                  ...t,
                  exampleComments: [
                    {
                      studentName: latest.studentName,
                      quote: latest.message,
                      sentimentScore: latest.sentiment === 'struggling' ? -0.7 : -0.2,
                    },
                    ...t.exampleComments,
                  ],
                };
              }
              return t;
            });
            return {
              ...c,
              topics: updatedTopics,
            };
          })
        );
      }
    });

    // Real-time attendance requests subscription
    const unsubLeave = subscribeToAttendanceRequests((requests) => {
      setLeaveRequests(requests);
    });

    // Firebase Auth state listener
    const unsubAuth = subscribeToAuthState((user) => {
      if (user) {
        setCurrentUser(user);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
      if (typeof unsubLeave === 'function') {
        unsubLeave();
      }
      if (typeof unsubAuth === 'function') {
        unsubAuth();
      }
    };
  }, []);

  // Reactively sync newly registered students to the course roster
  useEffect(() => {
    const customStudents = getCustomEnrolledStudents();
    setCourses((prevCourses) => {
      const cloned = JSON.parse(JSON.stringify(prevCourses)) as CourseData[];
      let changed = false;

      // Add all custom registered students from localStorage / Firestore
      customStudents.forEach((cs) => {
        const exists = cloned[0].students.some(
          (s) => s.id === cs.id || s.email.toLowerCase() === cs.email.toLowerCase()
        );
        if (!exists) {
          cloned[0].students.unshift(cs);
          changed = true;
        }
      });

      // Also ensure currentUser if role is student is included
      if (currentUser && currentUser.role === 'student') {
        const exists = cloned[0].students.some(
          (s) => s.id === currentUser.studentId || s.email.toLowerCase() === currentUser.email.toLowerCase()
        );
        if (!exists) {
          const newStudentProfile: Student = {
            id: currentUser.studentId || `std-${currentUser.id.slice(0, 6)}`,
            name: currentUser.name,
            email: currentUser.email,
            avatar: currentUser.avatar || '',
            riskScore: currentUser.riskScore ?? 28,
            riskCategory: 'Low',
            engagementCategory: 'High',
            attendanceRate: 100.0,
            avgQuizScore: 85.0,
            predictedExamScore: currentUser.predictedExamScore ?? 88.0,
            attentionIndex: 90,
            keyReasons: ['Newly registered student', `Enrolled in CS 201`],
            studentFeedback: 'Looking forward to the course material and lab sessions.',
            recentQuizzes: [
              { quiz: 'Q1: Arrays & Pointers', score: 85, date: 'Week 1' }
            ],
            interventionStatus: 'Resolved',
            lastActive: 'Just now',
          };
          cloned[0].students.unshift(newStudentProfile);
          changed = true;
        }
      }

      if (changed) {
        cloned[0].enrolledCount = cloned[0].students.length;
        return cloned;
      }
      return prevCourses;
    });
  }, [currentUser]);

  const handleLogout = async () => {
    await signOutUser();
    setCurrentUser(null);
  };

  // Switch between pages
  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Export Attendance CSV
  const handleExportAttendance = () => {
    const headers = ['Student ID', 'Name', 'Email', 'Attendance Rate (%)', 'Avg Quiz (%)', 'Attention Index (%)', 'Risk Score (%)', 'Risk Category', 'Status', 'Last Active'];
    const rows = activeCourse.students.map(s => [
      s.id,
      `"${s.name}"`,
      s.email,
      s.attendanceRate,
      s.avgQuizScore,
      s.attentionIndex,
      s.riskScore,
      s.riskCategory,
      `"${s.interventionStatus}"`,
      `"${s.lastActive}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${activeCourse.code}_Attendance_Telemetry_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setBannerNotice(`Exported official attendance telemetry for ${activeCourse.students.length} students as CSV.`);
    setTimeout(() => setBannerNotice(null), 4000);
  };

  // Flag Student handler
  const handleFlagStudent = (studentId: string, riskReason: string, riskLevel: 'High' | 'Moderate') => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== activeCourse.id) return c;
        const updatedStudents = c.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            riskScore: riskLevel === 'High' ? Math.max(s.riskScore, 82) : Math.max(s.riskScore, 65),
            riskCategory: riskLevel,
            interventionStatus: 'Action Required' as const,
            keyReasons: [riskReason, ...s.keyReasons],
          };
        });
        const highRiskCount = updatedStudents.filter(s => s.riskCategory === 'High').length;
        return {
          ...c,
          metrics: {
            ...c.metrics,
            atRiskCount: highRiskCount,
          },
          students: updatedStudents,
        };
      })
    );
    const student = activeCourse.students.find(s => s.id === studentId);
    setBannerNotice(`Student ${student?.name || 'Selected'} flagged and synced to Firestore database.`);
    setTimeout(() => setBannerNotice(null), 4000);

    // Persist to Firestore
    saveFlaggedReviewToFirestore({
      id: `flag-${Date.now()}`,
      studentId,
      studentName: student?.name || 'Student',
      studentEmail: student?.email || 'aravsharma89@gmail.com',
      reason: riskReason,
      priority: riskLevel === 'High' ? 'Urgent' : 'Moderate',
      notes: `Flagged via quick actions for pedagogical intervention.`,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    }).catch(console.error);
  };

  // Re-run AI engagement synthesis simulation
  const handleRefreshAI = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setBannerNotice('AI engagement telemetry synchronized: 36 active live-lecture sensor points recalibrated.');
      setTimeout(() => setBannerNotice(null), 4500);
    }, 1200);
  };

  // Student Actions
  const handleScheduleStudentMeeting = (student: Student) => {
    setDefaultScheduleTopic(`1:1 Mentorship Check-in: ${student.name}`);
    setScheduleModalOpen(true);
  };

  const handleSendInterventionPack = (student: Student) => {
    setOutreachStudent(student);
    setOutreachModalOpen(true);
  };

  const handleUpdateStudentStatus = (studentId: string, newStatus: Student['interventionStatus']) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== activeCourse.id) return c;
        return {
          ...c,
          students: c.students.map((s) => (s.id === studentId ? { ...s, interventionStatus: newStatus } : s)),
        };
      })
    );
  };

  // Student submits live exit ticket feedback in Student Portal
  const handleStudentSubmitFeedback = (feedbackText: string) => {
    const studentName = currentUser?.name || 'Aarav Sharma';
    const studentEmail = currentUser?.email || 'aravsharma89@gmail.com';
    const currentStudentId = currentUser?.studentId || 'std-1';

    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== activeCourse.id) return c;
        return {
          ...c,
          students: c.students.map((s) =>
            s.id === currentStudentId ? { ...s, studentFeedback: feedbackText } : s
          ),
          topics: c.topics.map((t, idx) =>
            idx === 0
              ? {
                  ...t,
                  exampleComments: [
                    {
                      studentName,
                      quote: feedbackText,
                      sentimentScore: -0.65,
                    },
                    ...t.exampleComments,
                  ],
                }
              : t
          ),
        };
      })
    );

    // Persist exit ticket to Firestore
    submitExitTicketToFirestore({
      id: `ticket-${Date.now()}`,
      studentId: currentStudentId,
      studentName,
      studentEmail,
      topic: 'Recursion & Dynamic Programming',
      sentiment: 'struggling',
      message: feedbackText,
    }).catch(console.error);
  };

  // Recommendation Actions
  const handleTriggerRecAction = (actionType: Recommendation['actionType'], rec: Recommendation) => {
    if (actionType === 'schedule_session') {
      setDefaultScheduleTopic(rec.title.includes('Recursion') ? 'Recursion & Call Stack Frames' : 'Targeted Class Review');
      setScheduleModalOpen(true);
    } else if (actionType === 'draft_outreach') {
      const targetStudent = activeCourse.students.find((s) => s.riskCategory === 'High') || activeCourse.students[0];
      setOutreachStudent(targetStudent);
      setOutreachModalOpen(true);
    } else if (actionType === 'generate_practice') {
      setPracticePackTopic('Recursion & Dynamic Programming');
      setPracticePackModalOpen(true);
    } else {
      setBannerNotice(`Curriculum adjustment queued: ${rec.title}`);
      setTimeout(() => setBannerNotice(null), 3500);
    }
  };

  const handleUpdateRecStatus = (recId: string, status: Recommendation['status']) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== activeCourse.id) return c;
        return {
          ...c,
          recommendations: c.recommendations.map((r) => (r.id === recId ? { ...r, status } : r)),
        };
      })
    );

    // Persist recommendation update to Firestore
    updateRecommendationInFirestore(activeCourse.id, recId, status).catch(console.error);
  };

  const handleUserLogin = (user: AuthUser) => {
    setCurrentUser(user);
    if (user.role === 'student') {
      setCourses((prevCourses) => {
        return prevCourses.map((c) => {
          const exists = c.students.some(s => s.id === user.studentId || s.email.toLowerCase() === user.email.toLowerCase());
          if (exists) return c;
          const newStudent: Student = {
            id: user.studentId || `std-${user.id.slice(0, 6)}`,
            name: user.name,
            email: user.email,
            avatar: user.avatar || '',
            riskScore: user.riskScore ?? 28,
            riskCategory: 'Low',
            engagementCategory: 'High',
            attendanceRate: 100.0,
            avgQuizScore: 85.0,
            predictedExamScore: user.predictedExamScore ?? 88.0,
            attentionIndex: 90,
            keyReasons: ['Newly registered student', `Enrolled in ${c.code}`],
            studentFeedback: 'Looking forward to the course material and lab sessions.',
            recentQuizzes: [
              { quiz: 'Q1: Arrays & Pointers', score: 85, date: 'Week 1' }
            ],
            interventionStatus: 'Resolved',
            lastActive: 'Just now',
          };
          const updatedStudents = [newStudent, ...c.students];
          return {
            ...c,
            enrolledCount: updatedStudents.length,
            activeToday: c.activeToday + 1,
            students: updatedStudents,
          };
        });
      });
    }
  };

  // 1. If not logged in, render LoginPage
  if (!currentUser) {
    return <LoginPage onLogin={handleUserLogin} />;
  }

  // 2. If logged in as Student, render dedicated StudentPortal
  if (currentUser.role === 'student') {
    return (
      <StudentPortal
        currentUser={currentUser}
        course={activeCourse}
        onLogout={handleLogout}
        onSwitchUser={handleLogout}
        onStudentSubmitFeedback={handleStudentSubmitFeedback}
      />
    );
  }

  // 3. Logged in as Teacher: Render Teacher Portal with left-hand sidebar navigation
  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col lg:flex-row font-sans">
      
      {/* Left-Hand Side Navigation Sidebar: All navigation buttons on left, log out at bottom */}
      <Sidebar
        courses={courses}
        selectedCourse={activeCourse}
        onSelectCourse={(course) => setSelectedCourseId(course.id)}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onRefreshData={handleRefreshAI}
        isRefreshing={isRefreshing}
        onOpenExportModal={() => setExportModalOpen(true)}
        onStartLivePoll={() => setPulsePollModalOpen(true)}
        isOpenMobile={sidebarMobileOpen}
        onToggleMobile={() => setSidebarMobileOpen(!sidebarMobileOpen)}
      />

      {/* Main Workspace Stage */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header with Breadcrumbs, AI Sync, & User Profile */}
        <Header
          courses={courses}
          selectedCourse={activeCourse}
          onSelectCourse={(course) => setSelectedCourseId(course.id)}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onRefreshData={handleRefreshAI}
          isRefreshing={isRefreshing}
          onOpenExportModal={() => setExportModalOpen(true)}
          currentUser={currentUser}
          onLogout={handleLogout}
          onSwitchUser={handleLogout}
          onToggleSidebar={() => setSidebarMobileOpen(!sidebarMobileOpen)}
          onOpenAITutor={() => setAiTutorDrawerOpen(true)}
          onOpenLeaveModal={() => setReviewLeaveModalOpen(true)}
          onOpenPollModal={() => setPulsePollModalOpen(true)}
        />

      {/* Optional Notification Toast */}
      {bannerNotice && (
        <div className="bg-indigo-600/90 text-white text-xs py-2 px-4 text-center font-medium shadow-md sticky top-14 z-30 flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
          <span>{bannerNotice}</span>
          <button onClick={() => setBannerNotice(null)} className="ml-3 font-bold hover:text-indigo-200">×</button>
        </div>
      )}

      {/* Real-time Pending Leave Request Notification Banner */}
      {leaveRequests.filter(r => r.status === 'Pending').length > 0 && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs py-2 px-4 flex items-center justify-between sticky top-14 z-20 animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
            </span>
            <span>
              <strong>{leaveRequests.filter(r => r.status === 'Pending').length} student absence excuse request(s)</strong> require faculty review.
            </span>
          </div>
          <button
            onClick={() => setReviewLeaveModalOpen(true)}
            className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-sm transition-colors"
          >
            Review Requests
          </button>
        </div>
      )}

      {/* Main Page Stage: Renders Distinct Pages Based on Clicked Tab */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Page 1: Executive Dashboard Overview */}
        {activeTab === 'dashboard' && (
          <TeacherDashboardPage
            course={activeCourse}
            onNavigateToTab={handleSelectTab}
            onSelectStudent={(student) => setSelectedStudent(student)}
            onScheduleRevision={(topicName) => {
              setDefaultScheduleTopic(topicName);
              setScheduleModalOpen(true);
            }}
            onDeployPractice={(topicName) => {
              setPracticePackTopic(topicName);
              setPracticePackModalOpen(true);
            }}
            onGenerateWeeklyInsight={(student) => {
              setWeeklyInsightStudent(student);
              setWeeklyInsightOpen(true);
            }}
          />
        )}

        {/* Page: Computer Vision & Edge Optical Gaze Telemetry */}
        {activeTab === 'vision' && (
          <VisionTelemetryPage course={activeCourse} />
        )}

        {/* Page 1a: Dedicated Interactive Schedule & Drag-and-Drop Calendar */}
        {activeTab === 'calendar' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <TeacherCalendarView
              course={activeCourse}
              onSelectStudent={(student) => setSelectedStudent(student)}
              onOpenScheduleModal={(topic) => {
                setDefaultScheduleTopic(topic || 'Recursion & Call Stack Activation Records');
                setScheduleModalOpen(true);
              }}
            />
          </div>
        )}

        {/* Page 1b: Dedicated Interactive Lecture Timeline & Confusion Correlator */}
        {activeTab === 'timeline' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-[#0E1526] p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <span>Interactive Lecture Timeline & Perplexity Diagnostics</span>
                </h1>
                <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                  Inspect student engagement spikes, in-class doubt surges, and cognitive bottlenecks correlated with specific minute-by-minute lecture timestamps and instructor audio transcripts.
                </p>
              </div>
              <button
                onClick={() => {
                  setDefaultScheduleTopic('Recursion & Call Stack Activation Records');
                  setScheduleModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0"
              >
                Schedule Revision Clinic
              </button>
            </div>
            <LectureTimeline
              onScheduleRevision={(topicName) => {
                setDefaultScheduleTopic(topicName);
                setScheduleModalOpen(true);
              }}
              onDeployPractice={(topicName) => {
                setPracticePackTopic(topicName);
                setPracticePackModalOpen(true);
              }}
            />
          </div>
        )}

        {/* Page 2: Dedicated Engagement Analytics & Sensor Streams */}
        {activeTab === 'engagement' && (
          <EngagementPage
            course={activeCourse}
            onLaunchPulsePoll={() => setPulsePollModalOpen(true)}
            onSelectTierFilter={(tier) => {
              setAtRiskFilter(tier === 'Low' ? 'High' : tier === 'Medium' ? 'Moderate' : 'all');
              handleSelectTab('at-risk');
            }}
          />
        )}

        {/* Page 3: Dedicated At-Risk Student Intervention Cohort */}
        {activeTab === 'at-risk' && (
          <AtRiskPage
            course={activeCourse}
            onSelectStudent={(student) => setSelectedStudent(student)}
            onScheduleMeeting={handleScheduleStudentMeeting}
            onSendInterventionPack={handleSendInterventionPack}
            onGenerateWeeklyInsight={(student) => {
              setWeeklyInsightStudent(student);
              setWeeklyInsightOpen(true);
            }}
            currentFilter={atRiskFilter}
            onChangeFilter={setAtRiskFilter}
          />
        )}

        {/* Page 4: Dedicated Topic Difficulty & Curriculum Bottlenecks */}
        {activeTab === 'topics' && (
          <TopicsPage
            course={activeCourse}
            onScheduleRevision={(topicName) => {
              setDefaultScheduleTopic(topicName);
              setScheduleModalOpen(true);
            }}
            onDeployWorksheet={(topicName) => {
              setPracticePackTopic(topicName);
              setPracticePackModalOpen(true);
            }}
          />
        )}

        {/* Page 5: Dedicated Performance Forecasts & What-If Sandbox */}
        {activeTab === 'predictions' && (
          <PredictionsPage
            course={activeCourse}
            students={activeCourse.students}
            onSelectStudent={(student) => setSelectedStudent(student)}
          />
        )}

        {/* Page 6: Dedicated AI Pedagogical Recommendations Engine */}
        {activeTab === 'recommendations' && (
          <RecommendationsPage
            course={activeCourse}
            onTriggerAction={handleTriggerRecAction}
            onUpdateStatus={handleUpdateRecStatus}
          />
        )}

        {/* Page 7: Dedicated Class Roster & Student Dossiers */}
        {activeTab === 'roster' && (
          <RosterPage
            course={activeCourse}
            onSelectStudent={(student) => setSelectedStudent(student)}
            onScheduleMeeting={handleScheduleStudentMeeting}
            onSendInterventionPack={handleSendInterventionPack}
            onGenerateWeeklyInsight={(student) => {
              setWeeklyInsightStudent(student);
              setWeeklyInsightOpen(true);
            }}
          />
        )}

        {/* Page 8: Dedicated Practice & PYQ Question Bank */}
        {activeTab === 'practice' && (
          <div className="animate-in fade-in duration-150">
            <PracticeQuestionsSection
              currentUser={currentUser}
              onAskAiDoubt={() => handleSelectTab('tutor')}
              onOpenExamGenerator={() => setExamModalOpen(true)}
            />
          </div>
        )}

        {/* Page 9: Dedicated AI Doubt Assistant & Pedagogical Sandbox */}
        {activeTab === 'tutor' && (
          <TutorPage
            course={activeCourse}
            currentUser={currentUser}
          />
        )}

      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 bg-[#090D16] py-6 px-4 lg:px-8 mt-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">SynapseEdu</span>
            <span>·</span>
            <span>AI Classroom Engagement & Learning Analytics System</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <button 
              onClick={() => setExportModalOpen(true)}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Export Cohort Telemetry
            </button>
            <span>·</span>
            <button 
              onClick={() => handleRefreshAI()}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Sync Diagnostic Models
            </button>
            <span>·</span>
            <button 
              onClick={() => setCurrentUser(null)}
              className="hover:text-rose-400 transition-colors cursor-pointer"
            >
              Switch Role / Sign Out
            </button>
          </div>
        </div>
      </footer>
      </div>

      {/* Modals */}
      <StudentDetailModal
        student={selectedStudent}
        course={activeCourse}
        onClose={() => setSelectedStudent(null)}
        onScheduleMeeting={handleScheduleStudentMeeting}
        onSendInterventionPack={handleSendInterventionPack}
        onUpdateStatus={handleUpdateStudentStatus}
        onGenerateWeeklyInsight={(student) => {
          setWeeklyInsightStudent(student);
          setWeeklyInsightOpen(true);
        }}
      />

      {/* Summarized Weekly Insight PDF Modal */}
      <WeeklyInsightModal
        isOpen={weeklyInsightOpen}
        onClose={() => setWeeklyInsightOpen(false)}
        student={weeklyInsightStudent}
        course={activeCourse}
        onSelectOtherStudent={(student) => setWeeklyInsightStudent(student)}
      />

      <ScheduleRevisionModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        defaultTopic={defaultScheduleTopic}
        onScheduled={({ topic, date, time }) => {
          setBannerNotice(`Revision Session scheduled: "${topic}" on ${date} at ${time}. LMS notified.`);
          setTimeout(() => setBannerNotice(null), 4000);
        }}
      />

      <OutreachEmailModal
        isOpen={outreachModalOpen}
        onClose={() => setOutreachModalOpen(false)}
        student={outreachStudent}
        onSent={(name) => {
          setBannerNotice(`Personalized check-in email dispatched to ${name}.`);
          setTimeout(() => setBannerNotice(null), 4000);
        }}
      />

      <PracticePackModal
        isOpen={practicePackModalOpen}
        onClose={() => setPracticePackModalOpen(false)}
        topicName={practicePackTopic}
      />

      <PulsePollModal
        isOpen={pulsePollModalOpen}
        onClose={() => setPulsePollModalOpen(false)}
      />

      <ExportReportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        course={activeCourse}
      />

      <FlagStudentModal
        isOpen={flagStudentModalOpen}
        onClose={() => setFlagStudentModalOpen(false)}
        students={activeCourse.students}
        onFlagStudent={handleFlagStudent}
      />

      {/* Persistent Floating Action Button (FAB) across all Teacher Pages */}
      <TeacherFAB
        onStartLivePoll={() => setPulsePollModalOpen(true)}
        onExportAttendance={handleExportAttendance}
        onFlagStudent={() => setFlagStudentModalOpen(true)}
        onScheduleRevision={() => {
          setDefaultScheduleTopic('Recursion & Call Stack Frames');
          setScheduleModalOpen(true);
        }}
        onReviewLeaveRequests={() => setReviewLeaveModalOpen(true)}
        onOpenTutor={() => handleSelectTab('tutor')}
      />

      {/* Review Student Leave & Excuse Requests Modal */}
      <ReviewLeaveRequestsModal
        isOpen={reviewLeaveModalOpen}
        onClose={() => setReviewLeaveModalOpen(false)}
        requests={leaveRequests}
        onUpdateRequest={(id, status) => {
          setLeaveRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
          if (status === 'Approved') {
            setCourses(prev => prev.map(c => ({
              ...c,
              students: c.students.map(s => {
                const req = leaveRequests.find(r => r.id === id);
                return s.id === req?.studentId ? { ...s, attendanceRate: Math.min(100, s.attendanceRate + 4) } : s;
              })
            })));
          }
        }}
      />

      {/* AI Exam Paper & Rubric Studio Modal */}
      <ExamGeneratorModal
        isOpen={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        course={activeCourse}
      />

      {/* Separate Right-Hand Side AI Tutor Drawer */}
      <AITutorDrawer
        isOpen={aiTutorDrawerOpen}
        onClose={() => setAiTutorDrawerOpen(false)}
        currentUser={currentUser}
        course={activeCourse}
        onNavigateToFullPage={() => {
          setAiTutorDrawerOpen(false);
          handleSelectTab('tutor');
        }}
      />

    </div>
  );
}
