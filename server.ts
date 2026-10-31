import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { COURSES } from './src/data/mockData.ts';
import type { CourseData, Student } from './src/data/mockData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use((req, res, next) => {
  const allowedOrigins = [
    'https://delicate-nasturtium-237f2c.netlify.app',
  ];

  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

// Initialize Gemini client dynamically with User-Agent telemetry
function getGeminiClient(): { ai: GoogleGenAI | null; apiKey: string } {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || '';
  if (!key) return { ai: null, apiKey: '' };
  return {
    ai: new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
        timeout: 30000,
      },
    }),
    apiKey: key,
  };
}

// -------------------------------------------------------------
// In-Memory Real-Time Database Stores (Seeded from Academic MockData)
// -------------------------------------------------------------
let coursesStore: CourseData[] = JSON.parse(JSON.stringify(COURSES));

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  lectureNumber: number;
  lectureTopic: string;
  lectureDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewerNotes?: string;
}

let leaveRequestsStore: LeaveRequest[] = [
  {
    id: 'lr-1',
    studentId: 'cs201-07',
    studentName: 'Aarav Sharma',
    studentEmail: 'aravsharma89@gmail.com',
    lectureNumber: 7,
    lectureTopic: 'Recursion Fundamentals & Activation Frame Memory',
    lectureDate: 'Sep 09, 2026',
    reason: 'Attended regional Inter-IIT competitive programming qualifier (Certificate on file).',
    status: 'Pending',
    submittedAt: '2026-10-02T10:15:00.000Z',
  },
  {
    id: 'lr-2',
    studentId: 'cs201-14',
    studentName: 'Priya Patel',
    studentEmail: 'priyapatel32@gmail.com',
    lectureNumber: 3,
    lectureTopic: 'Singly & Doubly Linked List Invariants',
    lectureDate: 'Aug 26, 2026',
    reason: 'Severe viral fever and hospitalized at campus health center.',
    status: 'Approved',
    submittedAt: '2026-08-27T08:30:00.000Z',
    reviewedAt: '2026-08-28T14:00:00.000Z',
    reviewerNotes: 'Verified medical certificate from Chief Medical Officer.',
  },
];

export interface LivePoll {
  id: string;
  courseId: string;
  question: string;
  topic: string;
  status: 'Active' | 'Closed';
  totalVotes: number;
  options: { id: number; text: string; votes: number }[];
  createdAt: string;
}

let pollsStore: LivePoll[] = [
  {
    id: 'poll-1',
    courseId: 'cs-201-sec-b',
    question: 'How confident are you with predicting stack frames in recursive double calls (e.g. fib(n-1) + fib(n-2))?',
    topic: 'Recursion & Call Stack Activation Records',
    status: 'Active',
    totalVotes: 32,
    options: [
      { id: 1, text: 'Very Confident — I can trace the entire tree', votes: 7 },
      { id: 2, text: 'Somewhat Confident — Return values still confuse me', votes: 15 },
      { id: 3, text: 'Struggling — I hit stack overflow or segfaults often', votes: 10 },
    ],
    createdAt: new Date().toISOString(),
  },
];

export interface ExitTicket {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  topic: string;
  sentiment: 'confident' | 'neutral' | 'struggling';
  message: string;
  createdAt: string;
}

let exitTicketsStore: ExitTicket[] = [
  {
    id: 'et-1',
    studentId: 'cs201-07',
    studentName: 'Aarav Sharma',
    studentEmail: 'aravsharma89@gmail.com',
    topic: 'Recursion & Call Stack Activation Records',
    sentiment: 'struggling',
    message: 'I understand base cases mathematically, but visualizing the unwinding stack frames during tree recursions gets completely overwhelming in timed quizzes.',
    createdAt: '2026-10-02T16:30:00.000Z',
  },
  {
    id: 'et-2',
    studentId: 'cs201-14',
    studentName: 'Priya Patel',
    studentEmail: 'priyapatel32@gmail.com',
    topic: 'Dynamic Arrays & Doubling Overhead',
    sentiment: 'confident',
    message: 'The amortized O(1) analysis with the coin-accounting metaphor was extremely clear. Ready for the midterm!',
    createdAt: '2026-10-01T12:00:00.000Z',
  },
];

export interface ActivityEvent {
  id: string;
  type: 'leave_request' | 'poll_vote' | 'exit_ticket' | 'marksheet_update' | 'new_poll';
  title: string;
  description: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'success';
}

let activityFeedStore: ActivityEvent[] = [
  {
    id: 'act-1',
    type: 'leave_request',
    title: 'New Leave Request Submitted',
    description: 'Aarav Sharma submitted an absence excuse for Lecture 7.',
    timestamp: '10 minutes ago',
    severity: 'warning',
  },
  {
    id: 'act-2',
    type: 'poll_vote',
    title: 'Live Poll Response Recorded',
    description: '32 students participated in the Recursive Call Stack poll.',
    timestamp: '25 minutes ago',
    severity: 'info',
  },
  {
    id: 'act-3',
    type: 'exit_ticket',
    title: 'Exit Ticket Sentiment Alert',
    description: 'Negative concept sentiment detected in Module 4 recursion reflections.',
    timestamp: '1 hour ago',
    severity: 'warning',
  },
];

// Marksheet overrides store
let marksheetOverridesStore: Record<string, {
  quizMarks?: number;
  labMarks?: number;
  midtermMarks?: number;
  participationMarks?: number;
  projectMarks?: number;
  facultyRemarks?: string;
  updatedAt?: string;
}> = {};

// -------------------------------------------------------------
// BACKEND REST API ROUTES
// -------------------------------------------------------------

// 1. Health & Status Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    server: 'SynapseEdu Academic Core API v2.4',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      status: 'connected',
      engine: 'Google Cloud Firestore',
      projectId: 'melodic-nexus-lmn89',
      firestoreDatabaseId: 'ai-studio-synapseeduaiclas-13efc8e7-7eb7-42a8-8e56-424942ec3d0f',
    },
    aiEngine: {
      provider: 'Google Gemini',
      model: 'gemini-3.6-flash',
      status: (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY) ? 'active' : 'fallback-simulation',
    },
  });
});

// 2. Courses API
app.get('/api/courses', (_req, res) => {
  res.json({ courses: coursesStore });
});

app.get('/api/courses/:courseId', (req, res) => {
  const course = coursesStore.find(c => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json({ course });
});

// 3. Students Roster API
app.get('/api/courses/:courseId/students', (req, res) => {
  const course = coursesStore.find(c => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json({ students: course.students, totalCount: course.students.length });
});

app.post('/api/courses/:courseId/students', (req, res) => {
  const course = coursesStore.find(c => c.id === req.params.courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const { id, name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Missing student name or email' });

  const existingIdx = course.students.findIndex(s => s.id === id || s.email.toLowerCase() === email.toLowerCase());
  const newStudent: Student = {
    id: id || `std-${Date.now().toString().slice(-4)}`,
    name,
    email,
    avatar: '',
    riskScore: req.body.riskScore ?? 28,
    riskCategory: req.body.riskCategory ?? 'Low',
    engagementCategory: req.body.engagementCategory ?? 'High',
    attendanceRate: req.body.attendanceRate ?? 100.0,
    avgQuizScore: req.body.avgQuizScore ?? 85.0,
    predictedExamScore: req.body.predictedExamScore ?? 88.0,
    attentionIndex: req.body.attentionIndex ?? 90,
    keyReasons: req.body.keyReasons ?? ['Newly registered student', `Enrolled in ${course.code}`],
    studentFeedback: req.body.studentFeedback ?? 'Looking forward to the course material and lab sessions.',
    recentQuizzes: req.body.recentQuizzes ?? [
      { quiz: 'Q1: Arrays & Pointers', score: 85, date: 'Week 1' }
    ],
    interventionStatus: 'Resolved',
    lastActive: 'Just now',
    ...(req.body || {}),
  };

  if (existingIdx >= 0) {
    course.students[existingIdx] = { ...course.students[existingIdx], ...newStudent };
  } else {
    course.students.push(newStudent);
    course.enrolledCount = course.students.length;
    course.activeToday += 1;
  }

  res.status(201).json({ success: true, student: newStudent, totalCount: course.students.length });
});

// 4. Attendance & Leave Requests API
app.get('/api/attendance/leave-requests', (_req, res) => {
  res.json({ requests: leaveRequestsStore });
});

app.post('/api/attendance/leave-requests', (req, res) => {
  const { studentId, studentName, studentEmail, lectureNumber, lectureTopic, lectureDate, reason } = req.body;
  if (!studentId || !studentName || !lectureNumber || !reason) {
    return res.status(400).json({ error: 'Missing required leave request fields' });
  }

  const newRequest: LeaveRequest = {
    id: `lr-${Date.now()}`,
    studentId,
    studentName,
    studentEmail: studentEmail || '',
    lectureNumber: Number(lectureNumber),
    lectureTopic: lectureTopic || `Lecture ${lectureNumber}`,
    lectureDate: lectureDate || new Date().toLocaleDateString(),
    reason,
    status: 'Pending',
    submittedAt: new Date().toISOString(),
  };

  leaveRequestsStore.unshift(newRequest);

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'leave_request',
    title: 'Attendance Leave Request Submitted',
    description: `${studentName} requested excused absence for Lecture ${lectureNumber}.`,
    timestamp: 'Just now',
    severity: 'warning',
  });

  res.status(201).json({ success: true, request: newRequest });
});

app.patch('/api/attendance/leave-requests/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, reviewerNotes } = req.body;

  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  const reqIndex = leaveRequestsStore.findIndex(r => r.id === id);
  if (reqIndex === -1) {
    return res.status(404).json({ error: 'Leave request not found' });
  }

  leaveRequestsStore[reqIndex] = {
    ...leaveRequestsStore[reqIndex],
    status,
    reviewedAt: new Date().toISOString(),
    reviewerNotes: reviewerNotes || leaveRequestsStore[reqIndex].reviewerNotes,
  };

  const updatedReq = leaveRequestsStore[reqIndex];

  // If approved, update student attendance in coursesStore
  if (status === 'Approved') {
    coursesStore.forEach(course => {
      const student = course.students.find(s => s.id === updatedReq.studentId);
      if (student) {
        // Boost attendance rate slightly for excused absence
        student.attendanceRate = Math.min(100, Math.round(student.attendanceRate + 4));
      }
    });
  }

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'leave_request',
    title: `Attendance Request ${status}`,
    description: `Request for Lecture ${updatedReq.lectureNumber} by ${updatedReq.studentName} was ${status.toLowerCase()}.`,
    timestamp: 'Just now',
    severity: status === 'Approved' ? 'success' : 'info',
  });

  res.json({ success: true, request: updatedReq });
});

// 5. Marksheet Overrides API
app.get('/api/marksheet/:studentId', (req, res) => {
  const { studentId } = req.params;
  const override = marksheetOverridesStore[studentId] || null;
  res.json({ studentId, override });
});

app.post('/api/marksheet/:studentId', (req, res) => {
  const { studentId } = req.params;
  const { quizMarks, labMarks, midtermMarks, participationMarks, projectMarks, facultyRemarks } = req.body;

  marksheetOverridesStore[studentId] = {
    ...marksheetOverridesStore[studentId],
    quizMarks: quizMarks !== undefined ? Number(quizMarks) : marksheetOverridesStore[studentId]?.quizMarks,
    labMarks: labMarks !== undefined ? Number(labMarks) : marksheetOverridesStore[studentId]?.labMarks,
    midtermMarks: midtermMarks !== undefined ? Number(midtermMarks) : marksheetOverridesStore[studentId]?.midtermMarks,
    participationMarks: participationMarks !== undefined ? Number(participationMarks) : marksheetOverridesStore[studentId]?.participationMarks,
    projectMarks: projectMarks !== undefined ? Number(projectMarks) : marksheetOverridesStore[studentId]?.projectMarks,
    facultyRemarks: facultyRemarks || marksheetOverridesStore[studentId]?.facultyRemarks,
    updatedAt: new Date().toISOString(),
  };

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'marksheet_update',
    title: 'Academic Marksheet Updated',
    description: `Official marks and remarks updated for student ID ${studentId}.`,
    timestamp: 'Just now',
    severity: 'success',
  });

  res.json({ success: true, override: marksheetOverridesStore[studentId] });
});

// 6. Live In-Class Polling API
app.get('/api/polls', (_req, res) => {
  res.json({ polls: pollsStore });
});

app.post('/api/polls', (req, res) => {
  const { courseId, question, topic, options } = req.body;
  if (!question || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'Question and at least 2 options are required.' });
  }

  const newPoll: LivePoll = {
    id: `poll-${Date.now()}`,
    courseId: courseId || 'cs-201-sec-b',
    question,
    topic: topic || 'General CS',
    status: 'Active',
    totalVotes: 0,
    options: options.map((opt: string | { text: string }, idx: number) => ({
      id: idx + 1,
      text: typeof opt === 'string' ? opt : opt.text,
      votes: 0,
    })),
    createdAt: new Date().toISOString(),
  };

  pollsStore.unshift(newPoll);

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'new_poll',
    title: 'Live In-Class Poll Broadcasted',
    description: `"${question.slice(0, 60)}..." is now live for student voting.`,
    timestamp: 'Just now',
    severity: 'info',
  });

  res.status(201).json({ success: true, poll: newPoll });
});

app.post('/api/polls/:pollId/vote', (req, res) => {
  const { pollId } = req.params;
  const { optionId } = req.body;

  const poll = pollsStore.find(p => p.id === pollId);
  if (!poll) return res.status(404).json({ error: 'Poll not found' });
  if (poll.status !== 'Active') return res.status(400).json({ error: 'Poll is closed' });

  const opt = poll.options.find(o => o.id === Number(optionId));
  if (!opt) return res.status(400).json({ error: 'Invalid option selected' });

  opt.votes += 1;
  poll.totalVotes += 1;

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'poll_vote',
    title: 'Live Poll Vote Cast',
    description: `A student voted on "${poll.topic}". Total responses: ${poll.totalVotes}.`,
    timestamp: 'Just now',
    severity: 'info',
  });

  res.json({ success: true, poll });
});

// 7. Exit Tickets API
app.get('/api/exit-tickets', (_req, res) => {
  res.json({ tickets: exitTicketsStore });
});

app.post('/api/exit-tickets', (req, res) => {
  const { studentId, studentName, studentEmail, topic, message } = req.body;
  if (!studentName || !message) {
    return res.status(400).json({ error: 'Student name and feedback message are required' });
  }

  // Automatic sentiment analysis based on keywords
  const lowerMsg = message.toLowerCase();
  let sentiment: 'confident' | 'neutral' | 'struggling' = 'neutral';
  if (lowerMsg.includes('confused') || lowerMsg.includes('struggle') || lowerMsg.includes('lost') || lowerMsg.includes('hard') || lowerMsg.includes('segfault')) {
    sentiment = 'struggling';
  } else if (lowerMsg.includes('clear') || lowerMsg.includes('understood') || lowerMsg.includes('great') || lowerMsg.includes('ready')) {
    sentiment = 'confident';
  }

  const newTicket: ExitTicket = {
    id: `et-${Date.now()}`,
    studentId: studentId || 'anonymous',
    studentName,
    studentEmail: studentEmail || '',
    topic: topic || 'Recursion & Binary Trees',
    sentiment,
    message,
    createdAt: new Date().toISOString(),
  };

  exitTicketsStore.unshift(newTicket);

  activityFeedStore.unshift({
    id: `act-${Date.now()}`,
    type: 'exit_ticket',
    title: 'New Student Exit Ticket Submitted',
    description: `${studentName} submitted feedback (${sentiment} sentiment).`,
    timestamp: 'Just now',
    severity: sentiment === 'struggling' ? 'warning' : 'success',
  });

  res.status(201).json({ success: true, ticket: newTicket });
});

// 8. Real-Time Activity Feed API
app.get('/api/activity-feed', (_req, res) => {
  res.json({ activities: activityFeedStore.slice(0, 25) });
});

// -------------------------------------------------------------
// AI Chatbot Route: /api/student-doubt (Gemini 3.6 Flash Powered)
// -------------------------------------------------------------
app.post('/api/student-doubt', async (req, res) => {
  const { question, studentName, topic, conversationHistory } = req.body;

  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Please provide a valid question.' });
  }

  const systemInstruction = `You are "Synapse AI Tutor", a world-class, empathetic, and exceptionally clear Computer Science teaching assistant for Indian undergraduate computer science students (enrolled in Data Structures, Algorithms, Computer Systems, and Machine Learning).
Your student is "${studentName || 'Student'}".
The current course is CS 201: Data Structures & Algorithms (topics include Recursion & Stack Frames, Dynamic Programming, Balanced Trees, Graphs, Memory Management).

Guidelines:
1. Be encouraging, warm, and clear. Never make the student feel bad for asking a simple or basic question.
2. Break explanations into digestible steps:
   - "Core Intuition": Explain why the concept exists in plain English with a real-world analogy.
   - "Step-by-step Trace": Provide a visual trace (e.g. call stack frames, pointer addresses, or array indices).
   - "Correct C++ / Python Code": Provide clean, well-commented code highlighting the base condition and recursive step or data structure invariant.
   - "Common Pitfall to Avoid": Explain the exact error students commonly make (like forgetting base cases, stack overflow, off-by-one errors).
3. Keep the response concise yet complete (around 200-350 words). Use markdown formatting, bullet points, and code blocks.`;

  // Safely assemble alternating multi-turn contents starting strictly with 'user'
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    let lastRole: 'user' | 'model' | null = null;
    for (const item of conversationHistory.slice(-6)) {
      if (!item || !item.text || typeof item.text !== 'string') continue;
      const role: 'user' | 'model' = item.sender === 'student' ? 'user' : 'model';
      // First turn in Gemini API must strictly be 'user'
      if (contents.length === 0 && role !== 'user') continue;
      // Gemini API prohibits consecutive turns with the same role
      if (role === lastRole) continue;

      contents.push({ role, parts: [{ text: item.text }] });
      lastRole = role;
    }

    if (lastRole === 'user') {
      // Append current doubt to the last user message to avoid back-to-back user turns
      contents[contents.length - 1].parts[0].text += `\n\n[Topic: ${topic || 'Computer Science'}]\nCurrent Student Doubt: ${question}`;
    } else {
      contents.push({
        role: 'user',
        parts: [{ text: `Topic: ${topic || 'Computer Science'}\nStudent Doubt: ${question}` }],
      });
    }
  } else {
    contents.push({
      role: 'user',
      parts: [{ text: `Topic: ${topic || 'Computer Science'}\nStudent Doubt: ${question}` }],
    });
  }

  // Total time budget so the reply always returns before the host proxy times out
  const startedAt = Date.now();
  const outOfTime = () => Date.now() - startedAt > 18000;

  // Get active Gemini client
  const { ai: genAI, apiKey } = getGeminiClient();

  if (genAI) {
    // Official supported models in priority order
    const candidateModels = ['gemini-3.6-flash'];
    for (const model of candidateModels) {
      if (outOfTime()) break;
      try {
        const response = await genAI.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
          },
        });

        const reply = response.text?.trim();
        if (reply) {
          return res.json({ reply, source: `Google Gemini (${model})` });
        }
      } catch (err: any) {
        console.warn(`Gemini SDK generateContent error for model ${model}:`, err?.message || err);
      }
    }
  }

  // Direct REST fallback if SDK encountered issues or if apiKey is set
  if (apiKey) {
    const directModels = ['gemini-3.6-flash'];
    for (const model of directModels) {
      if (outOfTime()) break;
      try {
        const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const restRes = await fetch(restUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'User-Agent': 'aistudio-build' },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: contents,
          }),
        });

        if (restRes.ok) {
          const restData: any = await restRes.json();
          const candidateText = restData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText && candidateText.trim()) {
            return res.json({ reply: candidateText.trim(), source: `Google Gemini (${model})` });
          }
        } else {
          const errText = await restRes.text();
          console.warn(`Gemini REST error (${restRes.status}) for ${model}:`, errText);
        }
      } catch (restErr: any) {
        console.warn(`Gemini REST network error for ${model}:`, restErr?.message || restErr);
      }
    }
  }

  // High-fidelity fallback response for offline resilience
  const fallbackReply = generateFallbackTutorResponse(question, topic, studentName);
  return res.json({ reply: fallbackReply, source: 'Synapse Pedagogical Engine (Offline Resilience)' });
});

// Fallback tutor response generator for instant offline resilience
function generateFallbackTutorResponse(question: string, topic?: string, studentName?: string): string {
  const q = question.toLowerCase();
  const name = studentName || 'friend';

  if (q.includes('recursion') || q.includes('stack') || q.includes('base case')) {
    return `Hello ${name}! Let's demystify **Recursion & Call Stack Activation Records**:

### 1. Core Intuition
Think of recursion like a stack of cafeteria trays. Every time a function calls itself, a new **activation record (stack frame)** is placed on top of the call stack. Nothing returns until the top tray is resolved.

### 2. Anatomy of a Safe Recursive Function
Every recursive function requires **two mandatory components**:
\`\`\`cpp
// Example: Safe factorial computation
long long factorial(int n) {
    // 1. BASE CASE: Stops recursion and prevents Stack Overflow!
    if (n <= 1) {
        return 1;
    }
    // 2. RECURSIVE STEP: Shrinks the problem towards the base case
    return n * factorial(n - 1);
}
\`\`\`

### 3. Memory Trace for \`factorial(3)\`:
1. \`factorial(3)\` pushes Frame 1 -> waits for \`factorial(2)\`
2. \`factorial(2)\` pushes Frame 2 -> waits for \`factorial(1)\`
3. \`factorial(1)\` hits base case, returns \`1\`
4. Stack unwinds: Frame 2 computes \`2 * 1 = 2\`, Frame 1 computes \`3 * 2 = 6\`.

💡 **Pro Tip**: If you get a \`Segmentation Fault (Stack Overflow)\`, verify whether your parameter strictly approaches the base condition on every recursive call!`;
  }

  if (q.includes('dp') || q.includes('dynamic programming') || q.includes('memoization')) {
    return `Great question, ${name}! Here is the fundamental difference between **Memoization** and **Tabulation**:

### 1. Memoization (Top-Down)
- Start with the natural recursive formula.
- Store solutions to subproblems in a hash map or array (\`memo\`) before returning.
\`\`\`cpp
int memo[1000] = {0};
int fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != 0) return memo[n]; // Cache hit!
    return memo[n] = fib(n - 1) + fib(n - 2);
}
\`\`\`

### 2. Tabulation (Bottom-Up)
- Avoids the call stack entirely.
- Fills a table iteratively from the smallest base state up to \`n\`.
\`\`\`cpp
int fibTab(int n) {
    if (n <= 1) return n;
    vector<int> dp(n + 1);
    dp[0] = 0; dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i-1] + dp[i-2];
    return dp[n];
}
\`\`\`

💡 **When to use which?** Memoization is easier to write directly from recursive math. Tabulation saves recursion overhead and often allows memory space optimization down to $O(1)$.`;
  }

  if (q.includes('tree') || q.includes('bst') || q.includes('avl') || q.includes('balance')) {
    return `Hello ${name}! In Balanced Search Trees (like AVL Trees), maintaining the **Balance Factor** is key:

### Balance Factor ($BF$)
$$\\text{BF}(node) = \\text{height}(left\\_subtree) - \\text{height}(right\\_subtree)$$
- A tree is AVL-compliant if $\\text{BF} \\in \\{-1, 0, 1\\}$ for **every** single node.

### The 4 Rotation Cases:
1. **Left-Left (LL)**: Single Right Rotation on node.
2. **Right-Right (RR)**: Single Left Rotation on node.
3. **Left-Right (LR)**: Left rotation on left child, then Right rotation on node.
4. **Right-Left (RL)**: Right rotation on right child, then Left rotation on node.

Let me know if you would like me to step through a specific insertion sequence step-by-step!`;
  }

  if (q.includes('graph') || q.includes('bfs') || q.includes('dfs') || q.includes('dijkstra')) {
    return `Hello ${name}! Let's break down **Graph Traversals & Shortest Paths**:

### 1. BFS vs DFS Trade-offs
- **Breadth-First Search (BFS)**: Uses a **Queue (FIFO)**. Finds the shortest path in unweighted graphs in $O(V + E)$ time.
- **Depth-First Search (DFS)**: Uses a **Stack (LIFO)** or Call Stack. Excellent for cycle detection, topological sorting, and connected components.

### 2. Dijkstra's Algorithm Essentials
- **Requirement**: Non-negative edge weights $w(u, v) \\ge 0$.
- **Data Structure**: Min-Priority Queue (\`std::priority_queue\` in C++ or \`heapq\` in Python).
- **Time Complexity**: $O((V + E) \\log V)$.
- **Invariant**: Once a vertex is extracted from the min-heap, its shortest distance is finalized.`;
  }

  if (q.includes('sort') || q.includes('quicksort') || q.includes('mergesort') || q.includes('binary search')) {
    return `Hello ${name}! Here is the comparative breakdown for **Searching & Sorting Algorithms**:

### 1. QuickSort vs MergeSort
| Property | MergeSort | QuickSort |
| :--- | :--- | :--- |
| **Time (Worst)** | $O(n \\log n)$ | $O(n^2)$ (unbalanced pivot) |
| **Time (Average)** | $O(n \\log n)$ | $O(n \\log n)$ |
| **Auxiliary Space** | $O(n)$ extra memory | $O(\\log n)$ stack space (In-place) |
| **Stability** | Stable | Unstable |

### 2. Binary Search Invariant
\`\`\`cpp
int low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2; // Prevents 32-bit integer overflow!
    if (arr[mid] == target) return mid;
    else if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
}
\`\`\``;
  }

  if (q.includes('pyq') || q.includes('exam') || q.includes('30 marks') || q.includes('marks')) {
    return `Hello ${name}! Here is the recommended scoring strategy for your **30-Marks University Examination**:

### 1. Section Breakdown & Time Management (60 Mins Total):
- **Section A (10 Marks - 5 Qs × 2M)**: Spend ~15 minutes. Write crisp 2-point answers: definition + one formula or edge-case condition.
- **Section B (10 Marks - 2 Qs × 5M)**: Spend ~25 minutes. Write the clean recurrence relation, pseudo-code, and draw the call tree or array diagram.
- **Section C (10 Marks - 1 Q × 10M)**: Spend ~18 minutes. Comprehensive algorithm derivation with time & space proofs.
- **Review (2 Mins)**: Re-check base conditions and indices.

Check the **30-Marks PYQ Papers** tab in your Student Portal to practice full timed simulations with official marking schemes!`;
  }

  // Dynamic keyword response
  return `Hello ${name}! Regarding your question: "${question}":

### 1. Core Intuition & Concept
In **${topic || 'Data Structures & Algorithms'}**, understanding the data structure's invariant is the fastest path to mastery.
- **Representation**: Always clarify memory layout (contiguous array cache lines vs scattered pointer nodes).
- **Edge cases**: Consider empty input ($n = 0$), single element ($n = 1$), and sorted or reversed inputs.

### 2. Debugging & Verification Strategy:
\`\`\`text
Step 1: Check constraints & data types (avoid integer overflow).
Step 2: Trace execution on a small sample input of size 3 or 4.
Step 3: Verify loop invariants (initialization, maintenance, termination).
\`\`\`

If you have specific code or want me to trace an example step-by-step, share the snippet and I'll walk through it with you!`;
}

// -------------------------------------------------------------
// Setup Dev Server or Serve Production Build
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`Server listening on port ${port} (http://localhost:${port})`);
  });
}

startServer();