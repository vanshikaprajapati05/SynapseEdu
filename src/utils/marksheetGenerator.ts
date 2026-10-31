import { jsPDF } from 'jspdf';
import { Student, CourseData } from '../data/mockData';

export interface AssessmentItem {
  id: string;
  name: string;
  category: 'Quizzes' | 'Lab Practicals' | 'Midterm Exam' | 'Participation' | 'Final Project';
  weight: number; // percentage, e.g. 20
  maxMarks: number;
  obtainedMarks: number;
  classAverage: number;
  letterGrade: string;
  feedback: string;
}

export interface StudentMarksheet {
  studentId: string;
  studentName: string;
  studentEmail: string;
  rollNumber: string;
  courseCode: string;
  courseTitle: string;
  semester: string;
  department: string;
  instructorName: string;
  issueDate: string;
  
  // Scores & Overall
  assessments: AssessmentItem[];
  totalMaxMarks: number;
  totalObtainedMarks: number;
  cumulativePercentage: number;
  finalLetterGrade: string;
  gpa: number; // on 10.0 scale
  classRank: number;
  totalStudents: number;
  attendanceRate: number;
  attendanceStatus: 'Eligible for Finals' | 'Warning: Low Attendance' | 'Debarred from Exam';
  academicStanding: 'First Division with Distinction' | 'First Division' | 'Second Division' | 'Needs Improvement';
  facultyRemarks: string;
}

export interface AttendanceRecord {
  lectureNumber: number;
  date: string;
  topic: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  time: string;
  attentionScore: number;
  notes: string;
}

export function getGradeFromPercentage(pct: number): { letter: string; gpa: number; standing: StudentMarksheet['academicStanding'] } {
  if (pct >= 90) return { letter: 'A+', gpa: 10.0, standing: 'First Division with Distinction' };
  if (pct >= 80) return { letter: 'A', gpa: 9.0, standing: 'First Division with Distinction' };
  if (pct >= 75) return { letter: 'B+', gpa: 8.0, standing: 'First Division' };
  if (pct >= 65) return { letter: 'B', gpa: 7.0, standing: 'First Division' };
  if (pct >= 55) return { letter: 'C+', gpa: 6.0, standing: 'Second Division' };
  if (pct >= 50) return { letter: 'C', gpa: 5.0, standing: 'Second Division' };
  return { letter: 'D', gpa: 4.0, standing: 'Needs Improvement' };
}

/**
 * Generates structured student marksheet data based on current student data and optional cloud overrides
 */
export function getStudentMarksheet(
  student: Student, 
  course: CourseData, 
  override?: {
    quizMarks?: number;
    labMarks?: number;
    midtermMarks?: number;
    participationMarks?: number;
    projectMarks?: number;
    facultyRemarks?: string;
  }
): StudentMarksheet {
  const avgQuiz = student.avgQuizScore || 70;
  const predicted = student.predictedExamScore || 65;
  const attendance = student.attendanceRate || 75;

  // Compute component scores with override support
  const quizMarks = override?.quizMarks !== undefined ? override.quizMarks : Math.round(avgQuiz * 0.95);
  const labMarks = override?.labMarks !== undefined ? override.labMarks : Math.min(100, Math.round(avgQuiz * 1.05 + 4));
  const midtermMarks = override?.midtermMarks !== undefined ? override.midtermMarks : Math.round((avgQuiz * 0.6 + predicted * 0.4));
  const participationMarks = override?.participationMarks !== undefined ? override.participationMarks : Math.round((attendance * 0.7 + student.attentionIndex * 0.3));
  const projectMarks = override?.projectMarks !== undefined ? override.projectMarks : Math.round(predicted * 0.98);

  const assessments: AssessmentItem[] = [
    {
      id: 'as-1',
      name: 'Continuous Diagnostic Quizzes (Weeks 1-5)',
      category: 'Quizzes',
      weight: 20,
      maxMarks: 100,
      obtainedMarks: quizMarks,
      classAverage: 73,
      letterGrade: getGradeFromPercentage(quizMarks).letter,
      feedback: avgQuiz < 65 ? 'Struggled on recursive stack frames, strong on linear lists.' : 'Consistent diagnostic retention.',
    },
    {
      id: 'as-2',
      name: 'Data Structures Lab Practicals & Coding Tests',
      category: 'Lab Practicals',
      weight: 25,
      maxMarks: 100,
      obtainedMarks: labMarks,
      classAverage: 79,
      letterGrade: getGradeFromPercentage(labMarks).letter,
      feedback: 'Clean C++ pointer implementations and passed all test suites.',
    },
    {
      id: 'as-3',
      name: 'Mid-Semester Theory Examination',
      category: 'Midterm Exam',
      weight: 25,
      maxMarks: 100,
      obtainedMarks: midtermMarks,
      classAverage: 69,
      letterGrade: getGradeFromPercentage(midtermMarks).letter,
      feedback: midtermMarks < 60 ? 'Needs more clarity on recurrence relations and Master Theorem.' : 'Well structured algorithmic pseudocode.',
    },
    {
      id: 'as-4',
      name: 'Class Participation & Exit Ticket Reflections',
      category: 'Participation',
      weight: 10,
      maxMarks: 100,
      obtainedMarks: participationMarks,
      classAverage: 82,
      letterGrade: getGradeFromPercentage(participationMarks).letter,
      feedback: attendance < 75 ? 'Irregular attendance impacted in-class poll participation.' : 'Active in doubt sessions and peer discussions.',
    },
    {
      id: 'as-5',
      name: 'Course Capstone Project (Graph & Tree Indexer)',
      category: 'Final Project',
      weight: 20,
      maxMarks: 100,
      obtainedMarks: projectMarks,
      classAverage: 75,
      letterGrade: getGradeFromPercentage(projectMarks).letter,
      feedback: 'Working prototype delivered with sound algorithmic time complexity analysis.',
    },
  ];

  // Weighted cumulative calculation
  let weightedSum = 0;
  let totalWeight = 0;
  assessments.forEach((a) => {
    weightedSum += (a.obtainedMarks / a.maxMarks) * a.weight;
    totalWeight += a.weight;
  });

  const cumulativePercentage = Math.round((weightedSum / totalWeight) * 100) / 100;
  const gradeInfo = getGradeFromPercentage(cumulativePercentage);

  // Attendance standing
  let attendanceStatus: StudentMarksheet['attendanceStatus'] = 'Eligible for Finals';
  if (attendance < 65) {
    attendanceStatus = 'Debarred from Exam';
  } else if (attendance < 75) {
    attendanceStatus = 'Warning: Low Attendance';
  }

  // Rank estimation
  const sortedStudents = [...course.students].sort((a, b) => b.predictedExamScore - a.predictedExamScore);
  const rank = Math.max(1, sortedStudents.findIndex((s) => s.id === student.id) + 1);

  const rollNumber = `2024CSB${student.id.replace(/\D/g, '').padStart(3, '0') || '101'}`;

  let facultyRemarks = override?.facultyRemarks || 'Demonstrates steady problem-solving aptitude. Recommended to schedule 1:1 revision on recursive activation records before finals.';
  if (!override?.facultyRemarks) {
    if (student.riskCategory === 'High') {
      facultyRemarks = 'Action Required: Attendance and diagnostic quiz scores fall below academic standards. Immediate TA mentorship clinic required to qualify for finals.';
    } else if (cumulativePercentage >= 85) {
      facultyRemarks = 'Exemplary academic progress and strong grasp of core algorithmic invariants. Recommended for advanced algorithms honors seminar.';
    }
  }

  return {
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    rollNumber,
    courseCode: course.code,
    courseTitle: course.title,
    semester: 'Semester III, Fall 2026',
    department: 'Department of Computer Science & Engineering',
    instructorName: 'Prof. Rajesh Kothari',
    issueDate: 'October 02, 2026',
    assessments,
    totalMaxMarks: 500,
    totalObtainedMarks: Math.round(assessments.reduce((acc, a) => acc + a.obtainedMarks, 0)),
    cumulativePercentage,
    finalLetterGrade: gradeInfo.letter,
    gpa: gradeInfo.gpa,
    classRank: rank,
    totalStudents: course.students.length,
    attendanceRate: attendance,
    attendanceStatus,
    academicStanding: gradeInfo.standing,
    facultyRemarks,
  };
}

/**
 * Builds the complete lecture-by-lecture attendance log for a student
 */
export function getStudentAttendanceLog(student: Student): AttendanceRecord[] {
  const isGood = student.attendanceRate >= 80;
  const isMed = student.attendanceRate >= 70 && student.attendanceRate < 80;

  const topics = [
    { num: 1, date: 'Aug 21, 2026', topic: 'Course Induction & Asymptotic Analysis O(n), Omega, Theta' },
    { num: 2, date: 'Aug 23, 2026', topic: 'Dynamic Arrays & Memory Allocation Models' },
    { num: 3, date: 'Aug 26, 2026', topic: 'Singly & Doubly Linked List Invariants' },
    { num: 4, date: 'Aug 28, 2026', topic: 'Circular Lists & Fast-Slow Pointer Traversal' },
    { num: 5, date: 'Sep 02, 2026', topic: 'Stack Abstract Data Type & Parenthesis Balancing' },
    { num: 6, date: 'Sep 04, 2026', topic: 'Queue Architectures & Circular Ring Buffers' },
    { num: 7, date: 'Sep 09, 2026', topic: 'Recursion Fundamentals & Activation Frame Memory' },
    { num: 8, date: 'Sep 11, 2026', topic: 'Tree Traversals: Preorder, Inorder, Postorder' },
    { num: 9, date: 'Sep 16, 2026', topic: 'Binary Search Trees & Search-Insert-Delete Invariants' },
    { num: 10, date: 'Sep 18, 2026', topic: 'AVL Tree Rotations: LL, RR, LR, RL Rebalancing' },
    { num: 11, date: 'Sep 23, 2026', topic: 'Binary Heaps & Priority Queues (Heapify)' },
    { num: 12, date: 'Sep 25, 2026', topic: 'Graph Representation: Adjacency Matrix vs List' },
    { num: 13, date: 'Sep 30, 2026', topic: 'Breadth First Search (BFS) & Shortest Path Trees' },
    { num: 14, date: 'Oct 02, 2026', topic: 'Depth First Search (DFS) & Topological Sorting' },
  ];

  return topics.map((t, index) => {
    let status: AttendanceRecord['status'] = 'Present';
    let attentionScore = Math.min(96, Math.max(55, Math.round(student.attentionIndex + (index % 4) * 3 - 5)));

    if (!isGood) {
      if (index === 6 || index === 9 || (!isMed && (index === 2 || index === 11))) {
        status = 'Absent';
        attentionScore = 0;
      } else if (index === 4) {
        status = 'Late';
        attentionScore = 62;
      }
    } else {
      if (index === 5) {
        status = 'Excused';
        attentionScore = 0;
      }
    }

    return {
      lectureNumber: t.num,
      date: t.date,
      topic: t.topic,
      status,
      time: '10:00 AM - 11:30 AM',
      attentionScore,
      notes: status === 'Absent' ? 'Unexcused Absence — Recording available on portal' : 
             status === 'Late' ? 'Arrived 15 mins late due to campus transport' : 
             status === 'Excused' ? 'Approved medical leave by Dean Office' : 'Full class attendance confirmed',
    };
  });
}

/**
 * Downloads official PDF marksheet slip for the student using jsPDF
 */
export async function downloadMarksheetPDF(student: Student, course: CourseData): Promise<void> {
  const marksheet = getStudentMarksheet(student, course);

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
  const navyDark = [15, 23, 42];
  const primaryIndigo = [79, 70, 229];
  const slateBorder = [226, 232, 240];
  const textDark = [30, 41, 59];
  const textMuted = [100, 116, 139];
  const bgLight = [248, 250, 252];

  // 1. Header Banner
  doc.setFillColor(navyDark[0], navyDark[1], navyDark[2]);
  doc.rect(0, 0, pageWidth, 90, 'F');

  // University Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SYNAPSE UNIVERSITY OF TECHNOLOGY', margin, 34);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text('OFFICIAL PROVISIONAL STATEMENT OF GRADES & MARKSHEET', margin, 50);
  doc.text(`${marksheet.department}  |  Academic Year 2026-2027`, margin, 65);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(165, 180, 252);
  doc.text(`ROLL NO: ${marksheet.rollNumber}`, pageWidth - margin, 42, { align: 'right' });
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`ISSUED: ${marksheet.issueDate}`, pageWidth - margin, 60, { align: 'right' });

  let currentY = 106;

  // 2. Student Info Card
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.setDrawColor(slateBorder[0], slateBorder[1], slateBorder[2]);
  doc.roundedRect(margin, currentY, contentWidth, 54, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(marksheet.studentName, margin + 14, currentY + 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Course: ${marksheet.courseCode} - ${marksheet.courseTitle}`, margin + 14, currentY + 34);
  doc.text(`Email: ${marksheet.studentEmail}   |   Instructor: ${marksheet.instructorName}`, margin + 14, currentY + 46);

  // Overall Grade Badge on the right
  const badgeColor = marksheet.cumulativePercentage >= 75 ? [16, 185, 129] : marksheet.cumulativePercentage >= 60 ? [245, 158, 11] : [239, 68, 68];
  doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
  doc.roundedRect(pageWidth - margin - 110, currentY + 12, 96, 30, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`GRADE ${marksheet.finalLetterGrade}`, pageWidth - margin - 62, currentY + 28, { align: 'center' });
  doc.setFontSize(7.5);
  doc.text(`${marksheet.cumulativePercentage}% (GPA: ${marksheet.gpa}/10)`, pageWidth - margin - 62, currentY + 38, { align: 'center' });

  currentY += 70;

  // 3. Table Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(navyDark[0], navyDark[1], navyDark[2]);
  doc.text('ACADEMIC ASSESSMENT BREAKDOWN & WEIGHTED SCORES', margin, currentY);

  currentY += 12;

  // Table Columns
  doc.setFillColor(primaryIndigo[0], primaryIndigo[1], primaryIndigo[2]);
  doc.rect(margin, currentY, contentWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');

  doc.text('ASSESSMENT COMPONENT', margin + 8, currentY + 14);
  doc.text('WEIGHT', margin + 230, currentY + 14);
  doc.text('MAX', margin + 290, currentY + 14);
  doc.text('OBTAINED', margin + 340, currentY + 14);
  doc.text('CLASS AVG', margin + 410, currentY + 14);
  doc.text('GRADE', pageWidth - margin - 25, currentY + 14, { align: 'right' });

  currentY += 22;

  // Table Rows
  marksheet.assessments.forEach((item, idx) => {
    const isEven = idx % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.rect(margin, currentY, contentWidth, 28, 'F');
    doc.setDrawColor(slateBorder[0], slateBorder[1], slateBorder[2]);
    doc.line(margin, currentY + 28, pageWidth - margin, currentY + 28);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(item.name, margin + 8, currentY + 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(item.feedback, margin + 8, currentY + 23);

    doc.text(`${item.weight}%`, margin + 230, currentY + 17);
    doc.text(`${item.maxMarks}`, margin + 290, currentY + 17);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`${item.obtainedMarks}`, margin + 340, currentY + 17);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(`${item.classAverage}%`, margin + 410, currentY + 17);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryIndigo[0], primaryIndigo[1], primaryIndigo[2]);
    doc.text(item.letterGrade, pageWidth - margin - 25, currentY + 17, { align: 'right' });

    currentY += 28;
  });

  // Total summary row
  currentY += 4;
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.rect(margin, currentY, contentWidth, 26, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(navyDark[0], navyDark[1], navyDark[2]);
  doc.text('TOTAL CUMULATIVE SCORE', margin + 8, currentY + 17);
  doc.text('100%', margin + 230, currentY + 17);
  doc.text('500', margin + 290, currentY + 17);
  doc.text(`${marksheet.totalObtainedMarks}`, margin + 340, currentY + 17);
  doc.text(`${marksheet.cumulativePercentage}%`, margin + 410, currentY + 17);
  doc.text(marksheet.finalLetterGrade, pageWidth - margin - 25, currentY + 17, { align: 'right' });

  currentY += 38;

  // 4. Academic Standing & Attendance Statistics Cards
  const colW = (contentWidth - 12) / 2;
  
  // Left card: Attendance status
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.setDrawColor(slateBorder[0], slateBorder[1], slateBorder[2]);
  doc.roundedRect(margin, currentY, colW, 64, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('ATTENDANCE ELIGIBILITY', margin + 10, currentY + 16);

  doc.setFontSize(14);
  doc.setTextColor(marksheet.attendanceRate < 75 ? 220 : 16, marksheet.attendanceRate < 75 ? 38 : 140, marksheet.attendanceRate < 75 ? 38 : 80);
  doc.text(`${marksheet.attendanceRate}%`, margin + 10, currentY + 36);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Status: ${marksheet.attendanceStatus}`, margin + 10, currentY + 50);

  // Right card: Class Rank & Standing
  const rightX = margin + colW + 12;
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.roundedRect(rightX, currentY, colW, 64, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('ACADEMIC STANDING & COHORT RANK', rightX + 10, currentY + 16);

  doc.setFontSize(14);
  doc.setTextColor(primaryIndigo[0], primaryIndigo[1], primaryIndigo[2]);
  doc.text(`Rank #${marksheet.classRank} of ${marksheet.totalStudents}`, rightX + 10, currentY + 36);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(marksheet.academicStanding, rightX + 10, currentY + 50);

  currentY += 76;

  // 5. Faculty Remarks & Signature
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(slateBorder[0], slateBorder[1], slateBorder[2]);
  doc.roundedRect(margin, currentY, contentWidth, 75, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(navyDark[0], navyDark[1], navyDark[2]);
  doc.text('FACULTY IN-CHARGE PEDAGOGICAL REMARKS', margin + 10, currentY + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  const splitRemarks = doc.splitTextToSize(marksheet.facultyRemarks, contentWidth - 20);
  doc.text(splitRemarks, margin + 10, currentY + 32);

  // Signature Block
  const sigY = pageHeight - 65;
  doc.setDrawColor(148, 163, 184);
  doc.line(margin + 20, sigY, margin + 170, sigY);
  doc.line(pageWidth - margin - 170, sigY, pageWidth - margin - 20, sigY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(marksheet.instructorName, margin + 95, sigY + 12, { align: 'center' });
  doc.text('Controller of Examinations', pageWidth - margin - 95, sigY + 12, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('Faculty Signature & Stamp', margin + 95, sigY + 22, { align: 'center' });
  doc.text('Synapse University Academic Office', pageWidth - margin - 95, sigY + 22, { align: 'center' });

  // Save the PDF
  const filename = `${marksheet.rollNumber}_Academic_Marksheet_${marksheet.courseCode}.pdf`;
  doc.save(filename);
}
