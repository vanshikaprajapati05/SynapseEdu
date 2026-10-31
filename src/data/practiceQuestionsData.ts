export interface PracticeQuestion {
  id: string;
  topicId: string;
  topicName: string;
  type: 'PYQ' | 'Practice';
  pyqSource?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  codeSnippet?: string;
  options: string[];
  correctOption: number; // 0-indexed
  explanation: string;
  conceptTested: string;
}

export interface TopicKnowledgeSummary {
  topicId: string;
  topicName: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  masteryPercentage: number;
  status: 'Mastered' | 'Proficient' | 'Needs Revision' | 'Unattempted';
  recommendedAction: string;
}

export const TOPIC_PRACTICE_BANK: Record<string, PracticeQuestion[]> = {
  'recursion': [
    {
      id: 'rec-q1',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2024 · Paper A',
      difficulty: 'Easy',
      question: 'What is the maximum number of activation records on the call stack for the function call foo(4)?',
      codeSnippet: `int foo(int n) {\n    if (n <= 1) return 1;\n    return n * foo(n - 1);\n}`,
      options: [
        '3 activation records',
        '4 activation records (foo(4), foo(3), foo(2), foo(1))',
        '5 activation records',
        '1 activation record'
      ],
      correctOption: 1,
      explanation: 'The call stack grows linearly: foo(4) -> foo(3) -> foo(2) -> foo(1). At n=1 the base condition triggers. At peak depth, all 4 activation records coexist on the stack.',
      conceptTested: 'Call Stack Depth & Peak Memory Frame Allocation'
    },
    {
      id: 'rec-q2',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the output of the recursive mystery function when invoked with mystery(3)?',
      codeSnippet: `int mystery(int n) {\n    if (n <= 0) return 0;\n    return n + mystery(n - 1) + mystery(n - 2);\n}`,
      options: [
        '6',
        '7',
        '8',
        '10'
      ],
      correctOption: 1,
      explanation: 'Evaluating tree recursion: mystery(1) = 1+0+0 = 1. mystery(2) = 2 + mystery(1) + mystery(0) = 2 + 1 + 0 = 3. mystery(3) = 3 + mystery(2) + mystery(1) = 3 + 3 + 1 = 7.',
      conceptTested: 'Tree Recursion Branching & Return Value Propagation'
    },
    {
      id: 'rec-q3',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2023 · Q2b',
      difficulty: 'Medium',
      question: 'Which of the following conditions is strictly required to prevent a Segmentation Fault (Stack Overflow) in a recursive function?',
      options: [
        'The function must not contain any loops',
        'The recursive parameters must monotonically approach the base condition',
        'The function must always be marked as inline',
        'The return type must be void'
      ],
      correctOption: 1,
      explanation: 'A recursive function will recurse infinitely and exhaust stack memory unless every recursive invocation strictly moves towards and eventually satisfies the base condition.',
      conceptTested: 'Base Condition Convergence & Termination Invariants'
    },
    {
      id: 'rec-q4',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'What is the time complexity of naive recursive Fibonacci computation fib(n) = fib(n-1) + fib(n-2)?',
      options: [
        'O(N)',
        'O(N log N)',
        'O(2^N)',
        'O(N^2)'
      ],
      correctOption: 2,
      explanation: 'Each call branches into two independent sub-calls, generating a binary recursion tree of depth N. Total function calls roughly equal 2^N, leading to exponential O(2^N) time complexity.',
      conceptTested: 'Recurrence Tree Complexity Analysis'
    },
    {
      id: 'rec-q5',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'PYQ',
      pyqSource: 'Campus Placement Tech Round 2024',
      difficulty: 'Medium',
      question: 'What is Tail Recursion and why is it preferred by optimizing compilers?',
      options: [
        'Recursion that operates only on the last element of an array',
        'A recursive call that occurs as the very last operation, allowing stack frame reuse (Tail Call Optimization)',
        'Recursion with two base cases instead of one',
        'A function that calls another function that calls it back'
      ],
      correctOption: 1,
      explanation: 'In tail recursion, nothing remains to be executed in the current stack frame after the recursive call returns. Optimizing compilers can overwrite the current frame, reducing space complexity from O(N) to O(1).',
      conceptTested: 'Tail Call Optimization (TCO) & Stack Frame Reuse'
    },
    {
      id: 'rec-q6',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'In C++, where are local variables of a recursive function allocated during runtime execution?',
      options: [
        'Heap Memory',
        'Static Data Segment',
        'Call Stack Activation Record',
        'Code Segment (Text)'
      ],
      correctOption: 2,
      explanation: 'Each function invocation allocates a new activation record (stack frame) on the call stack containing parameters, return addresses, and local variables.',
      conceptTested: 'C++ Runtime Memory Layout'
    },
    {
      id: 'rec-q7',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'Consider solving the Tower of Hanoi puzzle with N disks. How many total recursive moves are required to transfer all disks from peg A to peg C?',
      options: [
        '2*N - 1',
        '2^N - 1',
        'N^2',
        'N!'
      ],
      correctOption: 1,
      explanation: 'The recurrence relation is T(N) = 2*T(N-1) + 1 with T(1) = 1. Solving by substitution yields T(N) = 2^N - 1 total moves.',
      conceptTested: 'Divide & Conquer Recurrence Relations'
    },
    {
      id: 'rec-q8',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the auxiliary space complexity of calculating sum of array elements recursively for an array of size N?',
      options: [
        'O(1)',
        'O(log N)',
        'O(N) due to call stack frames',
        'O(N^2)'
      ],
      correctOption: 2,
      explanation: 'Even though no dynamic heap allocations are made, N recursive call frames are stacked simultaneously until reaching the base case, requiring O(N) auxiliary stack memory.',
      conceptTested: 'Auxiliary Stack Memory Overhead'
    },
    {
      id: 'rec-q9',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2022 · Q4a',
      difficulty: 'Hard',
      question: 'In recursive tree traversal (e.g. pre-order on a Binary Tree), what determines the maximum memory consumed on the call stack?',
      options: [
        'Total number of nodes N in all cases',
        'The height of the tree H',
        'The number of leaf nodes only',
        'The width of the deepest level'
      ],
      correctOption: 1,
      explanation: 'The stack depth at any moment equals the length of the path from the root to the current node being processed. Hence, the space complexity is proportional to the tree height H (O(log N) for balanced trees, O(N) for skewed trees).',
      conceptTested: 'Tree Depth vs Call Stack Space Complexity'
    },
    {
      id: 'rec-q10',
      topicId: 'recursion',
      topicName: 'Recursion & Call Stack Frames',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What will happen if a recursive function forgets to decrement the argument in its recursive step?',
      codeSnippet: `void printCount(int n) {\n    if (n == 0) return;\n    cout << n << " ";\n    printCount(n); // Bug here!\n}`,
      options: [
        'It will print n once and terminate',
        'Compile-time syntax error',
        'Infinite recursion leading to runtime stack overflow (Segmentation Fault)',
        'It will execute in O(1) time'
      ],
      correctOption: 2,
      explanation: 'Because n is not modified towards 0, the base condition n == 0 is never satisfied. Frames are pushed indefinitely until the OS stack memory limit is breached.',
      conceptTested: 'Infinite Recursion & Boundary Fault Isolation'
    }
  ],

  'dynamic_programming': [
    {
      id: 'dp-q1',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2024 · Q4',
      difficulty: 'Easy',
      question: 'What are the two essential characteristics a problem must exhibit to be solvable via Dynamic Programming?',
      options: [
        'Divide and conquer & sorting',
        'Optimal substructure & overlapping subproblems',
        'Greedy choice & linear memory',
        'NP-completeness & binary search'
      ],
      correctOption: 1,
      explanation: 'Dynamic Programming applies when an optimal solution can be constructed from optimal subproblems (optimal substructure) and the same subproblems are solved repeatedly (overlapping subproblems).',
      conceptTested: 'DP Applicability Conditions'
    },
    {
      id: 'dp-q2',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the primary difference between Memoization (Top-Down) and Tabulation (Bottom-Up)?',
      options: [
        'Memoization uses iterative loops, Tabulation uses recursion',
        'Memoization is recursive and caches results on demand; Tabulation is iterative and fills a table systematically',
        'Tabulation cannot solve the 0/1 Knapsack problem',
        'Memoization always uses less memory than Tabulation'
      ],
      correctOption: 1,
      explanation: 'Top-down memoization preserves the recursive formulation while storing results in a lookup cache. Bottom-up tabulation starts from base cases and iteratively computes transitions without call stack overhead.',
      conceptTested: 'Top-Down vs Bottom-Up Paradigms'
    },
    {
      id: 'dp-q3',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'What is the time complexity of finding the Longest Common Subsequence (LCS) of two strings of lengths M and N using Dynamic Programming?',
      options: [
        'O(M + N)',
        'O(M * N)',
        'O(2^(M + N))',
        'O(M log N)'
      ],
      correctOption: 1,
      explanation: 'The 2D DP table has dimensions (M+1) x (N+1), where each cell takes O(1) time to compute from top, left, and diagonal neighbors. Total time is O(M * N).',
      conceptTested: '2D DP Table Dimensions & Transition Costs'
    },
    {
      id: 'dp-q4',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'In the 0/1 Knapsack problem with N items and maximum weight capacity W, what are the dimensions of the classic DP table?',
      options: [
        'N x N',
        '(N + 1) x (W + 1)',
        'W x W',
        '2 x N'
      ],
      correctOption: 1,
      explanation: 'The subproblems are defined by considering the first i items with remaining capacity w, requiring a table of size (N+1) x (W+1).',
      conceptTested: '0/1 Knapsack State Space Formulation'
    },
    {
      id: 'dp-q5',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'PYQ',
      pyqSource: 'Campus Placement Technical Assessment',
      difficulty: 'Hard',
      question: 'How can the space complexity of bottom-up Fibonacci tabulation be optimized from O(N) to O(1)?',
      options: [
        'By using a hash map instead of an array',
        'By maintaining only the last two computed terms (prev1 and prev2)',
        'By using tail-recursive helper functions',
        'It cannot be reduced below O(N)'
      ],
      correctOption: 1,
      explanation: 'Because fib(n) depends strictly on fib(n-1) and fib(n-2), we only need to store the previous two values instead of an entire array of size N.',
      conceptTested: 'Rolling Variable State Space Optimization'
    },
    {
      id: 'dp-q6',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What is the base case value for Coin Change (minimum coins to make amount 0)?',
      options: [
        '0',
        '1',
        'Infinity',
        '-1'
      ],
      correctOption: 0,
      explanation: 'Making amount 0 requires exactly 0 coins. Therefore dp[0] = 0 serves as the initial base state.',
      conceptTested: 'DP Base State Initialization'
    },
    {
      id: 'dp-q7',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2023 · Q3',
      difficulty: 'Medium',
      question: 'What is the recurrence relation for the Coin Change problem (minimum coins to make amount X using coin denominations c_1...c_k)?',
      options: [
        'dp[x] = sum(dp[x - c])',
        'dp[x] = 1 + min(dp[x - c]) for all valid c <= x',
        'dp[x] = max(dp[x - c])',
        'dp[x] = dp[x - 1] + 1'
      ],
      correctOption: 1,
      explanation: 'Taking any coin of denomination c costs 1 coin, leaving the remaining subproblem of amount (x - c). The minimum across all choices yields dp[x] = 1 + min(dp[x - c]).',
      conceptTested: 'Optimal Subproblem Recurrence Transitions'
    },
    {
      id: 'dp-q8',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'What is the time complexity of the Matrix Chain Multiplication problem for N matrices using Dynamic Programming?',
      options: [
        'O(N^2)',
        'O(N^3)',
        'O(2^N)',
        'O(N log N)'
      ],
      correctOption: 1,
      explanation: 'There are O(N^2) subproblems (chains from matrix i to j), and each subproblem tests up to N split points k. Hence, total runtime is O(N^3).',
      conceptTested: 'Interval DP & Split-Point Search'
    },
    {
      id: 'dp-q9',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2023 · Q5',
      difficulty: 'Medium',
      question: 'Can the 0/1 Knapsack problem be solved in true polynomial time using Dynamic Programming?',
      options: [
        'Yes, O(N * W) is strictly polynomial in input size',
        'No, O(N * W) is pseudo-polynomial because W depends on the number of bits in W',
        'Yes, it is equivalent to sorting',
        'No, it requires O(N!) time'
      ],
      correctOption: 1,
      explanation: 'The runtime O(N * W) depends on the numeric value of W, not its length in bits (log W). Hence, it is pseudo-polynomial and Knapsack remains NP-complete.',
      conceptTested: 'Pseudo-Polynomial Time vs True Polynomial'
    },
    {
      id: 'dp-q10',
      topicId: 'dynamic_programming',
      topicName: 'Dynamic Programming & Memoization',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What happens when a memoization table is initialized with -1 instead of 0 in counting problems?',
      options: [
        'It allows distinguishing between an uncomputed state (-1) and a computed answer that happens to be 0',
        'It causes integer underflow',
        'It slows down hash map lookups',
        'It is strictly forbidden in C++'
      ],
      correctOption: 0,
      explanation: 'If a valid answer to a subproblem is 0, initializing the memo table with 0 would falsely cause the function to believe the state has not been computed yet.',
      conceptTested: 'Sentinel Value Differentiation in Caching'
    }
  ],

  'avl_trees': [
    {
      id: 'avl-q1',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2024 · Q2',
      difficulty: 'Easy',
      question: 'What is the allowable range for the Balance Factor (BF = Height(Left) - Height(Right)) in an AVL tree node?',
      options: [
        'BF must be exactly 0',
        'BF in {-1, 0, 1}',
        'BF in {-2, -1, 0, 1, 2}',
        'BF >= 0 always'
      ],
      correctOption: 1,
      explanation: 'An AVL tree strictly requires that for every node, the height difference between left and right subtrees must be at most 1, meaning BF in {-1, 0, +1}.',
      conceptTested: 'AVL Tree Height Invariant & Balance Factor'
    },
    {
      id: 'avl-q2',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'When a new node is inserted into the left subtree of the left child of an unbalanced node, which single rotation restores balance?',
      options: [
        'Left Rotation (RR case)',
        'Right Rotation (LL case)',
        'Left-Right Rotation (LR case)',
        'Right-Left Rotation (RL case)'
      ],
      correctOption: 1,
      explanation: 'This is the classic Left-Left (LL) imbalance case. A single Right Rotation on the unbalanced node restores the AVL height balance property.',
      conceptTested: 'LL Imbalance & Single Right Rotation'
    },
    {
      id: 'avl-q3',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2023 · Q1',
      difficulty: 'Hard',
      question: 'What sequence of rotations is required to rebalance a node with a Left-Right (LR) imbalance?',
      options: [
        'Single right rotation on parent',
        'Left rotation on left child, followed by Right rotation on parent',
        'Right rotation on left child, followed by Left rotation on parent',
        'Two consecutive right rotations'
      ],
      correctOption: 1,
      explanation: 'An LR imbalance is a "zig-zag" structure. First, perform a Left Rotation on the left child to convert it to an LL shape, followed by a Right Rotation on the parent node.',
      conceptTested: 'Double Rotation Mechanics (LR Case)'
    },
    {
      id: 'avl-q4',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What is the worst-case search, insertion, and deletion time complexity in an AVL tree with N keys?',
      options: [
        'O(N)',
        'O(log N)',
        'O(N log N)',
        'O(1)'
      ],
      correctOption: 1,
      explanation: 'Because AVL trees enforce strict balance, the height is bounded by 1.44 * log2(N). All operations (search, insert, delete) run in guaranteed O(log N) time.',
      conceptTested: 'Asymptotic Bounds of Balanced Search Trees'
    },
    {
      id: 'avl-q5',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'What is the minimum number of nodes in an AVL tree of height 4 (assuming height of empty tree is -1 and leaf is 0)?',
      options: [
        '7',
        '12',
        '15',
        '16'
      ],
      correctOption: 1,
      explanation: 'The recurrence for minimum nodes is N(h) = N(h-1) + N(h-2) + 1. N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=7 + 4 + 1 = 12 nodes.',
      conceptTested: 'Fibonacci-Like Minimum Node Growth in AVL Trees'
    },
    {
      id: 'avl-q6',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'During a node deletion in an AVL tree, what is the maximum number of rotations that may be required to restore balance up to the root?',
      options: [
        'At most 1 rotation',
        'At most 2 rotations',
        'O(log N) rotations',
        'O(N) rotations'
      ],
      correctOption: 2,
      explanation: 'Unlike insertion (which requires at most 1 or 2 rotations), deletion may reduce the height of a subtree, propagating imbalances upwards all the way to the root (O(log N) rotations).',
      conceptTested: 'Deletion Rebalancing Propagation'
    },
    {
      id: 'avl-q7',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'PYQ',
      pyqSource: 'Campus Placement Algorithm Drill',
      difficulty: 'Medium',
      question: 'What happens to the in-order traversal sequence of a BST after performing an AVL tree rotation?',
      options: [
        'The in-order traversal is completely reversed',
        'The in-order traversal remains strictly identical and sorted',
        'Keys are re-ordered randomly',
        'The root is moved to the end'
      ],
      correctOption: 1,
      explanation: 'Tree rotations alter the structural heights while preserving the fundamental BST property: In-order traversal always produces elements in ascending sorted order.',
      conceptTested: 'In-order Traversal Invariant Under Rotations'
    },
    {
      id: 'avl-q8',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'Insert keys 10, 20, 30 in an empty AVL tree in that order. What will be the root node and resulting tree height?',
      options: [
        'Root is 10, height is 2',
        'Root is 20, height is 1',
        'Root is 30, height is 1',
        'Root is 20, height is 2'
      ],
      correctOption: 1,
      explanation: 'Inserting 10, then 20, then 30 causes an RR imbalance at node 10. A single Left Rotation pivots 20 to the root, with 10 on the left and 30 on the right, achieving height 1.',
      conceptTested: 'Step-by-Step RR Insertion & Pivot Selection'
    },
    {
      id: 'avl-q9',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2022 · Q3',
      difficulty: 'Medium',
      question: 'Why do database indexes and filesystem directories prefer B-Trees or Red-Black Trees over AVL Trees in high-write scenarios?',
      options: [
        'AVL trees cannot store string keys',
        'AVL trees enforce stricter balance, requiring more frequent rotations during write/delete operations',
        'AVL trees use O(N^2) memory',
        'AVL trees cannot be traversed in sorted order'
      ],
      correctOption: 1,
      explanation: 'AVL trees are more rigidly balanced, making read operations slightly faster but making frequent insertions and deletions more expensive due to rotation overhead.',
      conceptTested: 'AVL vs Red-Black Engineering Trade-offs'
    },
    {
      id: 'avl-q10',
      topicId: 'avl_trees',
      topicName: 'AVL Trees & Balanced Search Tree Rotations',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What is the time complexity of a single tree rotation (e.g. Left or Right rotation)?',
      options: [
        'O(1)',
        'O(log N)',
        'O(N)',
        'O(N log N)'
      ],
      correctOption: 0,
      explanation: 'A rotation only rearranges a constant number of pointer references (child and parent pointers). It executes in O(1) constant time.',
      conceptTested: 'Constant-Time Pointer Swapping'
    }
  ],

  'graphs': [
    {
      id: 'graph-q1',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2024 · Q5',
      difficulty: 'Easy',
      question: 'Which algorithm finds the single-source shortest path in an unweighted graph in O(V + E) time?',
      options: [
        'Dijkstra Algorithm',
        'Breadth-First Search (BFS)',
        'Depth-First Search (DFS)',
        'Floyd-Warshall Algorithm'
      ],
      correctOption: 1,
      explanation: 'In unweighted graphs, BFS explores vertices level by level, ensuring that the first time a vertex is visited, it is along the shortest hop path in O(V + E) time.',
      conceptTested: 'BFS for Unweighted Shortest Path'
    },
    {
      id: 'graph-q2',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'Why does Dijkstra’s greedy algorithm fail when the graph contains edges with negative weights?',
      options: [
        'It triggers an infinite recursion error',
        'The greedy choice assumes a visited vertex already has its finalized minimum distance, which can be violated by negative edges later',
        'It cannot handle undirected edges',
        'It takes O(V!) time'
      ],
      correctOption: 1,
      explanation: 'Dijkstra permanently marks a vertex as finalized once extracted from the priority queue. A negative edge encountered later could provide a shorter route to an already-finalized vertex, invalidating the greedy invariant.',
      conceptTested: 'Greedy Invariant & Negative Weight Failures'
    },
    {
      id: 'graph-q3',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the time complexity of Dijkstra’s algorithm using an adjacency list and a binary min-heap priority queue?',
      options: [
        'O(V^2)',
        'O((V + E) log V)',
        'O(V * E)',
        'O(E^2)'
      ],
      correctOption: 1,
      explanation: 'Each vertex is extracted once from the min-heap (V log V), and each edge relaxation can update the heap (E log V). Total time is O((V + E) log V).',
      conceptTested: 'Dijkstra Min-Heap Asymptotic Analysis'
    },
    {
      id: 'graph-q4',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2023 · Q4',
      difficulty: 'Medium',
      question: 'Which algorithm correctly computes single-source shortest paths in graphs with negative edge weights and detects negative weight cycles?',
      options: [
        'Prim Algorithm',
        'Bellman-Ford Algorithm',
        'Kruskal Algorithm',
        'Kosaraju Algorithm'
      ],
      correctOption: 1,
      explanation: 'Bellman-Ford relaxes all edges (V - 1) times in O(V * E) time, handling negative weights. A further relaxation that decreases distance indicates a negative cycle.',
      conceptTested: 'Bellman-Ford vs Dijkstra'
    },
    {
      id: 'graph-q5',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What data structure is used to implement Breadth-First Search (BFS)?',
      options: [
        'Stack (LIFO)',
        'Queue (FIFO)',
        'Binary Search Tree',
        'Max Heap'
      ],
      correctOption: 1,
      explanation: 'BFS uses a FIFO queue to explore nodes level-by-level in the order they were discovered.',
      conceptTested: 'FIFO Queue Invariant in BFS'
    },
    {
      id: 'graph-q6',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'PYQ',
      pyqSource: 'Campus Placement Tech Assessment',
      difficulty: 'Hard',
      question: 'What is the space complexity of storing a sparse graph with V vertices and E edges using an Adjacency Matrix vs Adjacency List?',
      options: [
        'Matrix: O(V + E), List: O(V^2)',
        'Matrix: O(V^2), List: O(V + E)',
        'Both take O(V^2)',
        'Both take O(E^2)'
      ],
      correctOption: 1,
      explanation: 'An Adjacency Matrix always allocates a V x V grid requiring O(V^2) space. An Adjacency List stores only existing edges, requiring O(V + E) space, making it ideal for sparse graphs.',
      conceptTested: 'Graph Storage Space Complexity'
    },
    {
      id: 'graph-q7',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'In a Directed Acyclic Graph (DAG), what is the fastest way to compute single-source shortest paths?',
      options: [
        'Dijkstra in O(E log V)',
        'Topological sort followed by one-pass edge relaxation in O(V + E)',
        'Floyd-Warshall in O(V^3)',
        'Bellman-Ford in O(V * E)'
      ],
      correctOption: 1,
      explanation: 'Because a DAG has no cycles, relaxing edges in topological sort order guarantees that all predecessors are finalized before processing successors, achieving O(V + E) linear time.',
      conceptTested: 'Topological Order DAG Relaxation'
    },
    {
      id: 'graph-q8',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'What is the purpose of the visited array in graph traversal algorithms (DFS/BFS)?',
      options: [
        'To sort the vertices by degree',
        'To prevent infinite cycles and avoid processing the same vertex multiple times',
        'To reduce graph storage space',
        'To calculate connected components only'
      ],
      correctOption: 1,
      explanation: 'Without tracking visited vertices, cyclic graphs would cause traversal to loop endlessly between adjacent vertices, exhausting memory or looping infinitely.',
      conceptTested: 'Cycle Avoidance & State Tracking'
    },
    {
      id: 'graph-q9',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2023 · Q6',
      difficulty: 'Medium',
      question: 'How does Floyd-Warshall algorithm compute all-pairs shortest paths?',
      options: [
        'By running BFS from every node',
        'Using Dynamic Programming with 3 nested loops over intermediate vertices k, source i, destination j in O(V^3)',
        'Using Kruskal algorithm on edge weights',
        'Using divide-and-conquer splitting'
      ],
      correctOption: 1,
      explanation: 'Floyd-Warshall defines dp[i][j] = min(dp[i][j], dp[i][k] + dp[k][j]) where k is an intermediate vertex from 1 to V, running in O(V^3) time.',
      conceptTested: 'All-Pairs Shortest Path Dynamic Programming'
    },
    {
      id: 'graph-q10',
      topicId: 'graphs',
      topicName: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What is a Minimum Spanning Tree (MST) of a connected weighted graph?',
      options: [
        'A tree connecting all vertices with the maximum possible weight',
        'A subgraph that connects all V vertices with exactly V - 1 edges and minimum total edge weight without cycles',
        'A directed path between two specific vertices',
        'A tree with equal vertex degrees'
      ],
      correctOption: 1,
      explanation: 'An MST connects all V vertices using exactly V-1 edges such that the sum of edge weights is minimized and no cycles exist.',
      conceptTested: 'MST Fundamental Properties'
    }
  ],

  'hash_tables': [
    {
      id: 'hash-q1',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2024 · Q2',
      difficulty: 'Easy',
      question: 'What is the expected average-case time complexity of lookup, insert, and delete operations in a Hash Table?',
      options: [
        'O(1)',
        'O(log N)',
        'O(N)',
        'O(N log N)'
      ],
      correctOption: 0,
      explanation: 'With a uniform hash function and appropriate load factor, hash table operations execute in O(1) expected constant time.',
      conceptTested: 'Average Constant-Time Invariant'
    },
    {
      id: 'hash-q2',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the Load Factor (alpha) of a hash table with N stored elements and M buckets?',
      options: [
        'alpha = M / N',
        'alpha = N / M',
        'alpha = N * M',
        'alpha = N - M'
      ],
      correctOption: 1,
      explanation: 'The load factor is defined as alpha = N / M (number of elements divided by table capacity). When alpha exceeds a threshold (typically 0.75), resizing is triggered.',
      conceptTested: 'Load Factor Definition & Rehashing Threshold'
    },
    {
      id: 'hash-q3',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'In Open Addressing with Linear Probing, what phenomenon occurs where occupied slots clump together, severely degrading performance?',
      options: [
        'Secondary Clustering',
        'Primary Clustering',
        'Uniform Distribution',
        'Heap Fragmentation'
      ],
      correctOption: 1,
      explanation: 'Linear probing suffers from Primary Clustering: adjacent occupied slots merge into long contiguous blocks, increasing probe lengths for all subsequent insertions.',
      conceptTested: 'Primary Clustering in Linear Probing'
    },
    {
      id: 'hash-q4',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'How does Separate Chaining resolve hash collisions?',
      options: [
        'By probing the next available cell in the array',
        'By storing collided elements in a linked list or balanced tree attached to each bucket',
        'By discarding the old element',
        'By doubling the hash code'
      ],
      correctOption: 1,
      explanation: 'In Separate Chaining, each bucket stores a pointer to a linked list (or BST if list length exceeds 8, as in Java 8 HashMap) holding all keys that hashed to that index.',
      conceptTested: 'Separate Chaining Collision Handling'
    },
    {
      id: 'hash-q5',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'PYQ',
      pyqSource: 'Campus Placement Tech Interview',
      difficulty: 'Medium',
      question: 'Why must deleted slots in an Open Addressing hash table be marked with a "Tombstone" (DELETED flag) instead of null?',
      options: [
        'To prevent memory leaks',
        'To allow subsequent searches to continue probing past the deleted slot instead of terminating prematurely',
        'Because C++ does not support null',
        'To count deleted elements'
      ],
      correctOption: 1,
      explanation: 'Open addressing search terminates upon encountering an empty (null) cell. If a deleted element were replaced with null, keys inserted after it along the probe sequence would become unreachable.',
      conceptTested: 'Tombstones & Probe Search Continuity'
    },
    {
      id: 'hash-q6',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'What is Robin Hood Hashing and what primary benefit does it provide?',
      options: [
        'It steals memory from other processes',
        'It equalizes probe lengths by displacing "richer" keys (closer to home) in favor of "poorer" keys (farther from home), reducing search variance',
        'It encrypts keys with SHA-256',
        'It uses a ternary search tree'
      ],
      correctOption: 1,
      explanation: 'Robin Hood hashing reduces variance in probe sequence lengths: when inserting a key with a greater probe count than the incumbent key, it swaps them and continues inserting the displaced key.',
      conceptTested: 'Robin Hood Variance Minimization'
    },
    {
      id: 'hash-q7',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'What is the worst-case lookup time in a hash table of N elements if all keys collide into the exact same bucket (with linked list chaining)?',
      options: [
        'O(1)',
        'O(log N)',
        'O(N)',
        'O(N^2)'
      ],
      correctOption: 2,
      explanation: 'If all keys hash to the same bucket, the table degenerates into a single linked list of length N, requiring O(N) linear scan time in the worst case.',
      conceptTested: 'Pathological Collision Degeneration'
    },
    {
      id: 'hash-q8',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2022 · Q3',
      difficulty: 'Medium',
      question: 'In Double Hashing, what property must the secondary hash function h2(k) satisfy to ensure all buckets can be visited?',
      options: [
        'h2(k) must return 0 for odd numbers',
        'h2(k) must never return 0, and h2(k) must be relatively prime (coprime) to the table size M',
        'h2(k) must be greater than M',
        'h2(k) must be a float'
      ],
      correctOption: 1,
      explanation: 'If h2(k) were 0, the probe sequence would never advance. If h2(k) shares a common factor with M, only a subset of buckets would be visited.',
      conceptTested: 'Double Hashing Coprimality Invariant'
    },
    {
      id: 'hash-q9',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'Practice',
      difficulty: 'Hard',
      question: 'What is the amortized cost of inserting an element into a dynamic hash table that doubles its capacity when alpha > 0.75?',
      options: [
        'O(1) amortized',
        'O(N) amortized',
        'O(log N) amortized',
        'O(N log N) amortized'
      ],
      correctOption: 0,
      explanation: 'Although resizing takes O(N) time to rehash elements, it occurs infrequently. Spreading the cost over all preceding insertions yields an amortized O(1) cost per insertion.',
      conceptTested: 'Amortized Analysis of Dynamic Rehashing'
    },
    {
      id: 'hash-q10',
      topicId: 'hash_tables',
      topicName: 'Hash Tables & Collision Resolution',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2023 · Q4',
      difficulty: 'Medium',
      question: 'Which C++ STL container implements an open addressing or chained hash table offering O(1) average lookup?',
      options: [
        'std::map',
        'std::unordered_map',
        'std::vector',
        'std::set'
      ],
      correctOption: 1,
      explanation: 'std::map is implemented using a Red-Black Tree (O(log N)), while std::unordered_map uses a hash table offering O(1) average lookup time.',
      conceptTested: 'C++ STL Map vs Unordered Map Internal Implementations'
    }
  ],

  'b_trees': [
    {
      id: 'btree-q1',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2024 · Q6',
      difficulty: 'Easy',
      question: 'Why are B-Trees and B+ Trees predominantly used for database indexing and filesystem structures instead of binary search trees?',
      options: [
        'B-Trees use less memory than BSTs in RAM',
        'B-Trees have high fan-out (many keys per node), minimizing slow disk I/O operations and disk seeks',
        'B-Trees do not require sorting',
        'B-Trees are strictly non-recursive'
      ],
      correctOption: 1,
      explanation: 'Reading a disk sector takes milliseconds compared to nanoseconds for RAM. B-Trees pack hundreds of keys per node to fit disk page sizes, keeping tree height extremely shallow (3-4 levels) to minimize disk reads.',
      conceptTested: 'High Fan-out & Disk I/O Minimization'
    },
    {
      id: 'btree-q2',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'In a B-Tree of order M, what is the maximum number of child pointers a node can have?',
      options: [
        'M - 1',
        'M',
        '2 * M',
        'M / 2'
      ],
      correctOption: 1,
      explanation: 'By definition, in a B-Tree of order M, every node has at most M children and at most M - 1 keys.',
      conceptTested: 'B-Tree Order Definition & Capacity Constraints'
    },
    {
      id: 'btree-q3',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'PYQ',
      pyqSource: 'GATE CS Previous Year Question',
      difficulty: 'Hard',
      question: 'In a B-Tree of order M (where M >= 3), what is the minimum number of keys a non-root internal node must hold?',
      options: [
        '1',
        'ceil(M / 2) - 1',
        'M / 2',
        'ceil(M / 2)'
      ],
      correctOption: 1,
      explanation: 'Except for the root, every internal node must be at least half full, containing at least ceil(M / 2) children and ceil(M / 2) - 1 keys.',
      conceptTested: 'Half-Full Invariant & Underflow Boundary'
    },
    {
      id: 'btree-q4',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'When a B-Tree node overflows upon inserting a new key (contains M keys), what rebalancing operation is triggered?',
      options: [
        'A single tree rotation',
        'The node splits at the median key; the median key promotes to the parent node, creating two child nodes',
        'The node is deleted',
        'The tree is converted to a linked list'
      ],
      correctOption: 1,
      explanation: 'Upon node overflow, the node splits around the median key. The median is pushed up to the parent node, and the remaining halves form new sibling nodes.',
      conceptTested: 'Node Splitting & Median Key Promotion'
    },
    {
      id: 'btree-q5',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'PYQ',
      pyqSource: 'Campus Tech Assessment 2024',
      difficulty: 'Medium',
      question: 'What is the key structural difference between a standard B-Tree and a B+ Tree?',
      options: [
        'B+ Trees only allow integer keys',
        'In B+ Trees, all data records are stored exclusively in leaf nodes linked sequentially, while internal nodes store routing keys only',
        'B+ Trees cannot be balanced',
        'B+ Trees have maximum depth of 2'
      ],
      correctOption: 1,
      explanation: 'B+ Trees store actual data references strictly in leaf nodes connected by a linked list, enabling fast linear range queries (e.g. SELECT WHERE age BETWEEN 20 AND 30).',
      conceptTested: 'B+ Tree Leaf Linked List & Range Scan Optimization'
    },
    {
      id: 'btree-q6',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'Are all leaf nodes in a valid B-Tree at the exact same depth level?',
      options: [
        'Yes, all leaf nodes must appear at the exact same depth level',
        'No, leaves can be at any depth',
        'Only left leaves are at the same level',
        'It depends on the order M'
      ],
      correctOption: 0,
      explanation: 'A fundamental invariant of B-Trees is perfect balance: every leaf node resides at the exact same depth level, as the tree grows upwards from root splits.',
      conceptTested: 'Perfect Bottom-Level Balance Invariant'
    },
    {
      id: 'btree-q7',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'PYQ',
      pyqSource: 'Mid-Sem Exam 2023 · Q5',
      difficulty: 'Hard',
      question: 'During key deletion in a B-Tree, if a node has fewer than ceil(M/2)-1 keys and its adjacent sibling cannot spare a key, what happens?',
      options: [
        'The tree crashes',
        'The underflowing node merges with a sibling and the separator key from the parent, potentially causing parent underflow',
        'The key is marked as tombstone only',
        'The root is immediately deleted'
      ],
      correctOption: 1,
      explanation: 'If borrowing from a sibling is impossible, the underflowing node merges with a sibling and the separating key from the parent. This merge can cascade underflows up the tree.',
      conceptTested: 'Node Merging & Cascading Underflow'
    },
    {
      id: 'btree-q8',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'Practice',
      difficulty: 'Medium',
      question: 'What is the search time complexity in a B-Tree with N total keys and order M?',
      options: [
        'O(N)',
        'O(log_M N)',
        'O(M * N)',
        'O(N^2)'
      ],
      correctOption: 1,
      explanation: 'Because the fan-out is M, the height of the tree is bounded by O(log_M N). Searching down the tree takes O(log_M N) disk reads.',
      conceptTested: 'Logarithmic Base-M Height Bounds'
    },
    {
      id: 'btree-q9',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'PYQ',
      pyqSource: 'End-Sem Exam 2022 · Q4',
      difficulty: 'Hard',
      question: 'Suppose a database block is 4096 bytes, pointers are 8 bytes, and keys are 16 bytes. What is the approximate maximum order M of this B-Tree node?',
      options: [
        'M ≈ 16',
        'M ≈ 64',
        'M ≈ 171',
        'M ≈ 512'
      ],
      correctOption: 2,
      explanation: 'A node with M children has M pointers and M-1 keys: M * 8 + (M - 1) * 16 <= 4096. 24M - 16 <= 4096 -> 24M <= 4112 -> M <= 171.3. Max order is 171.',
      conceptTested: 'Database Block Sizing & B-Tree Order Calculation'
    },
    {
      id: 'btree-q10',
      topicId: 'b_trees',
      topicName: 'B-Trees & External Memory Indexing',
      type: 'Practice',
      difficulty: 'Easy',
      question: 'How does a B-Tree grow in height during successive insertions?',
      options: [
        'It grows downward by adding new leaf levels',
        'It grows upward when the root node splits and a new root is created above it',
        'It grows sideways by adding columns',
        'Its height is fixed and never changes'
      ],
      correctOption: 1,
      explanation: 'Unlike binary search trees which grow downward at leaf edges, B-Trees grow upward: height increases only when the root node overflows and splits into two children under a new root.',
      conceptTested: 'Upward Tree Growth Mechanics'
    }
  ]
};

export const TOPIC_METADATA_LIST = [
  { id: 'recursion', name: 'Recursion & Call Stack Frames', module: 'Module 3: Algorithmic Paradigms', icon: 'Code' },
  { id: 'dynamic_programming', name: 'Dynamic Programming & Memoization', module: 'Module 5: Optimal Substructures', icon: 'Layers' },
  { id: 'avl_trees', name: 'AVL Trees & Balanced Search Tree Rotations', module: 'Module 4: Self-Balancing Trees', icon: 'GitBranch' },
  { id: 'graphs', name: 'Graph Algorithms & Shortest Path (Dijkstra/BFS)', module: 'Module 6: Graph Traversal', icon: 'Share2' },
  { id: 'hash_tables', name: 'Hash Tables & Collision Resolution', module: 'Module 7: Associative Storage', icon: 'Database' },
  { id: 'b_trees', name: 'B-Trees & External Memory Indexing', module: 'Module 8: Storage Engine Indexing', icon: 'HardDrive' },
];
