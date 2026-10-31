import { jsPDF } from 'jspdf';
import { Student, CourseData } from '../data/mockData';
import { saveWeeklyInsightToFirestore } from '../services/firestoreService';

export interface MissedTopicDetail {
  topic: string;
  module: string;
  severity: 'Critical' | 'Moderate' | 'Minor';
  masteryScore: number; // %
  gapDescription: string;
  diagnosticMisses: string;
  studentQuote?: string;
  suggestedAction: string;
}

export interface UpcomingWeekPlanItem {
  id: string;
  category: 'Practice' | 'Video/Simulation' | 'Faculty Hours' | 'Milestone';
  title: string;
  description: string;
  estimatedTime: string;
  targetImpact: string;
}

export interface WeeklyInsightSummary {
  studentId: string;
  studentName: string;
  studentEmail: string;
  avatar: string;
  weekNumber: number;
  reportDate: string;
  courseCode: string;
  courseTitle: string;
  instructorName: string;
  
  // Performance Trend
  performanceTrend: 'Declining' | 'Critical Risk' | 'Improving' | 'Steady' | 'Excellent';
  trendDelta: string;
  attendanceRate: number;
  classAvgAttendance: number;
  avgQuizScore: number;
  classAvgQuiz: number;
  attentionIndex: number;
  predictedExamScore: number;
  riskScore: number;
  riskCategory: 'High' | 'Moderate' | 'Low';
  recentQuizzes: { quiz: string; score: number; date: string }[];

  // Missed Topics
  missedTopics: MissedTopicDetail[];
  
  // Personalized Recommendation
  upcomingWeekRecommendations: UpcomingWeekPlanItem[];
  facultyEncouragementNote: string;
}

/**
 * Builds the personalized weekly insight summary for a given student
 */
export function getStudentWeeklyInsight(student: Student, course: CourseData): WeeklyInsightSummary {
  const isHighRisk = student.riskCategory === 'High';
  const isModRisk = student.riskCategory === 'Moderate';

  // Compute trend delta from recent quizzes
  const qList = student.recentQuizzes;
  let trendDelta = '-4.2% vs Wk 4';
  let performanceTrend: WeeklyInsightSummary['performanceTrend'] = 'Steady';

  if (qList.length >= 2) {
    const diff = qList[qList.length - 1].score - qList[0].score;
    if (diff <= -15) {
      performanceTrend = 'Critical Risk';
      trendDelta = `${diff}% across past 4 quizzes`;
    } else if (diff < -5) {
      performanceTrend = 'Declining';
      trendDelta = `${diff}% over past 3 weeks`;
    } else if (diff >= 10) {
      performanceTrend = 'Improving';
      trendDelta = `+${diff}% trajectory`;
    } else if (student.avgQuizScore >= 88) {
      performanceTrend = 'Excellent';
      trendDelta = '+2.5% steady mastery';
    }
  }

  // Derive customized missed topics based on student profile and course topics
  const missedTopics: MissedTopicDetail[] = [];

  if (isHighRisk || student.avgQuizScore < 70) {
    missedTopics.push({
      topic: 'Recursion & Call Stack Activation Records',
      module: 'Module 3: Non-Linear Recursion',
      severity: 'Critical',
      masteryScore: Math.min(student.avgQuizScore - 12, 44),
      gapDescription: 'Difficulty tracing return addresses and frame allocation order in mutual and binary recursion.',
      diagnosticMisses: 'Quiz 5 (Q3 & Q4 missed), Lab 4 Task 2 stack overflow',
      studentQuote: student.studentFeedback || 'Activation record popping order remains confusing on paper tracing.',
      suggestedAction: 'Complete PYQ Practice Pack #4 and inspect Lecture 14 visual call-stack trace.',
    });
  }

  if (isHighRisk || isModRisk || student.attendanceRate < 80) {
    missedTopics.push({
      topic: 'AVL Tree Self-Balancing Rotations (LR & RL)',
      module: 'Module 4: Balanced Search Trees',
      severity: isHighRisk ? 'Critical' : 'Moderate',
      masteryScore: Math.min(student.avgQuizScore - 5, 58),
      gapDescription: 'Struggles with simultaneous 4-pointer re-attachments during grandchild promotion in double rotations.',
      diagnosticMisses: 'Quiz 4 (Q2 & Q5 balance factor recalculation)',
      suggestedAction: 'Use tree visualizer tool and review lecture recording at timestamp 24:15.',
    });
  }

  if (missedTopics.length === 0) {
    missedTopics.push({
      topic: 'Dynamic Programming Memoization State Space',
      module: 'Module 4: Dynamic Programming',
      severity: 'Minor',
      masteryScore: 78,
      gapDescription: 'Minor edge cases in formulating space-optimized 1D rolling array invariants.',
      diagnosticMisses: 'Quiz 5 Bonus Problem',
      suggestedAction: 'Review LeetCode #322 Coin Change tabulation transition formula.',
    });
  }

  // Personalized Upcoming Week Recommendations
  const upcomingWeekRecommendations: UpcomingWeekPlanItem[] = [
    {
      id: 'rec-1',
      category: 'Practice',
      title: `Practice 5 Curated PYQs on ${missedTopics[0].topic.split('&')[0]}`,
      description: 'Focus on activation record lifecycles and recursive return address step-by-step traces.',
      estimatedTime: '30 mins',
      targetImpact: '+15% Quiz Score Lift',
    },
    {
      id: 'rec-2',
      category: 'Video/Simulation',
      title: 'Review Lecture 14 Interactive Stack Simulator',
      description: 'Scrub to timestamp 18:45 on the Lecture Timeline to watch the memory frame visualizer demo.',
      estimatedTime: '15 mins',
      targetImpact: 'Solidify Mental Model',
    },
    {
      id: 'rec-3',
      category: 'Faculty Hours',
      title: 'Attend 1-on-1 Office Hours with Prof. Rajesh Kothari',
      description: 'Walk in on Wednesday at 3:00 PM (Bharti Building Room 402) for targeted doubts on recursion.',
      estimatedTime: '15 mins',
      targetImpact: 'Direct Doubt Resolution',
    },
    {
      id: 'rec-4',
      category: 'Milestone',
      title: 'Target 75%+ on Friday Quiz 6 (Dynamic Programming)',
      description: 'Ensure top-down memoization arrays and base condition checks are validated before submission.',
      estimatedTime: '20 mins',
      targetImpact: 'Course Completion Milestone',
    },
  ];

  // Faculty encouragement note
  const firstName = student.name.split(' ')[0];
  const facultyEncouragementNote = isHighRisk
    ? `Dear ${firstName}, you have exhibited strong fundamental problem-solving when handling iterative data structures. The current dip in Quiz 5 reflects the steep conceptual jump from single to binary recursion. By focusing on the visual stack trace exercises below, you can reverse this trajectory well before the Mid-Semester Exam.`
    : isModRisk
    ? `Good effort this week, ${firstName}. You have maintained reliable lecture attendance. Clarifying the double tree rotation pointer reattachments will bring your quiz mastery back above the 80th percentile.`
    : `Excellent intellectual rhythm this week, ${firstName}. Continue your proactive problem-solving pace as we transition into Advanced Graph Traversals and Shortest Path invariants.`;

  return {
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    avatar: student.avatar,
    weekNumber: 5,
    reportDate: 'Week of Oct 2, 2026',
    courseCode: course.code,
    courseTitle: course.title,
    instructorName: 'Prof. Rajesh Kothari',
    performanceTrend,
    trendDelta,
    attendanceRate: student.attendanceRate,
    classAvgAttendance: course.metrics.avgAttendance,
    avgQuizScore: student.avgQuizScore,
    classAvgQuiz: 76.4,
    attentionIndex: student.attentionIndex,
    predictedExamScore: student.predictedExamScore,
    riskScore: student.riskScore,
    riskCategory: student.riskCategory,
    recentQuizzes: student.recentQuizzes,
    missedTopics,
    upcomingWeekRecommendations,
    facultyEncouragementNote,
  };
}

/**
 * Generates and downloads a formatted vector PDF using jsPDF
 */
export async function downloadWeeklyInsightPDF(
  student: Student, 
  course: CourseData
): Promise<void> {
  const summary = getStudentWeeklyInsight(student, course);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryNavy = [14, 21, 38];
  const accentIndigo = [99, 102, 241];
  const accentRose = [244, 63, 94];
  const accentAmber = [245, 158, 11];
  const textDark = [30, 41, 59];
  const textMuted = [100, 116, 139];
  const bgLight = [248, 250, 252];
  const borderLight = [226, 232, 240];

  // 1. Header Banner
  doc.setFillColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.rect(0, 0, pageWidth, 80, 'F');

  // Accent line
  doc.setFillColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
  doc.rect(0, 80, pageWidth, 4, 'F');

  // Title in Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SYNAPSE EDU • WEEKLY INSIGHT REPORT', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${summary.courseCode}: ${summary.courseTitle}  |  Week ${summary.weekNumber}  |  ${summary.reportDate}`,
    margin,
    54
  );

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Lead Faculty: ${summary.instructorName}  |  IIT Delhi`, margin, 68);

  let currentY = 104;

  // 2. Student Identification Box
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin, currentY, contentWidth, 54, 4, 4, 'FD');

  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(summary.studentName, margin + 14, currentY + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Email: ${summary.studentEmail}   |   Student ID: ${summary.studentId}`, margin + 14, currentY + 38);

  // Status Badge
  const statusColor = summary.riskCategory === 'High' ? accentRose : summary.riskCategory === 'Moderate' ? accentAmber : [16, 185, 129];
  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.roundedRect(pageWidth - margin - 130, currentY + 14, 116, 26, 13, 13, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`${summary.riskCategory.toUpperCase()} RISK TIER`, pageWidth - margin - 72, currentY + 30, { align: 'center' });

  currentY += 68;

  // 3. Section 1: Performance Vital Signs & Trajectory
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('1. WEEKLY PERFORMANCE VITAL SIGNS & TRAJECTORY', margin, currentY);

  currentY += 12;

  // 4 Metrics Cards Grid
  const cardWidth = (contentWidth - 18) / 4;
  const cardHeight = 52;
  const metricsData = [
    { label: 'ATTENDANCE', val: `${summary.attendanceRate}%`, sub: `Class Avg: ${summary.classAvgAttendance}%`, alert: summary.attendanceRate < 70 },
    { label: 'AVG QUIZ SCORE', val: `${summary.avgQuizScore}%`, sub: summary.trendDelta, alert: summary.avgQuizScore < 60 },
    { label: 'ATTENTION INDEX', val: `${summary.attentionIndex}%`, sub: 'Lecture Sensors', alert: summary.attentionIndex < 60 },
    { label: 'PREDICTED EXAM', val: `${summary.predictedExamScore}%`, sub: 'Target: 80%+', alert: summary.predictedExamScore < 70 },
  ];

  metricsData.forEach((m, idx) => {
    const cardX = margin + idx * (cardWidth + 6);
    doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
    doc.setDrawColor(m.alert ? accentRose[0] : borderLight[0], m.alert ? accentRose[1] : borderLight[1], m.alert ? accentRose[2] : borderLight[2]);
    doc.roundedRect(cardX, currentY, cardWidth, cardHeight, 4, 4, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(m.label, cardX + 8, currentY + 14);

    doc.setFontSize(13);
    doc.setTextColor(m.alert ? accentRose[0] : primaryNavy[0], m.alert ? accentRose[1] : primaryNavy[1], m.alert ? accentRose[2] : primaryNavy[2]);
    doc.text(m.val, cardX + 8, currentY + 32);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(m.sub, cardX + 8, currentY + 45);
  });

  currentY += cardHeight + 14;

  // Recent Quizzes Mini Strip
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text('Recent Diagnostic Quiz History:', margin, currentY);

  const quizText = summary.recentQuizzes.map((q) => `${q.quiz}: ${q.score}% (${q.date})`).join('   •   ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(quizText, margin + 140, currentY);

  currentY += 20;

  // 4. Section 2: Missed Topics & Conceptual Bottlenecks
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('2. MISSED TOPICS & CONCEPTUAL BOTTLENECKS', margin, currentY);

  currentY += 14;

  summary.missedTopics.forEach((top, idx) => {
    const boxHeight = 56;
    doc.setFillColor(254, 242, 242); // light red
    doc.setDrawColor(254, 202, 202);
    doc.roundedRect(margin, currentY, contentWidth, boxHeight, 4, 4, 'FD');

    // Severity Tag
    doc.setFillColor(accentRose[0], accentRose[1], accentRose[2]);
    doc.rect(margin, currentY, 4, boxHeight, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(accentRose[0], accentRose[1], accentRose[2]);
    doc.text(`• ${top.topic} (${top.severity} Gap — ${top.masteryScore}% Mastery)`, margin + 12, currentY + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`Root Gap: ${top.gapDescription}`, margin + 12, currentY + 30);

    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(`Diagnostic: ${top.diagnosticMisses}  |  Fix: ${top.suggestedAction}`, margin + 12, currentY + 44);

    currentY += boxHeight + 8;
  });

  currentY += 8;

  // 5. Section 3: Personalized Recommendations for Upcoming Week
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('3. PERSONALIZED RECOMMENDATIONS FOR UPCOMING WEEK (WEEK 6)', margin, currentY);

  currentY += 14;

  summary.upcomingWeekRecommendations.forEach((rec, idx) => {
    const planHeight = 44;
    doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, currentY, contentWidth, planHeight, 4, 4, 'FD');

    // Checkbox / Number icon
    doc.setFillColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
    doc.roundedRect(margin + 10, currentY + 11, 20, 20, 10, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`${idx + 1}`, margin + 20, currentY + 24, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
    doc.text(rec.title, margin + 38, currentY + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(rec.description, margin + 38, currentY + 32);

    // Time & Impact Badge on right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
    doc.text(`${rec.estimatedTime}  •  ${rec.targetImpact}`, pageWidth - margin - 12, currentY + 24, { align: 'right' });

    currentY += planHeight + 6;
  });

  currentY += 10;

  // 6. Section 4: Faculty Encouragement Note
  doc.setFillColor(238, 242, 255); // light indigo
  doc.setDrawColor(199, 210, 254);
  const noteBoxHeight = 54;
  doc.roundedRect(margin, currentY, contentWidth, noteBoxHeight, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
  doc.text('FACULTY ADVISORY NOTE (PROF. RAJESH KOTHARI):', margin + 12, currentY + 16);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  const splitLines = doc.splitTextToSize(`"${summary.facultyEncouragementNote}"`, contentWidth - 24);
  doc.text(splitLines, margin + 12, currentY + 30);

  // 7. Footer
  const footerY = pageHeight - 32;
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    'SynapseEdu Analytics Engine • Generated automatically for student academic advising • Verified by Lead Faculty',
    margin,
    footerY
  );
  doc.text(`Report ID: SYN-WK5-${student.id.toUpperCase()}`, pageWidth - margin, footerY, { align: 'right' });

  // Save the PDF directly to user's downloads
  const sanitizedStudentName = student.name.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `Weekly_Insight_${sanitizedStudentName}_Week5.pdf`;
  doc.save(filename);

  // Persist insight record to Firestore
  try {
    await saveWeeklyInsightToFirestore({
      id: `insight-${student.id}-wk5`,
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.email,
      weekNumber: 5,
      performanceTrend: summary.performanceTrend,
      missedTopics: summary.missedTopics.map((t) => t.topic),
      status: 'downloaded',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Error logging weekly insight to Firestore:', err);
  }
}
