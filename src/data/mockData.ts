export interface Student {
  id: string;
  name: string;
  avatar: string;
  email: string;
  riskScore: number; // 0-100
  riskCategory: 'High' | 'Moderate' | 'Low';
  engagementCategory: 'High' | 'Medium' | 'Low';
  attendanceRate: number; // %
  avgQuizScore: number; // %
  predictedExamScore: number; // %
  attentionIndex: number; // 0-100
  keyReasons: string[];
  studentFeedback: string;
  recentQuizzes: { quiz: string; score: number; date: string }[];
  interventionStatus: 'Action Required' | 'Scheduled' | 'In Progress' | 'Resolved';
  assignedIntervention?: string;
  lastActive: string;
}

export interface TopicDifficulty {
  id: string;
  name: string;
  module: string;
  difficultyScore: number; // 0-100
  studentsStruggling: number; // count
  classAvgScore: number; // %
  trend: 'increasing' | 'stable' | 'decreasing';
  exampleComments: {
    studentName: string;
    quote: string;
    sentimentScore: number; // -1 to 1
  }[];
  recommendedActions: {
    title: string;
    type: 'Revision Lecture' | 'Practice Worksheet' | 'Interactive Diagnostic' | 'Office Hours Focus';
    description: string;
    estimatedLift: string;
  }[];
}

export interface Recommendation {
  id: string;
  priority: 'Critical' | 'High' | 'Medium';
  category: 'Class Intervention' | 'At-Risk Outreach' | 'Curriculum Adjustment' | 'Positive Reinforcement';
  title: string;
  description: string;
  targetGroup: string;
  potentialImpact: string;
  suggestedActionLabel: string;
  actionType: 'schedule_session' | 'draft_outreach' | 'generate_practice' | 'review_rubric';
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface WeeklyTrend {
  week: string;
  weekNumber: number;
  topic: string;
  avgEngagement: number; // %
  avgAttendance: number; // %
  avgQuizScore: number; // %
  atRiskCount: number;
  highlightNote: string;
}

export interface CourseData {
  id: string;
  code: string;
  title: string;
  term: string;
  institution: string;
  enrolledCount: number;
  activeToday: number;
  metrics: {
    avgEngagement: number;
    engagementDelta: number; // vs last week
    atRiskCount: number;
    atRiskDelta: number;
    predictedClassScore: number;
    targetScore: number;
    avgAttendance: number;
    attendanceDelta: number;
    diagnosticMastery: number;
  };
  engagementBreakdown: {
    high: { percentage: number; count: number; description: string };
    medium: { percentage: number; count: number; description: string };
    low: { percentage: number; count: number; description: string };
  };
  weeklyTrends: WeeklyTrend[];
  topics: TopicDifficulty[];
  recommendations: Recommendation[];
  students: Student[];
}

export const COURSES: CourseData[] = [
  {
    id: 'cs-201-sec-b',
    code: 'CS 201',
    title: 'Data Structures & Algorithms',
    term: 'Semester 1 · Section B',
    institution: 'Department of Computer Science & Engineering',
    enrolledCount: 32,
    activeToday: 31,
    metrics: {
      avgEngagement: 77.2,
      engagementDelta: 4.8,
      atRiskCount: 6,
      atRiskDelta: -1,
      predictedClassScore: 81.6,
      targetScore: 84.0,
      avgAttendance: 89.2,
      attendanceDelta: 2.4,
      diagnosticMastery: 78.4
    },
    engagementBreakdown: {
      high: {
        percentage: 45,
        count: 17,
        description: 'Consistent lab attendance, prompt coding assignment submissions, top attention scores'
      },
      medium: {
        percentage: 45,
        count: 17,
        description: 'Regular lecture presence, steady quiz performance, passive in live poll participation'
      },
      low: {
        percentage: 10,
        count: 4,
        description: 'Missed recent lab sessions, severe dip in Quiz 5 (Recursion), negative exit feedback'
      }
    },
    weeklyTrends: [
      { week: 'W1', weekNumber: 1, topic: 'Arrays, Pointers & Memory Layout', avgEngagement: 88, avgAttendance: 97, avgQuizScore: 90, atRiskCount: 1, highlightNote: 'Strong baseline grasp of C++ pointer arithmetic' },
      { week: 'W2', weekNumber: 2, topic: 'Linked Lists & Dynamic Memory', avgEngagement: 84, avgAttendance: 94, avgQuizScore: 85, atRiskCount: 2, highlightNote: 'Minor debugging hurdles on double-pointer reversal' },
      { week: 'W3', weekNumber: 3, topic: 'Asymptotic Analysis & Big-O', avgEngagement: 81, avgAttendance: 92, avgQuizScore: 82, atRiskCount: 2, highlightNote: 'Master theorem formulas required extra tutorial drills' },
      { week: 'W4', weekNumber: 4, topic: 'Stacks, Queues & Hash Maps', avgEngagement: 79, avgAttendance: 90, avgQuizScore: 78, atRiskCount: 3, highlightNote: 'Open addressing collision resolution questions' },
      { week: 'W5', weekNumber: 5, topic: 'Recursion & Call Stack Frames', avgEngagement: 65, avgAttendance: 82, avgQuizScore: 57, atRiskCount: 6, highlightNote: 'Critical bottleneck detected; base case & unwinding gaps' },
      { week: 'W6', weekNumber: 6, topic: 'Binary Search Trees & Traversal', avgEngagement: 73, avgAttendance: 86, avgQuizScore: 73, atRiskCount: 5, highlightNote: 'Recovery observed following supplementary tutorial lab' },
      { week: 'W7', weekNumber: 7, topic: 'Graph Algorithms (BFS / DFS)', avgEngagement: 76, avgAttendance: 88, avgQuizScore: 77, atRiskCount: 4, highlightNote: 'Interactive pathfinding visualization was well received' },
      { week: 'W8', weekNumber: 8, topic: 'Dynamic Programming & Memoization', avgEngagement: 78, avgAttendance: 90, avgQuizScore: 79, atRiskCount: 4, highlightNote: 'Current module; state recurrence formulation practice underway' }
    ],
    topics: [
      {
        id: 'top-recursion',
        name: 'Recursion & Call Stack Activation Records',
        module: 'Module 3: Algorithmic Paradigms',
        difficultyScore: 86,
        studentsStruggling: 14,
        classAvgScore: 57.2,
        trend: 'increasing',
        exampleComments: [
          {
            studentName: 'Aarav Sharma',
            quote: 'I understand simple factorial examples, but tracing tree recursion activation records in memory makes my head spin.',
            sentimentScore: -0.84
          },
          {
            studentName: 'Ananya Iyer',
            quote: 'Got stuck in an infinite recursion loop during the N-Queens backtracking lab and could not isolate the base case.',
            sentimentScore: -0.72
          },
          {
            studentName: 'Rohan Verma',
            quote: 'Differentiating between returning an accumulated value versus modifying a reference parameter took too many tries.',
            sentimentScore: -0.64
          }
        ],
        recommendedActions: [
          {
            title: '25-Minute Live Visual Call Stack Trace Session',
            type: 'Revision Lecture',
            description: 'Step-by-step visual demonstration of stack frame push/pop mechanics with an interactive memory diagram.',
            estimatedLift: '+12% predicted quiz recovery'
          },
          {
            title: 'Scaffolded Backtracking Practice Problem Pack',
            type: 'Practice Worksheet',
            description: 'Four progressive coding exercises with automated test assertions isolating base condition boundary bugs.',
            estimatedLift: '+9% lab completion rate'
          }
        ]
      },
      {
        id: 'top-dp',
        name: 'Dynamic Programming (Memoization vs Tabulation)',
        module: 'Module 5: Optimal Substructure',
        difficultyScore: 79,
        studentsStruggling: 11,
        classAvgScore: 62.4,
        trend: 'stable',
        exampleComments: [
          {
            studentName: 'Priya Patel',
            quote: 'Formulating the recurrence relation from word problems is tricky without an explicit template.',
            sentimentScore: -0.68
          },
          {
            studentName: 'Siddharth Nair',
            quote: 'Bottom-up DP table space optimization has too many index boundary pitfalls.',
            sentimentScore: -0.56
          }
        ],
        recommendedActions: [
          {
            title: 'State Transition Decision Matrix Cheatsheet',
            type: 'Practice Worksheet',
            description: 'Annotated visual guide breaking down top-down recursion trees into 2D memoization grids.',
            estimatedLift: '+10% on Midterm Section B'
          },
          {
            title: 'Peer Problem-Solving Circles',
            type: 'Office Hours Focus',
            description: 'Pair students struggling with recurrence formulation with high-mastery peer tutors for 30 minutes.',
            estimatedLift: '+14% self-efficacy rating'
          }
        ]
      },
      {
        id: 'top-pointers',
        name: 'Pointer Arithmetic & Heap Deallocation',
        module: 'Module 1: C++ Memory Model',
        difficultyScore: 63,
        studentsStruggling: 7,
        classAvgScore: 71.0,
        trend: 'decreasing',
        exampleComments: [
          {
            studentName: 'Ananya Iyer',
            quote: 'Tracking valgrind memory leak outputs on custom destructor implementations took several hours.',
            sentimentScore: -0.52
          }
        ],
        recommendedActions: [
          {
            title: '5-Minute In-Class Memory Diagnostics Poll',
            type: 'Interactive Diagnostic',
            description: 'Quick concept check on shallow vs deep copy constructor pointers.',
            estimatedLift: '+6% retention rate'
          }
        ]
      },
      {
        id: 'top-trees',
        name: 'AVL Tree Self-Balancing Rotations',
        module: 'Module 4: Balanced Search Trees',
        difficultyScore: 55,
        studentsStruggling: 5,
        classAvgScore: 75.8,
        trend: 'decreasing',
        exampleComments: [
          {
            studentName: 'Tanvi Kulkarni',
            quote: 'Double rotations (LR and RL) were initially confusing until we drew the pivot node transformations.',
            sentimentScore: -0.22
          }
        ],
        recommendedActions: [
          {
            title: 'Interactive Rotation Step Visualizer Deck',
            type: 'Revision Lecture',
            description: 'Self-paced 3-minute visual walkthrough highlighting subtree re-attachments.',
            estimatedLift: '+5% exam alignment'
          }
        ]
      },
      {
        id: 'top-graphs',
        name: 'Graph Shortest Path & Dijkstra Non-Negative Invariants',
        module: 'Module 5: Graph Algorithms',
        difficultyScore: 78,
        studentsStruggling: 11,
        classAvgScore: 64.5,
        trend: 'increasing',
        exampleComments: [
          {
            studentName: 'Manish Tiwari',
            quote: 'Why Dijkstra fails with negative weights was hard to prove intuitively without stepping through the greedy relaxation counter-example.',
            sentimentScore: -0.68
          },
          {
            studentName: 'Pooja Nambiar',
            quote: 'Implementing the priority queue min-heap comparator for adjacency list nodes took a lot of debugging.',
            sentimentScore: -0.55
          }
        ],
        recommendedActions: [
          {
            title: 'Greedy Choice Relaxation Interactive Simulator',
            type: 'Revision Lecture',
            description: 'Live interactive path relaxation visualizer stepping through edge weight relaxations.',
            estimatedLift: '+11% algorithm recall'
          },
          {
            title: 'Bellman-Ford vs Dijkstra Comparison Worksheet',
            type: 'Practice Worksheet',
            description: 'Three targeted tracing problems demonstrating negative weight cycle detection.',
            estimatedLift: '+8% diagnostic quiz mastery'
          }
        ]
      },
      {
        id: 'top-btrees',
        name: 'B-Tree Disk Paging & Multiway Search Split Operations',
        module: 'Module 6: External Memory Data Structures',
        difficultyScore: 72,
        studentsStruggling: 9,
        classAvgScore: 68.2,
        trend: 'stable',
        exampleComments: [
          {
            studentName: 'Arjun Das',
            quote: 'Node splitting and median promotion to parent nodes during overflow was tricky to implement cleanly.',
            sentimentScore: -0.61
          }
        ],
        recommendedActions: [
          {
            title: 'Disk Block I/O Cost Analysis Deck',
            type: 'Revision Lecture',
            description: 'Visualizing disk sector seeks vs in-memory cache operations.',
            estimatedLift: '+7% homework completion'
          }
        ]
      },
      {
        id: 'top-hashing',
        name: 'Robin Hood Open Addressing & Dynamic Table Resizing',
        module: 'Module 7: Advanced Hash Tables',
        difficultyScore: 66,
        studentsStruggling: 7,
        classAvgScore: 72.4,
        trend: 'decreasing',
        exampleComments: [
          {
            studentName: 'Meera Sundaram',
            quote: 'Understanding variance reduction in probe sequence lengths really clicked after plotting the displacement distribution.',
            sentimentScore: 0.15
          }
        ],
        recommendedActions: [
          {
            title: 'Probe Sequence Variance Micro-Lab',
            type: 'Interactive Diagnostic',
            description: '10-minute coding check on probe length stealing logic.',
            estimatedLift: '+5% lab score'
          }
        ]
      },
      {
        id: 'top-tries',
        name: 'Compressed Trie & Radix Tree Prefix Traversal',
        module: 'Module 8: String Data Structures',
        difficultyScore: 59,
        studentsStruggling: 6,
        classAvgScore: 76.0,
        trend: 'decreasing',
        exampleComments: [
          {
            studentName: 'Harsh Vardhan',
            quote: 'Autocomplete word searches with wildcard characters required careful recursive branching.',
            sentimentScore: -0.35
          }
        ],
        recommendedActions: [
          {
            title: 'Prefix Matching Coding Kata',
            type: 'Practice Worksheet',
            description: 'Scaffolded exercise implementing spell-checker suggest logic.',
            estimatedLift: '+6% lab benchmark'
          }
        ]
      }
    ],
    recommendations: [
      {
        id: 'rec-1',
        priority: 'Critical',
        category: 'Class Intervention',
        title: 'Conduct targeted revision session on Recursion & Stack Frames',
        description: '14 students showed critical comprehension dips on Quiz 5 (class average 57.2%). A 25-minute visual tracing review before Friday will prevent grade decline on Midterm 1.',
        targetGroup: 'Entire Cohort · 14 Flagged Students',
        potentialImpact: '+5.6% predicted class exam average',
        suggestedActionLabel: 'Schedule Revision Session',
        actionType: 'schedule_session',
        status: 'Pending'
      },
      {
        id: 'rec-2',
        priority: 'Critical',
        category: 'At-Risk Outreach',
        title: 'Initiate 1:1 outreach to 4 students with Risk Score > 70%',
        description: 'Aarav Sharma (88%), Ananya Iyer (79%), Rohan Verma (74%), and Priya Patel (71%) have consecutive missed labs and low Quiz 5 scores.',
        targetGroup: '4 Priority Students',
        potentialImpact: 'Prevent 3 probable course dropouts',
        suggestedActionLabel: 'Draft Personalized Outreach',
        actionType: 'draft_outreach',
        status: 'Pending'
      },
      {
        id: 'rec-3',
        priority: 'High',
        category: 'Curriculum Adjustment',
        title: 'Deploy Dynamic Programming step-by-step practice pack',
        description: 'Exit-ticket analysis indicates students hesitate when setting up recursive subproblems. Providing scaffolded worksheets prevents assignment delays.',
        targetGroup: 'All Students · Modules 4 & 5',
        potentialImpact: '+8.5% on-time lab submission rate',
        suggestedActionLabel: 'Generate Practice Pack',
        actionType: 'generate_practice',
        status: 'In Progress'
      },
      {
        id: 'rec-4',
        priority: 'Medium',
        category: 'Positive Reinforcement',
        title: 'Commend top 17 consistent contributors in Section B',
        description: '17 students maintain >88% attention and high homework accuracy (Aditya Singhania, Tanvi Kulkarni, Ishaan Joshi, etc.). Positive reinforcement sustains peer mentorship.',
        targetGroup: '17 High-Engagement Students',
        potentialImpact: 'Maintains 94% retention in honors track',
        suggestedActionLabel: 'Send Commendation Note',
        actionType: 'draft_outreach',
        status: 'Pending'
      }
    ],
    students: [
      {
        id: 'std-1',
        name: 'Aarav Sharma',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        email: 'aravsharma89@gmail.com',
        riskScore: 88,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 59.0,
        avgQuizScore: 45.0,
        predictedExamScore: 55.0,
        attentionIndex: 44,
        keyReasons: [
          'Attendance dropped below 60% in past 3 weeks',
          'Quiz 5 score: 38% (Recursion & Call Stacks)',
          'Negative exit ticket sentiment: -0.84',
          '0 questions submitted in past 4 lecture sessions'
        ],
        studentFeedback: 'Feeling overwhelmed by recursive helper functions and stack frames. Falling behind on weekly lab submissions.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 78, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 66, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 60, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 48, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 38, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: '1:1 TA mentoring session with Carlos Mendoza scheduled',
        lastActive: '3 days ago'
      },
      {
        id: 'std-2',
        name: 'Ananya Iyer',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        email: 'ananyaiyer92@gmail.com',
        riskScore: 79,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 65.0,
        avgQuizScore: 53.0,
        predictedExamScore: 62.0,
        attentionIndex: 52,
        keyReasons: [
          'Missed 2 consecutive tutorial recitations',
          'Quiz 5 score: 46% (Recursion)',
          'Late submission on Assignment 3',
          'Declining in-class response frequency'
        ],
        studentFeedback: 'Debugging segmentation faults in recursive backtracking takes hours, causing me to miss the morning review lectures.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 74, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 70, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 62, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 56, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 46, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: 'Send GDB stack debugging cheatsheet + invite to office hours',
        lastActive: 'Yesterday'
      },
      {
        id: 'std-3',
        name: 'Rohan Verma',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        email: 'rohanverma77@gmail.com',
        riskScore: 74,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 72.0,
        avgQuizScore: 57.0,
        predictedExamScore: 65.0,
        attentionIndex: 55,
        keyReasons: [
          'Attention score dropped from 84% to 48%',
          'Quiz 4: 54%, Quiz 5: 48%',
          'Exit ticket notes difficulty with tree recursion returns'
        ],
        studentFeedback: 'The theory in lecture seems straightforward, but when writing the recursive helper in VS Code, my base case conditions fail.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 82, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 75, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 68, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 54, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 48, date: 'Week 5' }
        ],
        interventionStatus: 'Scheduled',
        assignedIntervention: 'Peer study circle assigned for Thursday 4:00 PM',
        lastActive: 'Today at 9:15 AM'
      },
      {
        id: 'std-4',
        name: 'Priya Patel',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        email: 'priyapatel84@gmail.com',
        riskScore: 71,
        riskCategory: 'High',
        engagementCategory: 'Medium',
        attendanceRate: 76.0,
        avgQuizScore: 59.0,
        predictedExamScore: 67.0,
        attentionIndex: 59,
        keyReasons: [
          'Struggling with Dynamic Programming subproblem transitions',
          'Missed Week 5 diagnostic quiz deadline',
          'Homework 3 submitted 24 hours late'
        ],
        studentFeedback: 'Juggling semester projects and lab hours; finding it tough to attend afternoon office hours.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 80, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 76, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 65, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 62, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 52, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Asynchronous recorded video review link sent',
        lastActive: '4 hours ago'
      },
      {
        id: 'std-5',
        name: 'Siddharth Nair',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        email: 'siddharthnair76@gmail.com',
        riskScore: 56,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 85.0,
        avgQuizScore: 69.0,
        predictedExamScore: 74.0,
        attentionIndex: 70,
        keyReasons: [
          'Quiz scores fluctuating between 62% and 82%',
          'Moderate hesitation with recursive tree traversals'
        ],
        studentFeedback: 'Graphs were intuitive, dynamic programming tabulation indexing is taking more practice.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 85, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 82, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 74, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 70, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 64, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: 'Today at 10:02 AM'
      },
      {
        id: 'std-6',
        name: 'Tanvi Kulkarni',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        email: 'tanvikulkarni88@gmail.com',
        riskScore: 20,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 98.0,
        avgQuizScore: 92.0,
        predictedExamScore: 94.0,
        attentionIndex: 94,
        keyReasons: ['Top 5% quiz performer', 'Active contributor during live polls and recitations'],
        studentFeedback: 'Loving the visual recursion diagrams and weekly lab problem sets!',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 96, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 94, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 90, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 92, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 88, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '15 minutes ago'
      },
      {
        id: 'std-7',
        name: 'Aditya Singhania',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        email: 'adityasinghania95@gmail.com',
        riskScore: 16,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 99.0,
        avgQuizScore: 94.0,
        predictedExamScore: 96.0,
        attentionIndex: 96,
        keyReasons: ['Outstanding problem-solving pace', 'Serves as peer mentor in Section B'],
        studentFeedback: 'The course materials and automated testing harnesses are exceptionally organized.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 98, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 96, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 94, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 92, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 90, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '5 minutes ago'
      },
      {
        id: 'std-8',
        name: 'Ishaan Joshi',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
        email: 'ishaanjoshi91@gmail.com',
        riskScore: 24,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 96.0,
        avgQuizScore: 89.0,
        predictedExamScore: 91.0,
        attentionIndex: 92,
        keyReasons: ['Consistently scores A on all coding checkpoints', 'Regular attendance'],
        studentFeedback: 'AVL tree rotations clicked after reviewing the step-by-step animated diagrams.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 92, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 90, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 88, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 86, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 84, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '1 hour ago'
      },
      {
        id: 'std-9',
        name: 'Kavya Rao',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        email: 'kavyarao93@gmail.com',
        riskScore: 32,
        riskCategory: 'Moderate',
        engagementCategory: 'High',
        attendanceRate: 93.0,
        avgQuizScore: 83.0,
        predictedExamScore: 86.0,
        attentionIndex: 87,
        keyReasons: ['Reliable attendance', 'Occasionally requests guidance on graph traversal state matrices'],
        studentFeedback: 'The algorithm trace visualizers really help the abstract concepts stick.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 88, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 85, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 82, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 80, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 78, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: 'Today at 8:30 AM'
      },
      {
        id: 'std-10',
        name: 'Devansh Mehta',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
        email: 'devanshmehta85@gmail.com',
        riskScore: 46,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 87.0,
        avgQuizScore: 73.0,
        predictedExamScore: 77.0,
        attentionIndex: 74,
        keyReasons: ['Good attendance', 'Dropped 14% on Quiz 5 (Recursion)'],
        studentFeedback: 'Need additional practice tracing nested recursive branching without IDE debugger.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 86, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 81, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 79, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 75, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 62, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Assigned recursion visualizer tool practice',
        lastActive: '2 hours ago'
      },
      {
        id: 'std-11',
        name: 'Manish Tiwari',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        email: 'manishtiwari90@gmail.com',
        riskScore: 77,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 64.0,
        avgQuizScore: 51.0,
        predictedExamScore: 61.0,
        attentionIndex: 50,
        keyReasons: ['Missed last 2 lab sessions', 'Quiz 5 score: 42% (Recursion)', 'Declining live poll answers'],
        studentFeedback: 'Dijkstra priority queue updates and pointer dereferencing in C++ are creating runtime crashes.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 70, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 62, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 58, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 50, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 42, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: '1:1 TA debugging session scheduled with Rohan Singhal',
        lastActive: 'Yesterday'
      },
      {
        id: 'std-12',
        name: 'Meera Sundaram',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        email: 'meerasundaram93@gmail.com',
        riskScore: 22,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 97.0,
        avgQuizScore: 91.0,
        predictedExamScore: 93.0,
        attentionIndex: 93,
        keyReasons: ['Consistently high quiz accuracy', 'Active participation in recitation questions'],
        studentFeedback: 'The visual algorithm trace decks are wonderful for exam prep.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 94, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 92, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 90, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 88, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 92, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '30 minutes ago'
      },
      {
        id: 'std-13',
        name: 'Rahul Mukherjee',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        email: 'rahulmukherjee88@gmail.com',
        riskScore: 54,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 83.0,
        avgQuizScore: 71.0,
        predictedExamScore: 75.0,
        attentionIndex: 72,
        keyReasons: ['Fluctuating quiz scores between 60% and 82%', 'Occasionally late homework submissions'],
        studentFeedback: 'Graph representations took some time to understand, but BFS/DFS implementations are working now.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 82, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 78, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 72, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 68, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 64, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Peer study circle participant',
        lastActive: 'Today at 10:45 AM'
      },
      {
        id: 'std-14',
        name: 'Diya Sengupta',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        email: 'diyasengupta94@gmail.com',
        riskScore: 18,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 98.0,
        avgQuizScore: 93.0,
        predictedExamScore: 95.0,
        attentionIndex: 95,
        keyReasons: ['Top honors tier', 'Helps peers during lab debugging hours'],
        studentFeedback: 'Loved the dynamic programming memoization exercises.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 96, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 94, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 92, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 90, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 93, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '10 minutes ago'
      },
      {
        id: 'std-15',
        name: 'Harsh Vardhan',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        email: 'harshvardhan82@gmail.com',
        riskScore: 73,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 66.0,
        avgQuizScore: 54.0,
        predictedExamScore: 63.0,
        attentionIndex: 53,
        keyReasons: ['Struggling with recursive backtracking and base conditions', 'Missed diagnostic quiz re-attempt'],
        studentFeedback: 'Need structured step-by-step walkthroughs to understand how call frames return values.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 72, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 68, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 60, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 52, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 44, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: 'Send scaffolded practice pack + invitation to office hours',
        lastActive: '2 days ago'
      },
      {
        id: 'std-16',
        name: 'Pooja Nambiar',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        email: 'poojanambiar91@gmail.com',
        riskScore: 41,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 89.0,
        avgQuizScore: 78.0,
        predictedExamScore: 81.0,
        attentionIndex: 79,
        keyReasons: ['Consistent attendance', 'Minor hesitation on balanced AVL tree rotations'],
        studentFeedback: 'The rotation diagrams helped clear up double rotations.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 85, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 82, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 80, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 76, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 74, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: 'Today at 9:00 AM'
      },
      {
        id: 'std-17',
        name: 'Arjun Das',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        email: 'arjundas87@gmail.com',
        riskScore: 68,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 74.0,
        avgQuizScore: 63.0,
        predictedExamScore: 69.0,
        attentionIndex: 65,
        keyReasons: ['Quiz scores dropping on tree structures', 'Missed 1 lecture recitation'],
        studentFeedback: 'Working through practice sets to get comfortable with recursion depth.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 78, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 74, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 68, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 62, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 55, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Asynchronous review video sent',
        lastActive: '5 hours ago'
      },
      {
        id: 'std-18',
        name: 'Sneha Reddy',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        email: 'snehareddy89@gmail.com',
        riskScore: 15,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 99.0,
        avgQuizScore: 95.0,
        predictedExamScore: 97.0,
        attentionIndex: 97,
        keyReasons: ['Flawless homework submissions', 'Assists peers during lab recitations'],
        studentFeedback: 'Really appreciating the clear explanations of big-O analysis.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 98, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 96, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 95, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 94, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 92, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '8 minutes ago'
      },
      {
        id: 'std-19',
        name: 'Naveen Choudhary',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
        email: 'naveenchoudhary86@gmail.com',
        riskScore: 81,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 58.0,
        avgQuizScore: 47.0,
        predictedExamScore: 57.0,
        attentionIndex: 46,
        keyReasons: ['Attendance dropped below 60%', 'Quiz 5 score: 36%', 'Multiple missed lab sessions'],
        studentFeedback: 'Falling behind on lab problem sets and struggling to catch up on recursive data structures.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 68, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 60, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 54, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 46, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 36, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: 'Priority 1:1 outreach initiated by Prof. Rajesh Kothari',
        lastActive: '3 days ago'
      },
      {
        id: 'std-20',
        name: 'Shruti Deshmukh',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        email: 'shrutideshmukh95@gmail.com',
        riskScore: 29,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 94.0,
        avgQuizScore: 86.0,
        predictedExamScore: 89.0,
        attentionIndex: 88,
        keyReasons: ['Reliable attendance', 'Strong grasp of core data structures'],
        studentFeedback: 'The live polls make lectures very engaging and fun.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 90, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 88, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 86, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 84, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 82, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '1 hour ago'
      },
      {
        id: 'std-21',
        name: 'Vikram Malhotra',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        email: 'vikram.malhotra21@gmail.com',
        riskScore: 35,
        riskCategory: 'Moderate',
        engagementCategory: 'High',
        attendanceRate: 91.0,
        avgQuizScore: 82.0,
        predictedExamScore: 84.0,
        attentionIndex: 85,
        keyReasons: ['Consistent attendance', 'Strong grasp of binary heaps and pointer arithmetic'],
        studentFeedback: 'Appreciate the visual explanation of Dijkstra relaxation invariants.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 88, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 84, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 82, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 80, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 76, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '30 minutes ago'
      },
      {
        id: 'std-22',
        name: 'Ritu Bansal',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        email: 'ritu.bansal22@gmail.com',
        riskScore: 23,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 97.0,
        avgQuizScore: 89.0,
        predictedExamScore: 92.0,
        attentionIndex: 91,
        keyReasons: ['High homework submission quality', 'Frequent in-class question contributions'],
        studentFeedback: 'The dynamic programming coin change visualization was super intuitive.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 92, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 90, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 88, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 86, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 90, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '12 minutes ago'
      },
      {
        id: 'std-23',
        name: 'Kunal Rawat',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        email: 'kunal.rawat23@gmail.com',
        riskScore: 69,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 75.0,
        avgQuizScore: 61.0,
        predictedExamScore: 68.0,
        attentionIndex: 64,
        keyReasons: ['Fluctuating quiz performance', 'Struggles with recursion call stack unwinding'],
        studentFeedback: 'I get stuck tracing return parameters in multiple recursive branches.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 76, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 70, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 62, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 56, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 50, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Peer tutor assigned: Tanvi Kulkarni',
        lastActive: '2 hours ago'
      },
      {
        id: 'std-24',
        name: 'Sanjana Hegde',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        email: 'sanjana.hegde24@gmail.com',
        riskScore: 14,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 99.0,
        avgQuizScore: 96.0,
        predictedExamScore: 98.0,
        attentionIndex: 98,
        keyReasons: ['Top academic rank in Section B', 'Serves as student mentor for lab sessions'],
        studentFeedback: 'Loving the algorithm time complexity proofs and call stack visualizations.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 98, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 97, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 96, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 95, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 94, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: 'Just now'
      },
      {
        id: 'std-25',
        name: 'Abhishek Pandey',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        email: 'abhishek.pandey25@gmail.com',
        riskScore: 62,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 78.0,
        avgQuizScore: 66.0,
        predictedExamScore: 72.0,
        attentionIndex: 69,
        keyReasons: ['Recovering after missing week 4 lab', 'Shows improving quiz trend on trees'],
        studentFeedback: 'Watching the lecture recordings helped bridge the concepts from Week 4.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 75, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 72, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 64, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 58, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 65, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Makeup lab checkpoint submitted',
        lastActive: 'Today at 11:10 AM'
      },
      {
        id: 'std-26',
        name: 'Simran Kaur',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        email: 'simran.kaur26@gmail.com',
        riskScore: 28,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 94.0,
        avgQuizScore: 85.0,
        predictedExamScore: 88.0,
        attentionIndex: 89,
        keyReasons: ['Solid active participation', 'Consistent scores across all problem sets'],
        studentFeedback: 'The in-class pulse polls keep everyone alert and thinking during lectures.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 88, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 86, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 84, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 82, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 85, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '45 minutes ago'
      },
      {
        id: 'std-27',
        name: 'Yashvardhan Jain',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
        email: 'yashvardhan.jain27@gmail.com',
        riskScore: 19,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 96.0,
        avgQuizScore: 92.0,
        predictedExamScore: 95.0,
        attentionIndex: 93,
        keyReasons: ['Competitive programmer', 'Fastest problem completion in Friday lab'],
        studentFeedback: 'Excited for the upcoming Graph Shortest Path and Bellman-Ford module!',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 96, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 94, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 92, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 90, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 92, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '18 minutes ago'
      },
      {
        id: 'std-28',
        name: 'Ankit Chakraborty',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        email: 'ankit.c28@gmail.com',
        riskScore: 75,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 63.0,
        avgQuizScore: 52.0,
        predictedExamScore: 61.0,
        attentionIndex: 49,
        keyReasons: ['Attendance dropped below 65%', 'Medical absence during Week 3 & 4', 'Low quiz 5 score: 40%'],
        studentFeedback: 'Submitted medical certificate for viral fever; working to catch up on stack frame memory models.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 72, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 65, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 50, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 48, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 40, date: 'Week 5' }
        ],
        interventionStatus: 'Action Required',
        assignedIntervention: 'Attendance recovery study plan + TA mentor assigned',
        lastActive: 'Yesterday'
      },
      {
        id: 'std-29',
        name: 'Shreya Bhattacharya',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        email: 'shreya.b29@gmail.com',
        riskScore: 21,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 98.0,
        avgQuizScore: 91.0,
        predictedExamScore: 93.0,
        attentionIndex: 94,
        keyReasons: ['High engagement', 'Accurate implementation of binary search trees'],
        studentFeedback: 'The practice question bank with previous year questions is immensely helpful.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 94, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 92, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 90, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 88, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 91, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '22 minutes ago'
      },
      {
        id: 'std-30',
        name: 'Pranav Somani',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        email: 'pranav.somani30@gmail.com',
        riskScore: 48,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 86.0,
        avgQuizScore: 72.0,
        predictedExamScore: 76.0,
        attentionIndex: 73,
        keyReasons: ['Steady attendance', 'Takes extra time to trace recursive tree heights'],
        studentFeedback: 'The Call Stack Visualizer helped me see how return values propagate back to caller frames.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 84, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 79, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 75, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 70, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 64, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Recommended 3 extra practice problems on recursive tree heights',
        lastActive: 'Today at 9:40 AM'
      },
      {
        id: 'std-31',
        name: 'Isha Ghoshal',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        email: 'isha.ghoshal31@gmail.com',
        riskScore: 17,
        riskCategory: 'Low',
        engagementCategory: 'High',
        attendanceRate: 98.0,
        avgQuizScore: 93.0,
        predictedExamScore: 96.0,
        attentionIndex: 96,
        keyReasons: ['Exemplary coursework', 'Provides thoughtful feedback on lecture exit tickets'],
        studentFeedback: 'The blend of theoretical rigor and hands-on coding makes this course a highlight.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 96, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 94, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 92, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 91, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 93, date: 'Week 5' }
        ],
        interventionStatus: 'Resolved',
        lastActive: '14 minutes ago'
      },
      {
        id: 'std-32',
        name: 'Varun Kashyap',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        email: 'varun.kashyap32@gmail.com',
        riskScore: 59,
        riskCategory: 'Moderate',
        engagementCategory: 'Medium',
        attendanceRate: 80.0,
        avgQuizScore: 68.0,
        predictedExamScore: 73.0,
        attentionIndex: 71,
        keyReasons: ['Occasional late assignment submission', 'Slight dip in asymptotic analysis quiz'],
        studentFeedback: 'Working hard to master space complexity vs time complexity trade-offs.',
        recentQuizzes: [
          { quiz: 'Q1: Arrays/Pointers', score: 80, date: 'Week 1' },
          { quiz: 'Q2: Linked Lists', score: 75, date: 'Week 2' },
          { quiz: 'Q3: Big-O Asymptotics', score: 66, date: 'Week 3' },
          { quiz: 'Q4: Stacks & Queues', score: 64, date: 'Week 4' },
          { quiz: 'Q5: Recursion & Trees', score: 65, date: 'Week 5' }
        ],
        interventionStatus: 'In Progress',
        assignedIntervention: 'Assigned practice pack on Big-O space trade-offs',
        lastActive: 'Today at 10:15 AM'
      }
    ]
  },
  {
    id: 'cs-204-sec-a',
    code: 'CS 204',
    title: 'Computer Systems Organization',
    term: 'Semester 1 · Section A',
    institution: 'Department of Computer Science & Engineering',
    enrolledCount: 42,
    activeToday: 40,
    metrics: {
      avgEngagement: 73.2,
      engagementDelta: -0.8,
      atRiskCount: 5,
      atRiskDelta: 1,
      predictedClassScore: 77.8,
      targetScore: 82.0,
      avgAttendance: 86.4,
      attendanceDelta: -0.5,
      diagnosticMastery: 74.0
    },
    engagementBreakdown: {
      high: { percentage: 40, count: 17, description: 'Proficient in C memory models and assembly disassembly' },
      medium: { percentage: 48, count: 20, description: 'Managing lab assignments with occasional compiler errors' },
      low: { percentage: 12, count: 5, description: 'Struggling with bitwise operations & x86-64 stack alignment' }
    },
    weeklyTrends: [
      { week: 'W1', weekNumber: 1, topic: 'Bits, Bytes & Two’s Complement', avgEngagement: 86, avgAttendance: 96, avgQuizScore: 88, atRiskCount: 2, highlightNote: 'Two’s complement arithmetic well received' },
      { week: 'W2', weekNumber: 2, topic: 'Floating Point IEEE-754 Standards', avgEngagement: 78, avgAttendance: 92, avgQuizScore: 76, atRiskCount: 3, highlightNote: 'Rounding precision questions in recitation' },
      { week: 'W3', weekNumber: 3, topic: 'x86-64 Machine Code & Registers', avgEngagement: 74, avgAttendance: 89, avgQuizScore: 74, atRiskCount: 4, highlightNote: 'Register calling conventions required extra review' },
      { week: 'W4', weekNumber: 4, topic: 'Stack Frames & Buffer Safety', avgEngagement: 70, avgAttendance: 85, avgQuizScore: 70, atRiskCount: 5, highlightNote: 'Bomb lab checkpoint flagged 5 struggling students' }
    ],
    topics: [
      {
        id: 'top-x86',
        name: 'x86-64 Stack Frame Alignment & RSP/RBP',
        module: 'Module 2: Machine Architecture',
        difficultyScore: 87,
        studentsStruggling: 15,
        classAvgScore: 55.4,
        trend: 'increasing',
        exampleComments: [
          { studentName: 'Vikram Malhotra', quote: 'Keeping track of caller-saved vs callee-saved registers during function calls is tricky.', sentimentScore: -0.78 }
        ],
        recommendedActions: [
          {
            title: 'Live GDB Register Inspection Session',
            type: 'Revision Lecture',
            description: 'Run interactive GDB session showing assembly step-by-step frame teardown.',
            estimatedLift: '+12% on Bomb Lab phase 4'
          }
        ]
      }
    ],
    recommendations: [
      {
        id: 'rec-c204-1',
        priority: 'Critical',
        category: 'Class Intervention',
        title: 'Run GDB Debugging Workshop prior to Assignment 3',
        description: 'Over 40% of tutorial doubts cite confusion with assembly stepping and register inspection.',
        targetGroup: 'Entire Cohort',
        potentialImpact: '+7.4% reduction in lab submission delays',
        suggestedActionLabel: 'Schedule GDB Workshop',
        actionType: 'schedule_session',
        status: 'Pending'
      }
    ],
    students: [
      {
        id: 'std-204-1',
        name: 'Vikram Malhotra',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        email: 'vikrammalhotra79@gmail.com',
        riskScore: 83,
        riskCategory: 'High',
        engagementCategory: 'Low',
        attendanceRate: 63.0,
        avgQuizScore: 49.0,
        predictedExamScore: 59.0,
        attentionIndex: 47,
        keyReasons: ['Missed Lab 2 & 3', 'Quiz 3 score: 44% (x86 registers)'],
        studentFeedback: 'Assembly language instructions feel disconnected from high-level algorithms.',
        recentQuizzes: [
          { quiz: 'Q1: Bits', score: 76, date: 'Week 1' },
          { quiz: 'Q2: Floats', score: 64, date: 'Week 2' },
          { quiz: 'Q3: x86 Assembly', score: 44, date: 'Week 3' }
        ],
        interventionStatus: 'Action Required',
        lastActive: '2 days ago'
      }
    ]
  }
];

export const PREDICTION_CORRELATION_WEIGHTS = [
  { factor: 'Diagnostic Quiz Mastery', weight: 0.36, correlation: '+0.78', icon: 'FileCheck2', description: 'Weekly concept check scores strongly predict summative exam recall' },
  { factor: 'Lecture & Lab Attendance', weight: 0.28, correlation: '+0.71', icon: 'UserCheck', description: 'Students attending ≥90% of sessions perform 14% higher on exams' },
  { factor: 'Realtime Attention & Poll Index', weight: 0.22, correlation: '+0.58', icon: 'Brain', description: 'Active in-class poll responses correlate with deep problem-solving skills' },
  { factor: 'Timely Lab Submissions', weight: 0.14, correlation: '+0.45', icon: 'Clock', description: 'Completing assignments on time prevents cascading panic before exams' }
];

export const SCORE_DISTRIBUTION_BUCKETS = [
  { range: '90 - 100% (A)', count: 7, percentage: 18.4, color: '#10B981', label: 'Advanced Mastery' },
  { range: '80 - 89% (B)', count: 14, percentage: 36.8, color: '#6366F1', label: 'Proficient' },
  { range: '70 - 79% (C)', count: 11, percentage: 28.9, color: '#F59E0B', label: 'Approaching Standard' },
  { range: '60 - 69% (D)', count: 4, percentage: 10.5, color: '#F97316', label: 'Marginal Risk' },
  { range: '< 60% (F)', count: 2, percentage: 5.4, color: '#EF4444', label: 'High Intervention Needed' }
];
