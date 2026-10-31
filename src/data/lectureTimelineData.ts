export interface StudentDoubtItem {
  studentName: string;
  avatar: string;
  email: string;
  comment: string;
  timeOffset: string;
}

export interface LectureSpike {
  id: string;
  minute: number; // e.g. 18.75 for 18:45
  timestamp: string; // "18:45"
  type: 'confusion_spike' | 'engagement_dip' | 'doubt_cluster' | 'poll_failure' | 'recovery_boost';
  severity: 'critical' | 'warning' | 'info' | 'positive';
  title: string;
  summary: string;
  engagementAtTime: number; // %
  confusionAtTime: number; // %
  doubtVolume: number;
  slideRef: string;
  slideTitle: string;
  teacherTranscript: string;
  studentConfusionDoubts: StudentDoubtItem[];
  aiRootCause: string;
  recommendedAction: {
    label: string;
    actionType: 'schedule_revision' | 'deploy_practice' | 'send_clarification';
    topic: string;
  };
}

export interface LectureTimelinePoint {
  minute: number;
  timestamp: string;
  engagement: number; // 0-100%
  confusion: number; // 0-100%
  doubtCount: number;
  topicSegment: string;
  slideNumber: number;
  hasPoll?: boolean;
  pollAccuracy?: number;
}

export interface LectureSession {
  id: string;
  number: number;
  title: string;
  module: string;
  date: string;
  durationMinutes: number;
  attendanceRate: number;
  avgEngagement: number;
  avgConfusion: number;
  peakConfusionTimestamp: string;
  peakConfusionTopic: string;
  totalDoubtsLogged: number;
  summary: string;
  timelinePoints: LectureTimelinePoint[];
  spikes: LectureSpike[];
}

export const LECTURE_SESSIONS: LectureSession[] = [
  {
    id: 'lec-14',
    number: 14,
    title: 'Recursion, Call Stack Activation Records & Frame Deallocation',
    module: 'Module 3: Non-Linear Recursion',
    date: 'Oct 2, 2026',
    durationMinutes: 50,
    attendanceRate: 91,
    avgEngagement: 72,
    avgConfusion: 48,
    peakConfusionTimestamp: '18:45',
    peakConfusionTopic: 'Stack Frame Retention & Register Return in Dual Recursion',
    totalDoubtsLogged: 26,
    summary: 'Strong initial attention during base case review gave way to steep cognitive strain at 18:45 when transitioning from linear recursion to binary recursive call stack unwinding.',
    spikes: [
      {
        id: 'spk-14-1',
        minute: 18.75,
        timestamp: '18:45',
        type: 'confusion_spike',
        severity: 'critical',
        title: 'Severe Stack Frame Retention Confusion',
        summary: 'Confusion surged to 89% while engagement plummeted to 42%. 9 concurrent student doubt queries flooded the chat.',
        engagementAtTime: 42,
        confusionAtTime: 89,
        doubtVolume: 9,
        slideRef: 'Slide 16',
        slideTitle: 'Stack Memory Dynamics: fib(n-1) vs fib(n-2) Allocation Lifetimes',
        teacherTranscript:
          '"...observe here that when fib(n-1) returns its integer value, the OS frame isn\'t vaporized without saving the accumulator in register EAX before jumping to fib(n-2). The return address must stay preserved in memory..."',
        studentConfusionDoubts: [
          {
            studentName: 'Aarav Sharma',
            avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
            email: 'aravsharma89@gmail.com',
            comment: 'Why does the left frame stay in RAM if the return statement already computed the base branch?',
            timeOffset: '18:50',
          },
          {
            studentName: 'Priya Patel',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            email: 'priyapatel84@gmail.com',
            comment: 'Is the return address pushed onto the same stack as the parameters or in hardware registers?',
            timeOffset: '19:02',
          },
          {
            studentName: 'Manish Tiwari',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            email: 'manishtiwari91@gmail.com',
            comment: 'Is this exact memory behavior what causes stack overflow errors in our recursive Fibonacci lab?',
            timeOffset: '19:15',
          },
        ],
        aiRootCause:
          'Cognitive overload: Explanation skipped an explicit call-tree diagram step between linear factorial recursion and binary recursion. Students conflated scope destruction in high-level C++ with hardware activation record retraction.',
        recommendedAction: {
          label: 'Schedule 15-Min Visual Stack Frame Walkthrough',
          actionType: 'schedule_revision',
          topic: 'Recursion & Call Stack Activation Records',
        },
      },
      {
        id: 'spk-14-2',
        minute: 27.5,
        timestamp: '27:30',
        type: 'poll_failure',
        severity: 'warning',
        title: 'Pulse Poll Drop: Print Order in Recursive Unwinding',
        summary: 'In-class 60-second diagnostic poll registered only 41% accuracy. 23 students predicted pre-order output for post-order code.',
        engagementAtTime: 58,
        confusionAtTime: 76,
        doubtVolume: 7,
        slideRef: 'Slide 22',
        slideTitle: 'Live Check #2: Post-Recursion Console Side Effects',
        teacherTranscript:
          '"...let\'s take 60 seconds on your devices. What will this function print for printDownAndUp(3)? Look carefully at where the second cout statement is situated relative to the recursive invocation..."',
        studentConfusionDoubts: [
          {
            studentName: 'Rohan Verma',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
            email: 'rohanverma77@gmail.com',
            comment: 'I thought the loop terminated before the second print could execute when n hits 0.',
            timeOffset: '28:10',
          },
          {
            studentName: 'Diya Sengupta',
            avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
            email: 'diyasengupta83@gmail.com',
            comment: 'Do lines after the recursive call execute in reverse order as the stack collapses?',
            timeOffset: '28:40',
          },
        ],
        aiRootCause:
          'Mental model misconception: Over 50% of the class instinctively thinks of recursion as a loop restart rather than a push-and-pop stack mechanism where deferred lines execute on the return path.',
        recommendedAction: {
          label: 'Deploy Practice Pack: Recursive Unwinding Execution Traces',
          actionType: 'deploy_practice',
          topic: 'Recursion & Call Stack Activation Records',
        },
      },
      {
        id: 'spk-14-3',
        minute: 38.25,
        timestamp: '38:15',
        type: 'recovery_boost',
        severity: 'positive',
        title: 'Breakthrough: Interactive Stack Trace Animation Demo',
        summary: 'Teacher switched to step-by-step visual debugger; engagement rebounded from 52% to 88% while confusion dropped 54 points.',
        engagementAtTime: 88,
        confusionAtTime: 24,
        doubtVolume: 2,
        slideRef: 'Slide 31',
        slideTitle: 'Visual Call-Tree Debugger & Memory Stack Inspector',
        teacherTranscript:
          '"...now watch this graphical simulator. Each box is one activation record. Notice how the return value 1 bubbles back up to frame 2, then frame 3, and only then is the memory reclaimed..."',
        studentConfusionDoubts: [
          {
            studentName: 'Ananya Iyer',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            email: 'ananyaiyer92@gmail.com',
            comment: 'The visualizer made it completely clear! The deferred lines only run after the base case hits.',
            timeOffset: '39:05',
          },
        ],
        aiRootCause:
          'High visual learning affinity: Cohort retention multiplied 3.2x when abstract pointer addresses were replaced by synchronous color-coded memory blocks.',
        recommendedAction: {
          label: 'Pin Visual Simulator Link to Student Portal Dashboard',
          actionType: 'send_clarification',
          topic: 'Recursion & Call Stack Activation Records',
        },
      },
    ],
    timelinePoints: [
      { minute: 0, timestamp: '00:00', engagement: 88, confusion: 12, doubtCount: 0, topicSegment: 'Welcome & Agenda Overview', slideNumber: 1 },
      { minute: 2, timestamp: '02:00', engagement: 89, confusion: 14, doubtCount: 0, topicSegment: 'Review of Linear Induction', slideNumber: 2 },
      { minute: 4, timestamp: '04:00', engagement: 87, confusion: 15, doubtCount: 1, topicSegment: 'Factorial Mathematical Definition', slideNumber: 3 },
      { minute: 6, timestamp: '06:00', engagement: 86, confusion: 18, doubtCount: 0, topicSegment: 'Base Cases: The Guard Condition', slideNumber: 5 },
      { minute: 8, timestamp: '08:00', engagement: 84, confusion: 20, doubtCount: 1, topicSegment: 'Simple Single-Branch Call Trace', slideNumber: 7 },
      { minute: 10, timestamp: '10:00', engagement: 82, confusion: 24, doubtCount: 1, topicSegment: 'RAM Architecture: Heap vs Stack', slideNumber: 9 },
      { minute: 12, timestamp: '12:00', engagement: 79, confusion: 29, doubtCount: 2, topicSegment: 'Introduction to Activation Records', slideNumber: 11 },
      { minute: 14, timestamp: '14:00', engagement: 74, confusion: 38, doubtCount: 3, topicSegment: 'Local Scope, Parameters & Frame Pointers', slideNumber: 13 },
      { minute: 16, timestamp: '16:00', engagement: 62, confusion: 56, doubtCount: 4, topicSegment: 'Transition to Dual/Binary Recursion', slideNumber: 15 },
      { minute: 18, timestamp: '18:00', engagement: 48, confusion: 78, doubtCount: 7, topicSegment: 'fib(n-1) and fib(n-2) Dual Branches', slideNumber: 16 },
      { minute: 19, timestamp: '18:45', engagement: 42, confusion: 89, doubtCount: 9, topicSegment: 'CRITICAL: Stack Allocation Dynamics', slideNumber: 16, hasPoll: false },
      { minute: 20, timestamp: '20:00', engagement: 46, confusion: 84, doubtCount: 6, topicSegment: 'Answering Live Doubts on Stack Growth', slideNumber: 17 },
      { minute: 22, timestamp: '22:00', engagement: 54, confusion: 76, doubtCount: 4, topicSegment: 'Return Address Storage in Hardware', slideNumber: 19 },
      { minute: 24, timestamp: '24:00', engagement: 61, confusion: 68, doubtCount: 2, topicSegment: 'Code Walkthrough: printDownAndUp', slideNumber: 21 },
      { minute: 26, timestamp: '26:00', engagement: 60, confusion: 71, doubtCount: 3, topicSegment: 'In-Class Pulse Poll Launch', slideNumber: 22 },
      { minute: 27.5, timestamp: '27:30', engagement: 58, confusion: 76, doubtCount: 7, topicSegment: 'POLL DROP: 41% Accuracy Recorded', slideNumber: 22, hasPoll: true, pollAccuracy: 41 },
      { minute: 29, timestamp: '29:00', engagement: 63, confusion: 72, doubtCount: 4, topicSegment: 'Explaining Poll Results & Mistakes', slideNumber: 23 },
      { minute: 31, timestamp: '31:00', engagement: 66, confusion: 65, doubtCount: 3, topicSegment: 'Why Deferred Lines Execute in Reverse', slideNumber: 25 },
      { minute: 33, timestamp: '33:00', engagement: 68, confusion: 58, doubtCount: 2, topicSegment: 'Memory Overhead: O(N) Stack Space', slideNumber: 27 },
      { minute: 35, timestamp: '35:00', engagement: 72, confusion: 51, doubtCount: 1, topicSegment: 'Stack Overflow Invariant Demonstration', slideNumber: 29 },
      { minute: 37, timestamp: '37:00', engagement: 79, confusion: 40, doubtCount: 2, topicSegment: 'Launching Interactive Stack Visualizer', slideNumber: 30 },
      { minute: 38.25, timestamp: '38:15', engagement: 88, confusion: 24, doubtCount: 1, topicSegment: 'BREAKTHROUGH: Step-By-Step Animation', slideNumber: 31 },
      { minute: 40, timestamp: '40:00', engagement: 89, confusion: 22, doubtCount: 0, topicSegment: 'Live Tracing fib(4) Tree in Real Time', slideNumber: 32 },
      { minute: 42, timestamp: '42:00', engagement: 87, confusion: 20, doubtCount: 1, topicSegment: 'Tail-Call Optimization Overview', slideNumber: 34 },
      { minute: 44, timestamp: '44:00', engagement: 85, confusion: 21, doubtCount: 1, topicSegment: 'Compiler Transformations & Registers', slideNumber: 35 },
      { minute: 46, timestamp: '46:00', engagement: 83, confusion: 22, doubtCount: 0, topicSegment: 'Lab 5 Preview & Common Pitfalls', slideNumber: 37 },
      { minute: 48, timestamp: '48:00', engagement: 81, confusion: 20, doubtCount: 0, topicSegment: 'Exit Ticket Reflection & Summary', slideNumber: 39 },
      { minute: 50, timestamp: '50:00', engagement: 79, confusion: 19, doubtCount: 0, topicSegment: 'Lecture Dismissal & Q&A Office Hours', slideNumber: 40 },
    ],
  },
  {
    id: 'lec-13',
    number: 13,
    title: 'Dynamic Programming: Memoization vs Tabulation on Subproblems',
    module: 'Module 4: Dynamic Programming',
    date: 'Sep 29, 2026',
    durationMinutes: 50,
    attendanceRate: 88,
    avgEngagement: 75,
    avgConfusion: 44,
    peakConfusionTimestamp: '21:10',
    peakConfusionTopic: 'State Space Definition & Overlapping Subproblem DAGs',
    totalDoubtsLogged: 21,
    summary: 'Solid foundational grip until state-space mapping in multi-dimensional memoization tables where students struggled to distinguish optimal substructure from overlapping subproblems.',
    spikes: [
      {
        id: 'spk-13-1',
        minute: 21.16,
        timestamp: '21:10',
        type: 'confusion_spike',
        severity: 'critical',
        title: 'State Transition Function & DAG Cycle Confusion',
        summary: 'Confusion climbed to 84% while 8 students asked why greedy choice fails where memoization succeeds on Coin Change.',
        engagementAtTime: 49,
        confusionAtTime: 84,
        doubtVolume: 8,
        slideRef: 'Slide 18',
        slideTitle: 'Coin Change: Why Greedy Fails & DP DAG Transition Formula',
        teacherTranscript:
          '"...notice that taking the highest denomination coin 4 for target 6 leaves 2, but two coins of 3 gives the true minimum of 2 coins. You cannot make a greedy local choice without evaluating the recursive state transition..."',
        studentConfusionDoubts: [
          {
            studentName: 'Tanvi Kulkarni',
            avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
            email: 'tanvikulkarni88@gmail.com',
            comment: 'How do we know if a recurrence relation has overlapping subproblems vs independent subproblems like Merge Sort?',
            timeOffset: '21:25',
          },
          {
            studentName: 'Harsh Vardhan',
            avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
            email: 'harshvardhan81@gmail.com',
            comment: 'What is the base condition when the remaining coin value becomes negative in the memo lookup?',
            timeOffset: '21:40',
          },
        ],
        aiRootCause:
          'Underlying concept confusion: Students struggled to contrast divide-and-conquer (independent subproblems) with dynamic programming (shared overlapping subproblems in a DAG).',
        recommendedAction: {
          label: 'Schedule 15-Min DP Recurrence Formulation Clinic',
          actionType: 'schedule_revision',
          topic: 'Dynamic Programming & Memoization',
        },
      },
      {
        id: 'spk-13-2',
        minute: 34.5,
        timestamp: '34:30',
        type: 'doubt_cluster',
        severity: 'warning',
        title: 'Space Optimization: 2D Matrix to 1D Rolling Array',
        summary: '5 rapid doubts about overwriting previous row values during bottom-up tabulation.',
        engagementAtTime: 65,
        confusionAtTime: 71,
        doubtVolume: 6,
        slideRef: 'Slide 28',
        slideTitle: 'Optimizing Tabulation: Space Reduction from O(N*W) to O(W)',
        teacherTranscript:
          '"...we only need the previous row to compute the current row. But look at which direction we must iterate our inner loop so we do not overwrite values we still need..."',
        studentConfusionDoubts: [
          {
            studentName: 'Vikram Joshi',
            avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
            email: 'vikramjoshi90@gmail.com',
            comment: 'Why does traversing from right-to-left prevent using the same item twice?',
            timeOffset: '34:50',
          },
        ],
        aiRootCause:
          'Loop invariant nuance: Iterating backwards to emulate a 2D row state is an abstract algorithmic idiom that requires explicit before/after array memory traces.',
        recommendedAction: {
          label: 'Deploy Practice Pack: 1D Rolling Array Invariants',
          actionType: 'deploy_practice',
          topic: 'Dynamic Programming & Memoization',
        },
      },
    ],
    timelinePoints: [
      { minute: 0, timestamp: '00:00', engagement: 90, confusion: 10, doubtCount: 0, topicSegment: 'Lecture 13 Intro: What is DP?', slideNumber: 1 },
      { minute: 5, timestamp: '05:00', engagement: 88, confusion: 16, doubtCount: 0, topicSegment: 'Fibonacci Naive O(2^N) Problem', slideNumber: 4 },
      { minute: 10, timestamp: '10:00', engagement: 85, confusion: 22, doubtCount: 1, topicSegment: 'Memoization Table Top-Down Cache', slideNumber: 8 },
      { minute: 15, timestamp: '15:00', engagement: 81, confusion: 32, doubtCount: 2, topicSegment: 'Tabulation Bottom-Up Table Filling', slideNumber: 12 },
      { minute: 20, timestamp: '20:00', engagement: 62, confusion: 66, doubtCount: 5, topicSegment: 'Coin Change Problem Statement', slideNumber: 17 },
      { minute: 21.16, timestamp: '21:10', engagement: 49, confusion: 84, doubtCount: 8, topicSegment: 'CONFUSION PEAK: DAG Transitions', slideNumber: 18 },
      { minute: 25, timestamp: '25:00', engagement: 58, confusion: 72, doubtCount: 4, topicSegment: 'Resolving Coin Change Recurrence', slideNumber: 20 },
      { minute: 30, timestamp: '30:00', engagement: 70, confusion: 56, doubtCount: 2, topicSegment: '0/1 Knapsack Formulation', slideNumber: 24 },
      { minute: 34.5, timestamp: '34:30', engagement: 65, confusion: 71, doubtCount: 6, topicSegment: 'DOUBT CLUSTER: 1D Rolling Array', slideNumber: 28 },
      { minute: 40, timestamp: '40:00', engagement: 79, confusion: 45, doubtCount: 2, topicSegment: 'Live Coding Walkthrough in C++', slideNumber: 32 },
      { minute: 45, timestamp: '45:00', engagement: 84, confusion: 30, doubtCount: 1, topicSegment: 'Complexity Trade-Off Summary', slideNumber: 36 },
      { minute: 50, timestamp: '50:00', engagement: 82, confusion: 25, doubtCount: 0, topicSegment: 'Q&A and Next Steps', slideNumber: 38 },
    ],
  },
  {
    id: 'lec-11',
    number: 11,
    title: 'AVL Trees & Binary Search Tree Balancing Rotations',
    module: 'Module 4: Balanced Search Trees',
    date: 'Sep 22, 2026',
    durationMinutes: 50,
    attendanceRate: 93,
    avgEngagement: 70,
    avgConfusion: 55,
    peakConfusionTimestamp: '24:15',
    peakConfusionTopic: 'Double Rotations (Left-Right and Right-Left)',
    totalDoubtsLogged: 32,
    summary: 'Single LL and RR rotations were parsed comfortably, but Double Rotations (LR / RL) triggered a steep comprehension cliff with 11 immediate questions.',
    spikes: [
      {
        id: 'spk-11-1',
        minute: 24.25,
        timestamp: '24:15',
        type: 'confusion_spike',
        severity: 'critical',
        title: 'Double Rotation (LR / RL) Comprehension Cliff',
        summary: 'Confusion hit 91%, marking the highest single-point perplexity index recorded across the module.',
        engagementAtTime: 38,
        confusionAtTime: 91,
        doubtVolume: 11,
        slideRef: 'Slide 20',
        slideTitle: 'Left-Right Double Rotation: Grandchild Promotion Step',
        teacherTranscript:
          '"...we first perform a left rotation on the child node B, transforming the zigzag into a straight line, and only then perform a right rotation on parent A to restore balance factor [-1, 0, 1]..."',
        studentConfusionDoubts: [
          {
            studentName: 'Aarav Sharma',
            avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
            email: 'aravsharma89@gmail.com',
            comment: 'Which node becomes the new root of the subtree after the second rotation?',
            timeOffset: '24:35',
          },
          {
            studentName: 'Diya Sengupta',
            avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
            email: 'diyasengupta83@gmail.com',
            comment: 'What happens to the inner subtrees B_right and C_left during the pointer swaps?',
            timeOffset: '24:50',
          },
          {
            studentName: 'Naveen Choudhary',
            avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80',
            email: 'naveenchoudhary82@gmail.com',
            comment: 'Is the height recalculation done in O(1) or does it traverse back up to the tree root?',
            timeOffset: '25:05',
          },
        ],
        aiRootCause:
          'Spatial geometry overload: Swapping 4 pointer targets simultaneously without an intermediate frame caused students to lose track of tree invariants.',
        recommendedAction: {
          label: 'Schedule 20-Min Interactive Tree Rotation Workshop',
          actionType: 'schedule_revision',
          topic: 'AVL Tree Self-Balancing Rotations',
        },
      },
    ],
    timelinePoints: [
      { minute: 0, timestamp: '00:00', engagement: 92, confusion: 8, doubtCount: 0, topicSegment: 'BST Worst-Case Degeneracy O(N)', slideNumber: 1 },
      { minute: 6, timestamp: '06:00', engagement: 90, confusion: 12, doubtCount: 0, topicSegment: 'Definition of Balance Factor BF = hL - hR', slideNumber: 5 },
      { minute: 12, timestamp: '12:00', engagement: 86, confusion: 24, doubtCount: 1, topicSegment: 'Single Left-Left (LL) Rotation', slideNumber: 10 },
      { minute: 18, timestamp: '18:00', engagement: 82, confusion: 34, doubtCount: 3, topicSegment: 'Single Right-Right (RR) Rotation', slideNumber: 14 },
      { minute: 24.25, timestamp: '24:15', engagement: 38, confusion: 91, doubtCount: 11, topicSegment: 'CRITICAL: Double Rotations (LR/RL)', slideNumber: 20 },
      { minute: 30, timestamp: '30:00', engagement: 55, confusion: 74, doubtCount: 6, topicSegment: 'Walkthrough of Subtree Reattachment', slideNumber: 23 },
      { minute: 36, timestamp: '36:00', engagement: 68, confusion: 58, doubtCount: 4, topicSegment: 'Time Complexity Proof: O(log N) Guarantee', slideNumber: 27 },
      { minute: 42, timestamp: '42:00', engagement: 78, confusion: 40, doubtCount: 2, topicSegment: 'Insertion vs Deletion Rotation Count', slideNumber: 31 },
      { minute: 50, timestamp: '50:00', engagement: 80, confusion: 32, doubtCount: 1, topicSegment: 'Review & Practice Problems', slideNumber: 35 },
    ],
  },
  {
    id: 'lec-9',
    number: 9,
    title: "Graph Shortest Paths: Dijkstra's Algorithm & Priority Queue Invariants",
    module: 'Module 5: Graph Theory',
    date: 'Sep 15, 2026',
    durationMinutes: 50,
    attendanceRate: 90,
    avgEngagement: 78,
    avgConfusion: 39,
    peakConfusionTimestamp: '17:30',
    peakConfusionTopic: 'Negative Edge Weights & Infinite Relaxation Cycles',
    totalDoubtsLogged: 19,
    summary: 'Smooth absorption of greedy relaxation mechanics until addressing why Dijkstra fails in the presence of negative edge weights.',
    spikes: [
      {
        id: 'spk-9-1',
        minute: 17.5,
        timestamp: '17:30',
        type: 'confusion_spike',
        severity: 'warning',
        title: 'Dijkstra Failure on Negative Edges',
        summary: 'Confusion rose to 79% when counter-example graph proved greedy settled set was irreversibly corrupted.',
        engagementAtTime: 52,
        confusionAtTime: 79,
        doubtVolume: 6,
        slideRef: 'Slide 14',
        slideTitle: 'Counter-Example: Why Dijkstra Cannot Revisit Settled Vertices',
        teacherTranscript:
          '"...once a node is extracted from the Priority Queue, Dijkstra assumes its shortest distance is finalized forever. If a negative edge enters later, the entire greedy invariant collapses..."',
        studentConfusionDoubts: [
          {
            studentName: 'Manish Tiwari',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            email: 'manishtiwari91@gmail.com',
            comment: 'Can we just add a constant C to all edge weights to make them positive?',
            timeOffset: '17:48',
          },
          {
            studentName: 'Sneha Reddy',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            email: 'snehareddy85@gmail.com',
            comment: 'Why does adding a constant change the shortest path if all edges increase equally?',
            timeOffset: '18:02',
          },
        ],
        aiRootCause:
          'Subtle algorithmic misconception: Adding constant C penalizes paths with more edges, altering relative path lengths. This requires an algebraic proof.',
        recommendedAction: {
          label: 'Deploy Practice Pack: Graph Negative Weight Invariants',
          actionType: 'deploy_practice',
          topic: "Dijkstra's Algorithm & Priority Queue Invariants",
        },
      },
    ],
    timelinePoints: [
      { minute: 0, timestamp: '00:00', engagement: 91, confusion: 9, doubtCount: 0, topicSegment: 'Graph Shortest Path Motivation', slideNumber: 1 },
      { minute: 6, timestamp: '06:00', engagement: 89, confusion: 15, doubtCount: 0, topicSegment: 'Edge Relaxation Invariant: dist[v] > dist[u] + w', slideNumber: 5 },
      { minute: 12, timestamp: '12:00', engagement: 84, confusion: 28, doubtCount: 2, topicSegment: 'Min-Heap Priority Queue Extraction', slideNumber: 9 },
      { minute: 17.5, timestamp: '17:30', engagement: 52, confusion: 79, doubtCount: 6, topicSegment: 'CONFUSION: Why Negative Edges Break Dijkstra', slideNumber: 14 },
      { minute: 23, timestamp: '23:00', engagement: 66, confusion: 65, doubtCount: 3, topicSegment: 'Counter-Example Proof Walkthrough', slideNumber: 17 },
      { minute: 30, timestamp: '30:00', engagement: 77, confusion: 48, doubtCount: 2, topicSegment: 'Preview of Bellman-Ford for Negative Cycles', slideNumber: 22 },
      { minute: 38, timestamp: '38:00', engagement: 84, confusion: 32, doubtCount: 1, topicSegment: 'Time Complexity O((V + E) log V)', slideNumber: 27 },
      { minute: 45, timestamp: '45:00', engagement: 86, confusion: 22, doubtCount: 1, topicSegment: 'Adjacency List vs Matrix Performance', slideNumber: 31 },
      { minute: 50, timestamp: '50:00', engagement: 83, confusion: 20, doubtCount: 0, topicSegment: 'Recap & Next Lecture Intro', slideNumber: 35 },
    ],
  },
];
