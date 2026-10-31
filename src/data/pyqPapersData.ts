export interface PYQModelSolution {
  summary: string;
  detailedExplanation: string;
  codeOrDiagram?: string;
  keyStepsOrFormulas?: string[];
  commonMistakesToAvoid: string;
}

export interface PYQQuestion {
  id: string;
  questionNumber: string; // e.g. "Q1(a)", "Q2", "Q5"
  prompt: string;
  marks: number;
  subMarksBreakdown?: string;
  bloomLevel: 'Remembering' | 'Understanding' | 'Applying' | 'Analyzing' | 'Evaluating';
  topic: string;
  codeSnippet?: string;
  markingScheme: string[];
  modelSolution: PYQModelSolution;
}

export interface PYQPaperSection {
  sectionId: string;
  sectionTitle: string; // e.g. "SECTION A: Short Answer & Conceptual Checks"
  sectionInstruction: string; // e.g. "Answer ALL 5 questions. Compulsory. (5 × 2 = 10 Marks)"
  maxMarks: number; // 10
  questions: PYQQuestion[];
}

export interface UniversityPYQPaper {
  id: string;
  paperCode: string;
  title: string;
  institution: string;
  academicYear: string;
  semester: string;
  durationMinutes: number; // 60
  totalMarks: number; // 30
  instructions: string[];
  sections: PYQPaperSection[];
  pdfDownloadFilename: string;
}

export const UNIVERSITY_PYQ_PAPERS: UniversityPYQPaper[] = [
  {
    id: 'pyq-midsem-2024',
    paperCode: 'CS201-MIDSEM-2024',
    title: 'Mid-Semester Assessment Examination 2024',
    institution: 'Department of Computer Science & Engineering · Faculty of Engineering',
    academicYear: 'Academic Session 2024–2025',
    semester: 'Semester III · CS 201: Data Structures & Algorithms',
    durationMinutes: 60,
    totalMarks: 30,
    instructions: [
      'Time Allowed: 60 Minutes (1 Hour). Maximum Marks: 30.',
      'Section A is COMPULSORY (5 Questions × 2 Marks = 10 Marks).',
      'Section B: Answer ANY TWO (2) out of Three Questions (2 × 5 Marks = 10 Marks).',
      'Section C: Answer ANY ONE (1) out of Two Questions (1 × 10 Marks = 10 Marks).',
      'Assume standard 64-bit architecture (pointers are 8 bytes) unless stated otherwise.',
      'Neat diagrams and step-by-step recurrence derivations carry marks.'
    ],
    pdfDownloadFilename: 'CS201_MidSem_2024_30Marks_Paper.pdf',
    sections: [
      {
        sectionId: 'sec-a',
        sectionTitle: 'SECTION A: Short Answer & Concept Invariants (Compulsory)',
        sectionInstruction: 'Answer ALL 5 questions. (5 × 2 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p1-q1a',
            questionNumber: 'Q1 (a)',
            prompt: 'Explain what an Activation Record (Stack Frame) contains in recursive function invocation, and state the exact condition that triggers a Stack Overflow (SIGSEGV).',
            marks: 2,
            subMarksBreakdown: '1 Mark for activation record components + 1 Mark for stack overflow trigger',
            bloomLevel: 'Understanding',
            topic: 'Recursion & Call Stack Activation Records',
            markingScheme: [
              '1 Mark: Mentions parameters, return address, local variables, and saved frame pointer (RBP).',
              '1 Mark: States that absence or failure of a base condition causes unbounded recursive calls exceeding OS process stack limit (typically 8MB).'
            ],
            modelSolution: {
              summary: 'An activation record stores local execution context for an active function call. Stack overflow occurs when memory exceeds the OS stack limit due to unbounded recursion.',
              detailedExplanation: 'Whenever a function is invoked, the CPU pushes an activation record onto the runtime stack containing:\n1. Incoming arguments/parameters\n2. Return instruction pointer address (RIP)\n3. Saved base pointer (RBP)\n4. Local variables allocated within the frame\n\nStack Overflow happens when the call stack depth exceeds the process memory limit (e.g. infinite recursion without reaching a base case, or recursive depth > 10^5).'
            ,
              keyStepsOrFormulas: [
                'Stack Frame Layout: [Parameters] -> [Return Address] -> [Saved RBP] -> [Local Variables]',
                'Condition: Recursion depth d * sizeof(frame) > OS Stack Quota (~8MB).'
              ],
              commonMistakesToAvoid: 'Do not confuse stack overflow with heap out-of-memory. Stack overflow is exclusively a call stack exhaustion problem.'
            }
          },
          {
            id: 'p1-q1b',
            questionNumber: 'Q1 (b)',
            prompt: 'State the Master Theorem and determine the asymptotic time complexity for the recurrence relation T(n) = 4T(n/2) + Θ(n).',
            marks: 2,
            subMarksBreakdown: '1 Mark for Case 1 identification + 1 Mark for derivation of Θ(n^2)',
            bloomLevel: 'Applying',
            topic: 'Asymptotic Analysis & Recurrence Relations',
            markingScheme: [
              '1 Mark: Correctly computes log_b(a) = log_2(4) = 2 and compares n^2 with f(n) = n.',
              '1 Mark: Concludes Case 1 of Master Theorem applies, yielding T(n) = Θ(n^2).'
            ],
            modelSolution: {
              summary: 'For T(n) = 4T(n/2) + Θ(n), a = 4, b = 2, f(n) = n. Since f(n) = O(n^(2-ε)), Case 1 applies, yielding Θ(n^2).',
              detailedExplanation: 'Recurrence format: T(n) = aT(n/b) + f(n)\nHere, a = 4, b = 2, and f(n) = n.\nCompute critical exponent: n^(log_b a) = n^(log_2 4) = n^2.\nCompare f(n) with n^2:\nSince f(n) = n = O(n^(2 - 1)), with ε = 1 > 0, the work at the leaves dominates (Case 1).\nTherefore, T(n) = Θ(n^2).'
            ,
              keyStepsOrFormulas: [
                'log_b(a) = log_2(4) = 2',
                'n^1 is polynomially smaller than n^2 by factor of n^1',
                'Result: T(n) = Θ(n^2)'
              ],
              commonMistakesToAvoid: 'Students often incorrectly write O(n log n) by confusing a = 4 with a = 2. Always calculate log_b(a) carefully.'
            }
          },
          {
            id: 'p1-q1c',
            questionNumber: 'Q1 (c)',
            prompt: 'Why is the balance factor of an AVL tree strictly constrained to BF ∈ {-1, 0, 1} instead of allowing {-2, 0, 2}?',
            marks: 2,
            subMarksBreakdown: '1 Mark for O(log N) height proof guarantee + 1 Mark for minimal tree height variance',
            bloomLevel: 'Analyzing',
            topic: 'Balanced Search Trees (AVL)',
            markingScheme: [
              '1 Mark: States that BF ∈ {-1, 0, 1} guarantees maximum tree height is strictly bounded by ~1.44 log_2(N).',
              '1 Mark: Mentions that allowing BF = 2 increases tree skewness and degrades lookup performance towards O(N).'
            ],
            modelSolution: {
              summary: 'Strict BF ∈ {-1, 0, 1} guarantees an upper bound on height of h < 1.44 log2(N), ensuring strict O(log N) worst-case search, insertion, and deletion.',
              detailedExplanation: 'The Fibonacci tree is the most skewed possible AVL tree for a given height. By enforcing |height(left) - height(right)| <= 1, the number of nodes grows as N(h) = N(h-1) + N(h-2) + 1, which grows exponentially with height (N >= phi^h). This guarantees h <= 1.44 log2(N). Allowing BF = 2 would relax node density and increase tree depth, slowing search operations.'
            ,
              keyStepsOrFormulas: [
                'BF(node) = height(left_subtree) - height(right_subtree)',
                'Max Height: h < 1.4404 * log_2(N + 2) - 0.328'
              ],
              commonMistakesToAvoid: 'Do not simply say "because it is balanced". Must mention the mathematical logarithmic height guarantee O(log N).'
            }
          },
          {
            id: 'p1-q1d',
            questionNumber: 'Q1 (d)',
            prompt: 'Provide a minimal 3-vertex directed graph counterexample demonstrating why Dijkstra\'s greedy algorithm fails on graphs with negative edge weights.',
            marks: 2,
            subMarksBreakdown: '1 Mark for drawing/defining the 3-vertex graph + 1 Mark for showing greedy choice failure',
            bloomLevel: 'Evaluating',
            topic: 'Graph Algorithms & Shortest Path',
            markingScheme: [
              '1 Mark: Defines vertices A, B, C with edges e.g., A->B (weight 3), A->C (weight 5), B->C (weight -4).',
              '1 Mark: Explains that Dijkstra finalizes vertex B first and never revisits it, missing the shorter path.'
            ],
            modelSolution: {
              summary: 'Consider vertices A, B, C. A->B (3), A->C (5), C->B (-4). Dijkstra greedily marks B as visited with distance 3, missing the path A->C->B with cost 1.',
              detailedExplanation: 'Graph definition:\n- Source: A\n- Edges: (A, B) = 3, (A, C) = 5, (C, B) = -4\n\nDijkstra Execution:\n1. Initially dist[A]=0, dist[B]=3, dist[C]=5.\n2. Greedy choice: extracts minimum unvisited vertex B (dist=3). Marks B as PERMANENT.\n3. Extracts C (dist=5). Relaxes (C, B): new distance would be 5 + (-4) = 1.\n4. But B is already marked finalized, so Dijkstra fails to update dist[B] to 1.\n\nDijkstra greedily assumes once a vertex is extracted from the priority queue, its shortest distance cannot decrease.'
            ,
              keyStepsOrFormulas: [
                'Dijkstra output: dist[B] = 3',
                'True Shortest Path: A -> C -> B = 5 + (-4) = 1 (Dijkstra misses this by 2 units)'
              ],
              commonMistakesToAvoid: 'Dijkstra fails on negative edge weights even without negative cycles. A negative cycle causes non-existence of shortest path; negative edges alone break the greedy invariant.'
            }
          },
          {
            id: 'p1-q1e',
            questionNumber: 'Q1 (e)',
            prompt: 'How does Robin Hood Hashing optimize lookup times compared to standard linear probing in open-addressed hash tables?',
            marks: 2,
            subMarksBreakdown: '1 Mark for Rich-steals-from-poor displacement rule + 1 Mark for reduced probe length variance',
            bloomLevel: 'Understanding',
            topic: 'Advanced Hash Tables & Collision Resolution',
            markingScheme: [
              '1 Mark: Explains that Robin Hood hashing steals probe positions from keys with shorter probe sequences to give to keys with longer probe sequences.',
              '1 Mark: States this minimizes the variance of probe sequence lengths (PSL), eliminating catastrophic cluster bottlenecks and enabling early termination on lookups.'
            ],
            modelSolution: {
              summary: 'Robin Hood hashing equalizes probe sequence lengths by stealing slots from elements close to their home position to give to elements far from home, reducing search variance.',
              detailedExplanation: 'In standard linear probing, early colliding keys form long primary clusters where a few unfortunate elements have huge probe counts.\nRobin Hood hashing tracks the Probe Sequence Length (PSL) of each element. During insertion, if the element being inserted has a higher PSL than the incumbent element in the slot, they swap places (the "richer" element with low PSL is displaced to help the "poorer" element with high PSL).\nThis narrows the variance of PSLs, making search lookups predictable and allowing early termination if current PSL > stored PSL.'
            ,
              keyStepsOrFormulas: [
                'Rule: If PSL(incoming) > PSL(resident), SWAP and continue inserting resident.',
                'Effect: Variance of PSL drops from O(log N) down to O(1) expected.'
              ],
              commonMistakesToAvoid: 'Robin Hood hashing does not reduce the average probe length; it reduces the variance (the worst-case outliers).'
            }
          }
        ]
      },
      {
        sectionId: 'sec-b',
        sectionTitle: 'SECTION B: Numerical & Algorithm Tracing (Answer Any 2 of 3)',
        sectionInstruction: 'Answer ANY TWO (2) questions. (2 × 5 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p1-q2',
            questionNumber: 'Q2',
            prompt: 'Trace the recursion tree and call stack for mystery(4). Determine the exact return value and draw the call stack state at the moment the recursion reaches maximum depth.\n\nint mystery(int n) {\n    if (n <= 1) return 1;\n    return mystery(n - 1) + 2 * mystery(n - 2);\n}',
            marks: 5,
            subMarksBreakdown: '2 Marks for full recursion tree trace + 2 Marks for max call stack state drawing + 1 Mark for final return value (11)',
            bloomLevel: 'Analyzing',
            topic: 'Recursion & Call Stack Activation Records',
            codeSnippet: `int mystery(int n) {\n    if (n <= 1) return 1;\n    return mystery(n - 1) + 2 * mystery(n - 2);\n}`,
            markingScheme: [
              '1 Mark: Computes mystery(0) = 1, mystery(1) = 1.',
              '1 Mark: Computes mystery(2) = 1 + 2(1) = 3.',
              '1 Mark: Computes mystery(3) = mystery(2) + 2*mystery(1) = 3 + 2(1) = 5.',
              '1 Mark: Computes mystery(4) = mystery(3) + 2*mystery(2) = 5 + 2(3) = 11.',
              '1 Mark: Correctly draws maximum stack depth showing 4 coexisting frames: [mystery(4), mystery(3), mystery(2), mystery(1)].'
            ],
            modelSolution: {
              summary: 'Final return value is 11. Maximum call stack depth is 4 frames coexisting simultaneously.',
              detailedExplanation: 'Step 1: Evaluate subproblems bottom-up:\n- mystery(0) = 1 (base case)\n- mystery(1) = 1 (base case)\n- mystery(2) = mystery(1) + 2 * mystery(0) = 1 + 2(1) = 3\n- mystery(3) = mystery(2) + 2 * mystery(1) = 3 + 2(1) = 5\n- mystery(4) = mystery(3) + 2 * mystery(2) = 5 + 2(3) = 11\n\nStep 2: Peak Call Stack Frame State:\nAt the deepest point of depth-first traversal (evaluating mystery(4) -> mystery(3) -> mystery(2) -> mystery(1)):\n\n[TOP OF STACK]\n| Frame 4: mystery(1) -> returns 1\n| Frame 3: mystery(2) -> waiting on mystery(1)\n| Frame 2: mystery(3) -> waiting on mystery(2)\n| Frame 1: mystery(4) -> waiting on mystery(3)\n[BOTTOM OF STACK]\n\nTotal coexisting frames = 4. Space complexity is O(N) = O(4).'
            ,
              keyStepsOrFormulas: [
                'mystery(2) = 3',
                'mystery(3) = 5',
                'mystery(4) = 11',
                'Peak Stack Depth = N = 4 frames'
              ],
              commonMistakesToAvoid: 'Do not count the total number of calls as stack depth. Stack depth is the height of the recursion tree (4), while total calls is 9.'
            }
          },
          {
            id: 'p1-q3',
            questionNumber: 'Q3',
            prompt: 'Insert the following sequence of keys into an initially empty AVL Tree one-by-one: [14, 17, 11, 7, 53, 4, 13]. For each insertion:\n(a) Show the intermediate tree with balance factors for all nodes.\n(b) Explicitly identify every rotation performed (LL, RR, LR, RL) and the pivot node.',
            marks: 5,
            subMarksBreakdown: '1 Mark for insertions up to 7 + 2 Marks for first rotation on inserting 4 + 2 Marks for final balanced AVL tree with 13',
            bloomLevel: 'Applying',
            topic: 'Balanced Search Trees (AVL)',
            markingScheme: [
              '1 Mark: Correctly builds initial tree with 14, 17, 11, 7, 53.',
              '2 Marks: Correctly detects LL imbalance at node 11 after inserting 4, executes single Right Rotation on 11, making 7 the parent of 4 and 11.',
              '2 Marks: Correctly inserts 13 as right child of 11, checks all balance factors, and confirms tree is balanced without further rotation.'
            ],
            modelSolution: {
              summary: 'Inserts 7 keys, executes an LL rotation (Right Rotation on node 11) upon inserting 4, resulting in a balanced 3-level AVL tree.',
              detailedExplanation: 'Step-by-step Insertion Trace:\n1. Insert 14: Root, BF=0\n2. Insert 17: Right child of 14. 14(BF = -1), 17(BF = 0)\n3. Insert 11: Left child of 14. 14(BF = 0), 11(BF = 0), 17(BF = 0)\n4. Insert 7: Left child of 11. 11(BF = 1), 14(BF = 1)\n5. Insert 53: Right child of 17. 17(BF = -1), 14(BF = 0)\n6. Insert 4: Left child of 7.\n   - Check Balance Factors: 7 has BF = 1, 11 has BF = 2 (IMBALANCE!)\n   - Node 11 is unbalanced. Path from 11 is Left (7) -> Left (4). This is an LL case.\n   - Action: Right Rotation on node 11.\n   - Node 7 becomes parent; 11 becomes right child of 7; 4 remains left child of 7.\n   - New subtree at 7: 7 has children 4 and 11. All BFs in subtree = 0.\n7. Insert 13: Right child of 11.\n   - Check BFs from 13 upwards: 11 has BF = -1; 7 has BF = -1; 14 has BF = 1.\n   - All BFs ∈ {-1, 0, 1}. No further rotations needed.'
            ,
              keyStepsOrFormulas: [
                'Imbalance detected at key 11: BF(11) = 2',
                'Type: Left-Left (LL) -> Single Right Rotation on 11',
                'Root of tree remains 14 with height 3'
              ],
              commonMistakesToAvoid: 'Forgetting to recompute balance factors for the pivot and rotating nodes after the rotation.'
            }
          },
          {
            id: 'p1-q4',
            questionNumber: 'Q4',
            prompt: 'Solve the recurrence relation T(n) = 2T(n/2) + n log2(n) using the Recursion Tree Method. Show:\n(a) Cost at Level 0, Level 1, Level 2, and generic Level i.\n(b) Total tree height and number of leaves.\n(c) Summation across all levels to obtain the asymptotic Big-Θ bound.',
            marks: 5,
            subMarksBreakdown: '1.5 Marks for level costs + 1.5 Marks for tree height & leaves + 2 Marks for series summation and Θ(n log^2 n) derivation',
            bloomLevel: 'Analyzing',
            topic: 'Asymptotic Analysis & Recurrence Relations',
            markingScheme: [
              '1 Mark: Cost at level i is 2^i * (n/2^i) * log(n/2^i) = n * (log n - i).',
              '1 Mark: Total tree height is log_2(n); total leaves = 2^(log_2 n) = n.',
              '1 Mark: Leaf level cost = n * T(1) = Θ(n).',
              '2 Marks: Sums non-leaf work: n * sum_{i=0}^{k-1} (log n - i) = n * log^2(n) - n * (log n)(log n - 1)/2 = Θ(n log^2 n).'
            ],
            modelSolution: {
              summary: 'Using the recursion tree method, non-leaf work sums to Θ(n log^2 n), which dominates leaf work Θ(n). Total complexity is Θ(n log^2 n).',
              detailedExplanation: '1. Level-by-Level Work Breakdown:\n- Level 0 (Root): 1 node of size n -> Cost = n log n\n- Level 1: 2 nodes of size n/2 -> Cost = 2 * (n/2) * log(n/2) = n(log n - 1)\n- Level 2: 4 nodes of size n/4 -> Cost = 4 * (n/4) * log(n/4) = n(log n - 2)\n- Generic Level i: 2^i nodes of size n/2^i -> Cost = n(log n - i)\n\n2. Tree Geometry:\n- Height k = log_2(n)\n- Number of leaves = 2^k = 2^(log_2 n) = n\n- Leaf level cost = n * Θ(1) = Θ(n)\n\n3. Total Work Summation:\nT(n) = sum_{i=0}^{log n - 1} n(log n - i) + Θ(n)\n     = n * sum_{j=1}^{log n} j + Θ(n)\n     = n * [ (log n)(log n + 1) / 2 ] + Θ(n)\n     = (1/2) n log^2(n) + (1/2) n log n + Θ(n)\n     = Θ(n log^2 n).'
            ,
              keyStepsOrFormulas: [
                'Level i cost = n * (log n - i)',
                'Sum_{j=1}^{log n} j = (log n)(log n + 1) / 2',
                'Result: T(n) = Θ(n log^2 n)'
              ],
              commonMistakesToAvoid: 'Assuming all levels cost n log n. Because the subproblem size shrinks, log(n/2^i) shrinks, giving the arithmetic sum yielding log^2 n.'
            }
          }
        ]
      },
      {
        sectionId: 'sec-c',
        sectionTitle: 'SECTION C: Comprehensive Algorithm Design & Proofs (Answer Any 1 of 2)',
        sectionInstruction: 'Answer ANY ONE (1) question. (1 × 10 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p1-q5',
            questionNumber: 'Q5 (Algorithm Design & Validation)',
            prompt: 'Answer both parts (a) and (b):\n(a) Write a complete C++ recursive function bool isValidBST(TreeNode* root, long minAllowed, long maxAllowed) that rigorously verifies whether a given binary tree satisfies the Binary Search Tree invariant. Explain why simple local checking (root->val > left->val && root->val < right->val) is fundamentally flawed. [6 Marks]\n\n(b) Formally derive the time complexity and auxiliary space complexity of your algorithm in:\n  (i) Best case (perfectly balanced tree)\n  (ii) Worst case (degenerate linked list tree)\nSuggest one optimization to perform this check with O(1) auxiliary space without altering the tree structure. [4 Marks]',
            marks: 10,
            subMarksBreakdown: '3 Marks for local checking flaw explanation + 3 Marks for correct C++ implementation + 2 Marks for complexity derivations + 2 Marks for O(1) Morris traversal explanation',
            bloomLevel: 'Evaluating',
            topic: 'Binary Search Trees & Traversal Invariants',
            codeSnippet: `struct TreeNode {\n    int val;\n    TreeNode* left;\n    TreeNode* right;\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n};`,
            markingScheme: [
              '2 Marks: Explains flaw of local checking: fails on subtrees where a deep node violates an ancestor constraint (e.g. root=10, right child=15, right child\'s left=6).',
              '4 Marks: Correct C++ code using valid range narrowing [minAllowed, maxAllowed] with long bounds to avoid integer overflow.',
              '2 Marks: Proves Time Complexity is O(N) visiting each node once. Space Complexity is O(H): O(log N) best case, O(N) worst case due to call stack frames.',
              '2 Marks: Identifies Morris In-Order Traversal or iterative in-order predecessor comparison to achieve O(1) auxiliary space.'
            ],
            modelSolution: {
              summary: 'Flawed local check misses ancestor constraints. Range-bounded recursion [min, max] guarantees O(N) time and O(H) space. Morris traversal achieves O(1) space.',
              detailedExplanation: 'PART (A): The Local Checking Flaw\nConsider tree:\n       10\n      /  \\\n     5    15\n         /  \\\n        6    20\nLocal check at 15 sees 6 < 15 and 20 > 15 (returns true!). But 6 < 10, violating the BST property with respect to the root ancestor 10.\n\nCorrect C++ Implementation:\n```cpp\n#include <climits>\n\nbool isValidBSTHelper(TreeNode* root, long minAllowed, long maxAllowed) {\n    if (root == nullptr) return true; // Base case: empty tree is valid\n    \n    // Verify current node satisfies ancestral bounded interval\n    if (root->val <= minAllowed || root->val >= maxAllowed) {\n        return false;\n    }\n    \n    // Left subtree bounded by [minAllowed, root->val]\n    // Right subtree bounded by [root->val, maxAllowed]\n    return isValidBSTHelper(root->left, minAllowed, root->val) &&\n           isValidBSTHelper(root->right, root->val, maxAllowed);\n}\n\nbool isValidBST(TreeNode* root) {\n    return isValidBSTHelper(root, LONG_MIN, LONG_MAX);\n}\n```\n\nPART (B): Complexity Analysis\n1. Time Complexity: O(N) in both best and worst case, as every node is visited exactly once.\n2. Space Complexity: Determined by call stack depth H:\n   - Best Case (Balanced): Height H = O(log N), so auxiliary space is O(log N).\n   - Worst Case (Degenerate skewed line): Height H = O(N), so auxiliary space is O(N).\n3. O(1) Space Optimization:\n   Morris In-Order Traversal temporarily modifies null right pointers to point to in-order successors (threaded binary tree), visits nodes in ascending order, checks `prev->val < curr->val`, and restores original null pointers before finishing, requiring O(1) auxiliary memory!'
            ,
              keyStepsOrFormulas: [
                'Invariant: ∀ x ∈ Left(u), x < u; ∀ y ∈ Right(u), y > u',
                'Recursive range propagation: (min, root->val) and (root->val, max)',
                'Time: O(N), Space: O(H)'
              ],
              commonMistakesToAvoid: 'Using INT_MIN and INT_MAX as integer boundaries causes false negatives when tree nodes have value INT_MIN or INT_MAX. Always use `long`.'
            }
          },
          {
            id: 'p1-q6',
            questionNumber: 'Q6 (Dynamic Programming & Memoization)',
            prompt: 'Answer all parts (a), (b), and (c) for the 0/1 Knapsack Problem with maximum knapsack capacity W and n items, where each item i has weight w[i] and value v[i]:\n(a) Mathematically formulate the Bellman state recurrence relation, including the base conditions and decision choices (Include vs Exclude). [3 Marks]\n\n(b) Write a complete C++ Top-Down Memoized recursive function with a 2D memoization table. [4 Marks]\n\n(c) Manually compute and construct the complete DP table state matrix for W = 7 and 3 items:\n  Item 1: weight = 2, value = 3\n  Item 2: weight = 3, value = 4\n  Item 3: weight = 4, value = 5\nIdentify the optimal value and trace back the exact subset of items included. [3 Marks]',
            marks: 10,
            subMarksBreakdown: '3 Marks for recurrence formulation + 4 Marks for C++ memoized function + 3 Marks for 7x3 table matrix & item traceback',
            bloomLevel: 'Evaluating',
            topic: 'Dynamic Programming: Memoization vs Tabulation',
            markingScheme: [
              '3 Marks: Recurrence: DP[i][w] = max(DP[i-1][w], v[i-1] + DP[i-1][w - w[i-1]]) if w >= w[i-1], else DP[i-1][w]. Base case DP[0][w] = DP[i][0] = 0.',
              '4 Marks: Correct C++ Top-Down code with memo initialized to -1, handling out-of-capacity and item boundary checks.',
              '3 Marks: Correctly fills table for W=0..7 with all 3 items, finds optimal value 9 (Items 2 and 3: 4+5=9 with weight 3+4=7). Correct traceback.'
            ],
            modelSolution: {
              summary: 'Recurrence choices: exclude item (DP[i-1][w]) vs include item (v[i-1] + DP[i-1][w - w[i-1]]). Optimal value for W=7 is 9 using Items 2 and 3.',
              detailedExplanation: 'PART (A): Bellman Recurrence Relation\nState: DP(i, w) = maximum value using a subset of the first i items with remaining capacity w.\n\nBase Conditions:\n- DP(0, w) = 0 for all w >= 0 (0 items yields 0 value)\n- DP(i, 0) = 0 for all i >= 0 (0 capacity holds 0 value)\n\nTransition:\nIf w[i-1] > w:\n  DP(i, w) = DP(i - 1, w)  // Item too heavy, must exclude\nElse:\n  DP(i, w) = max(DP(i - 1, w), v[i-1] + DP(i - 1, w - w[i-1]))\n\nPART (B): Top-Down Memoized C++ Implementation\n```cpp\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint knapsackMemo(int i, int w, const vector<int>& weights, const vector<int>& values, vector<vector<int>>& memo) {\n    if (i == 0 || w == 0) return 0; // Base case\n    \n    if (memo[i][w] != -1) return memo[i][w]; // Cache hit\n    \n    if (weights[i - 1] > w) {\n        return memo[i][w] = knapsackMemo(i - 1, w, weights, values, memo);\n    }\n    \n    int excludeChoice = knapsackMemo(i - 1, w, weights, values, memo);\n    int includeChoice = values[i - 1] + knapsackMemo(i - 1, w - weights[i - 1], weights, values, memo);\n    \n    return memo[i][w] = max(excludeChoice, includeChoice);\n}\n```\n\nPART (C): DP Table Construction for W = 7\nItems: 1: (w=2, v=3), 2: (w=3, v=4), 3: (w=4, v=5)\n\nCapacity w:  0   1   2   3   4   5   6   7\n---------------------------------------------\nItem 0 (None):0   0   0   0   0   0   0   0\nItem 1 (w=2): 0   0   3   3   3   3   3   3\nItem 2 (w=3): 0   0   3   4   4   7   7   7\nItem 3 (w=4): 0   0   3   4   5   7   8   9\n\nTraceback from DP[3][7] = 9:\n1. DP[3][7] = 9 != DP[2][7] (7) -> Item 3 INCLUDED (v=5, w=4). Remaining capacity = 7 - 4 = 3.\n2. DP[2][3] = 4 != DP[1][3] (3) -> Item 2 INCLUDED (v=4, w=3). Remaining capacity = 3 - 3 = 0.\n3. Capacity is 0. Terminate.\n\nOptimal Subset: {Item 2, Item 3}\nTotal Weight: 3 + 4 = 7 <= 7\nTotal Value: 4 + 5 = 9'
            ,
              keyStepsOrFormulas: [
                'DP[i][w] = max(DP[i-1][w], v[i-1] + DP[i-1][w - w[i-1]])',
                'Max value for W=7 is 9',
                'Selected items: Item 2 (w=3, v=4) and Item 3 (w=4, v=5)'
              ],
              commonMistakesToAvoid: 'Traceback mistake: thinking Item 1 is included. 3 + 4 + 5 exceeds weight 7. Best pair is Item 2 and Item 3.'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'pyq-sessional-2023',
    paperCode: 'CS201-ENDSEM-2023',
    title: 'End-Semester Sessional Examination 2023',
    institution: 'Department of Computer Science & Engineering · Faculty of Engineering',
    academicYear: 'Academic Session 2023–2024',
    semester: 'Semester III · CS 201: Data Structures & Algorithms',
    durationMinutes: 60,
    totalMarks: 30,
    instructions: [
      'Time Allowed: 60 Minutes (1 Hour). Maximum Marks: 30.',
      'Section A is COMPULSORY (5 Questions × 2 Marks = 10 Marks).',
      'Section B: Answer ANY TWO (2) Questions (2 × 5 Marks = 10 Marks).',
      'Section C: Answer ANY ONE (1) Question (1 × 10 Marks = 10 Marks).',
      'Marks are indicated against each question. Read every problem carefully.'
    ],
    pdfDownloadFilename: 'CS201_EndSem_2023_30Marks_Paper.pdf',
    sections: [
      {
        sectionId: 'sec-a-2023',
        sectionTitle: 'SECTION A: Conceptual Fundamentals (Compulsory)',
        sectionInstruction: 'Answer ALL 5 questions. (5 × 2 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p2-q1a',
            questionNumber: 'Q1 (a)',
            prompt: 'Explain the difference between a Cycle and a Back Edge in Depth First Search (DFS) of a directed graph.',
            marks: 2,
            subMarksBreakdown: '1 Mark for Back Edge definition + 1 Mark for relationship with cycle existence',
            bloomLevel: 'Understanding',
            topic: 'Graph Algorithms & Traversal',
            markingScheme: [
              '1 Mark: A back edge points from a vertex to an ancestor in the active DFS recursion stack.',
              '1 Mark: States that a directed graph contains a directed cycle if and only if DFS discovers at least one back edge.'
            ],
            modelSolution: {
              summary: 'A back edge connects a vertex to an ancestor in the active DFS recursion stack. Its presence is necessary and sufficient to prove a directed cycle exists.',
              detailedExplanation: 'During DFS traversal with vertex coloring (White = unvisited, Gray = currently on recursion stack, Black = completed), an edge (u, v) is a Back Edge if v is Gray. Because v is an ancestor of u on the active stack, traversing (u, v) closes a loop from ancestor back to descendant, forming a directed cycle.',
              keyStepsOrFormulas: ['Cycle Invariant: Directed Cycle <=> ∃ Back Edge (u, v) where v is Gray.'],
              commonMistakesToAvoid: 'Cross edges (connecting unrelated subtrees) and forward edges (ancestor to descendant) do NOT indicate cycles.'
            }
          },
          {
            id: 'p2-q1b',
            questionNumber: 'Q1 (b)',
            prompt: 'In a B-Tree of order m = 5, what are the minimum and maximum number of keys permitted in any non-root internal node?',
            marks: 2,
            subMarksBreakdown: '1 Mark for min keys formula ceil(m/2)-1 + 1 Mark for max keys m-1',
            bloomLevel: 'Applying',
            topic: 'B-Trees & External Memory Storage',
            markingScheme: [
              '1 Mark: Minimum keys = ceil(m/2) - 1 = ceil(2.5) - 1 = 3 - 1 = 2 keys.',
              '1 Mark: Maximum keys = m - 1 = 5 - 1 = 4 keys.'
            ],
            modelSolution: {
              summary: 'In a B-Tree of order 5, non-root internal nodes must contain between 2 and 4 keys.',
              detailedExplanation: 'For a B-tree of order m:\n- Maximum children = m = 5\n- Maximum keys = m - 1 = 4 keys\n- Minimum children for non-root = ceil(m / 2) = ceil(2.5) = 3 children\n- Minimum keys for non-root = ceil(m / 2) - 1 = 3 - 1 = 2 keys\nIf a node drops below 2 keys, an underflow occurs; if it exceeds 4 keys, an overflow split occurs.',
              keyStepsOrFormulas: ['Min Keys = ceil(5/2) - 1 = 2', 'Max Keys = 5 - 1 = 4'],
              commonMistakesToAvoid: 'Do not forget the root node is exempt from the minimum key requirement (root needs at least 1 key).'
            }
          },
          {
            id: 'p2-q1c',
            questionNumber: 'Q1 (c)',
            prompt: 'Why does Bellman-Ford require |V| - 1 passes of edge relaxation to guarantee finding the shortest path from a source vertex?',
            marks: 2,
            subMarksBreakdown: '1 Mark for simple path vertex length limit + 1 Mark for 1-edge-per-pass relaxation property',
            bloomLevel: 'Analyzing',
            topic: 'Graph Algorithms & Shortest Path',
            markingScheme: [
              '1 Mark: Any simple shortest path in a graph with |V| vertices can contain at most |V| - 1 edges.',
              '1 Mark: Each pass of Bellman-Ford guarantees that paths of length k edges are correctly minimized, so |V| - 1 passes guarantees all simple paths are discovered.'
            ],
            modelSolution: {
              summary: 'A simple path contains at most |V|-1 edges. Each relaxation pass guarantees discovery of paths with one additional edge, so |V|-1 passes cover all paths.',
              detailedExplanation: 'In a graph with |V| vertices and no negative cycles, the shortest simple path between any pair contains at most |V| - 1 edges. The k-th relaxation pass of Bellman-Ford ensures the shortest path of length up to k edges is correctly calculated. Hence, |V| - 1 passes guarantees all vertices receive their true shortest distance.',
              keyStepsOrFormulas: ['Max edges in simple path = |V| - 1', 'Time complexity = O(|V| * |E|)'],
              commonMistakesToAvoid: 'A |V|-th pass is only needed to DETECT negative weight cycles, not to find the shortest path.'
            }
          },
          {
            id: 'p2-q1d',
            questionNumber: 'Q1 (d)',
            prompt: 'State the difference between Memoization and Tabulation in terms of memory overhead and evaluation order.',
            marks: 2,
            subMarksBreakdown: '1 Mark for Top-Down vs Bottom-Up order + 1 Mark for call stack recursion overhead comparison',
            bloomLevel: 'Understanding',
            topic: 'Dynamic Programming: Memoization vs Tabulation',
            markingScheme: [
              '1 Mark: Memoization is Top-Down (on-demand recursion); Tabulation is Bottom-Up (iterative table filling).',
              '1 Mark: Memoization incurs O(N) call stack overhead and function call cost; Tabulation incurs zero stack overhead and allows space optimization down to O(1).'
            ],
            modelSolution: {
              summary: 'Memoization is Top-Down with call stack overhead; Tabulation is Bottom-Up, iterative, cache-friendly, and stack-free.',
              detailedExplanation: 'Memoization starts at the target problem and recursively solves only needed subproblems, storing results in a hash table or array. It pays call stack memory overhead and risks stack overflow.\nTabulation fills a table systematically from the base cases upward without recursion, has no stack overhead, and often allows rolling-variable space optimization (e.g. from O(N) to O(1)).',
              keyStepsOrFormulas: ['Memoization: Top-Down + Call Stack', 'Tabulation: Bottom-Up + Iterative Loops'],
              commonMistakesToAvoid: 'Both have the same asymptotic time complexity; their differences lie in evaluation order and call stack overhead.'
            }
          },
          {
            id: 'p2-q1e',
            questionNumber: 'Q1 (e)',
            prompt: 'In C++, what causes undefined behavior when returning a pointer to a local array from a function?',
            marks: 2,
            subMarksBreakdown: '1 Mark for stack deallocation upon function return + 1 Mark for dangling pointer explanation',
            bloomLevel: 'Understanding',
            topic: 'Pointers & Dynamic Memory Layout',
            markingScheme: [
              '1 Mark: Local arrays are allocated on the function\'s stack frame, which is deallocated (popped) when the function returns.',
              '1 Mark: The returned pointer becomes a dangling pointer referencing invalid memory; accessing it causes undefined behavior.'
            ],
            modelSolution: {
              summary: 'Local stack frames are destroyed on return. Returning a pointer to a stack array creates a dangling pointer.',
              detailedExplanation: 'Local variables have automatic storage duration on the call stack. When the function returns, its stack frame is marked free and overwritten by subsequent function calls. Returning the address of a local array yields a dangling pointer. To fix this, allocate on the heap using `new` / `malloc` or return a `std::vector`.',
              keyStepsOrFormulas: ['Stack frame popped upon `ret` -> pointer becomes dangling.'],
              commonMistakesToAvoid: 'Do not confuse local stack arrays with string literals or static arrays, which persist in the data segment.'
            }
          }
        ]
      },
      {
        sectionId: 'sec-b-2023',
        sectionTitle: 'SECTION B: Algorithm Tracing & Analysis (Answer Any 2 of 3)',
        sectionInstruction: 'Answer ANY TWO (2) questions. (2 × 5 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p2-q2',
            questionNumber: 'Q2',
            prompt: 'Apply Dijkstra\'s Shortest Path Algorithm on the following directed graph starting from Source Vertex S:\nVertices: {S, A, B, C, D}\nEdges: (S, A)=4, (S, B)=2, (B, A)=1, (B, C)=4, (A, C)=2, (B, D)=6, (C, D)=1\nShow the priority queue extraction order and distance table state after each vertex extraction.',
            marks: 5,
            subMarksBreakdown: '2 Marks for distance table initialization & extraction order + 2 Marks for edge relaxations + 1 Mark for final shortest path tree',
            bloomLevel: 'Applying',
            topic: 'Graph Algorithms & Shortest Path',
            markingScheme: [
              '1 Mark: S extracted (dist 0), discovers A(4), B(2).',
              '1 Mark: B extracted (dist 2), relaxes A to 3, C to 6, D to 8.',
              '1 Mark: A extracted (dist 3), relaxes C to 5.',
              '1 Mark: C extracted (dist 5), relaxes D to 6.',
              '1 Mark: D extracted (dist 6). Final shortest distances: S:0, B:2, A:3, C:5, D:6.'
            ],
            modelSolution: {
              summary: 'Extraction order: S(0) -> B(2) -> A(3) -> C(5) -> D(6). Final shortest distances: S:0, A:3, B:2, C:5, D:6.',
              detailedExplanation: 'Initialization: dist[S]=0, all others = ∞.\n\nIteration 1: Extract S (dist 0)\n- Relax (S, B): dist[B] = min(∞, 0 + 2) = 2\n- Relax (S, A): dist[A] = min(∞, 0 + 4) = 4\n\nIteration 2: Extract B (dist 2)\n- Relax (B, A): dist[A] = min(4, 2 + 1) = 3 (Updated!)\n- Relax (B, C): dist[C] = min(∞, 2 + 4) = 6\n- Relax (B, D): dist[D] = min(∞, 2 + 6) = 8\n\nIteration 3: Extract A (dist 3)\n- Relax (A, C): dist[C] = min(6, 3 + 2) = 5 (Updated!)\n\nIteration 4: Extract C (dist 5)\n- Relax (C, D): dist[D] = min(8, 5 + 1) = 6 (Updated!)\n\nIteration 5: Extract D (dist 6)\n- No outgoing edges.\n\nFinal Shortest Distances:\nS: 0 | B: 2 (via S) | A: 3 (via B) | C: 5 (via A) | D: 6 (via C)',
              keyStepsOrFormulas: ['Dijkstra Greedy Rule: dist[v] = min(dist[v], dist[u] + weight(u, v))'],
              commonMistakesToAvoid: 'Missing the relaxation of vertex A via B: A changes from 4 to 3.'
            }
          },
          {
            id: 'p2-q3',
            questionNumber: 'Q3',
            prompt: 'Given the recurrence relation for Strassen\'s Matrix Multiplication: T(n) = 7T(n/2) + O(n^2).\n(a) Solve using the Master Theorem. [3 Marks]\n(b) Compare its asymptotic speed against naive O(n^3) matrix multiplication for matrix size n = 1024. [2 Marks]',
            marks: 5,
            subMarksBreakdown: '3 Marks for log_2(7) derivation + 2 Marks for practical comparison at n = 1024',
            bloomLevel: 'Analyzing',
            topic: 'Divide-and-Conquer & Asymptotic Complexity',
            markingScheme: [
              '2 Marks: Master Theorem Case 1: a=7, b=2, f(n)=n^2. n^(log_2 7) ≈ n^2.807.',
              '1 Mark: Since f(n) = n^2 is polynomially smaller than n^2.807, T(n) = Θ(n^2.807).',
              '2 Marks: For n=1024, n^3 ≈ 1.07 * 10^9 operations, while n^2.807 ≈ 2.82 * 10^8 operations (approx 3.8x faster).'
            ],
            modelSolution: {
              summary: 'Strassen\'s algorithm yields T(n) = Θ(n^2.8074), saving over 70% operations at n = 1024 compared to naive O(n^3).',
              detailedExplanation: 'Recurrence: T(n) = 7T(n/2) + O(n^2)\nParameters: a = 7, b = 2, f(n) = n^2.\nCritical exponent: log_2(7) ≈ 2.80735.\nSince f(n) = n^2 = O(n^(2.807 - ε)) for ε ≈ 0.807 > 0, Case 1 applies:\nT(n) = Θ(n^(log_2 7)) ≈ Θ(n^2.807).\n\nAt n = 1024 = 2^10:\n- Naive algorithm: n^3 = (2^10)^3 = 2^30 ≈ 1.074 * 10^9 ops.\n- Strassen\'s: 7^10 ≈ 2.824 * 10^8 ops.\nStrassen\'s algorithm executes ~3.8 times fewer multiplications at n = 1024.',
              keyStepsOrFormulas: ['log_2(7) ≈ 2.807', 'Speedup factor = 2^30 / 7^10 ≈ 3.8x'],
              commonMistakesToAvoid: 'Strassen\'s algorithm has large hidden constant factors for small matrices; in practice it is only used for n > 64.'
            }
          },
          {
            id: 'p2-q4',
            questionNumber: 'Q4',
            prompt: 'Explain the working of Kahn\'s Algorithm for Topological Sorting of a Directed Acyclic Graph (DAG). Trace it step-by-step on a graph with vertices {A, B, C, D, E} and edges: (A, B), (A, C), (B, D), (C, D), (D, E).',
            marks: 5,
            subMarksBreakdown: '2 Marks for Kahn algorithm in-degree queue logic + 2 Marks for trace table + 1 Mark for final topological order',
            bloomLevel: 'Applying',
            topic: 'Graph Algorithms & Topological Sort',
            markingScheme: [
              '2 Marks: Computes in-degrees: A:0, B:1, C:1, D:2, E:1. Enqueues all vertices with in-degree 0.',
              '2 Marks: Dequeues vertex, appends to order, decrements neighbor in-degrees, and enqueues when in-degree becomes 0.',
              '1 Mark: Resulting valid topological order: A -> B -> C -> D -> E (or A -> C -> B -> D -> E).'
            ],
            modelSolution: {
              summary: 'Kahn\'s algorithm maintains in-degree counts and processes 0-in-degree vertices using a BFS queue. Final order: A, B, C, D, E.',
              detailedExplanation: 'Step 1: Compute Initial In-Degrees:\n- A: 0 (Source)\n- B: 1 (from A)\n- C: 1 (from A)\n- D: 2 (from B, C)\n- E: 1 (from D)\n\nStep 2: Initialize Queue with in-degree 0: Q = [A]\n\nExecution:\n1. Dequeue A. Append to order: [A].\n   - Decrement in-degree(B) -> 0. Enqueue B.\n   - Decrement in-degree(C) -> 0. Enqueue C.\n   - Q = [B, C]\n2. Dequeue B. Append to order: [A, B].\n   - Decrement in-degree(D) from 2 to 1.\n   - Q = [C]\n3. Dequeue C. Append to order: [A, B, C].\n   - Decrement in-degree(D) from 1 to 0. Enqueue D.\n   - Q = [D]\n4. Dequeue D. Append to order: [A, B, C, D].\n   - Decrement in-degree(E) from 1 to 0. Enqueue E.\n   - Q = [E]\n5. Dequeue E. Append to order: [A, B, C, D, E].\n\nAll 5 vertices processed. If vertices processed < |V|, graph has a cycle.',
              keyStepsOrFormulas: ['Time Complexity: O(V + E)', 'Space Complexity: O(V) for in-degree array + queue'],
              commonMistakesToAvoid: 'Topological sort is only valid for DAGs. If the queue becomes empty before visiting all vertices, a cycle is present.'
            }
          }
        ]
      },
      {
        sectionId: 'sec-c-2023',
        sectionTitle: 'SECTION C: Comprehensive System & Data Structure Design (Answer Any 1 of 2)',
        sectionInstruction: 'Answer ANY ONE (1) question. (1 × 10 = 10 Marks)',
        maxMarks: 10,
        questions: [
          {
            id: 'p2-q5',
            questionNumber: 'Q5 (LRU Cache Design & Doubly Linked List Invariants)',
            prompt: 'Design a Least Recently Used (LRU) Cache data structure supporting get(key) and put(key, value) in strictly O(1) average time complexity.\n(a) Explain why a hash map alone or a doubly linked list alone is insufficient to satisfy O(1) for both operations. [3 Marks]\n(b) Provide the complete, clean C++ class implementation using an unordered_map and a custom Doubly Linked List with dummy Head and Tail sentinel nodes. [5 Marks]\n(c) Walk through an insertion sequence with capacity 2: put(1, 10), put(2, 20), get(1), put(3, 30), get(2). Show the cache state after each call. [2 Marks]',
            marks: 10,
            subMarksBreakdown: '3 Marks for data structure pairing rationale + 5 Marks for C++ class with sentinel nodes + 2 Marks for 5-step trace',
            bloomLevel: 'Evaluating',
            topic: 'Doubly Linked Lists & Hash Maps',
            markingScheme: [
              '3 Marks: Hash map provides O(1) lookup but cannot reorder in O(1). Linked list reorders in O(1) if node pointer is known, but search is O(N). Pairing them achieves both.',
              '5 Marks: Correct C++ class with dummy head and tail nodes, removeNode, addToHead, get(), and put() with capacity eviction.',
              '2 Marks: Correctly traces: get(2) returns -1 because key 2 was evicted when key 3 was inserted.'
            ],
            modelSolution: {
              summary: 'Pairing a Hash Map (O(1) lookup) with a Doubly Linked List (O(1) node detachment and insertion) achieves O(1) LRU caching.',
              detailedExplanation: 'PART (A): Architectural Rationale\n- Hash Map alone: Finding an element is O(1), but updating its recency or finding the oldest element takes O(N) linear scan.\n- Doubly Linked List alone: Moving a known node to the front is O(1), but searching for a key by value requires O(N) traversal.\nSolution: Store pairs in a Doubly Linked List and map keys to node pointers in `unordered_map<int, Node*>`.\n\nPART (B): Complete C++ Implementation\n```cpp\n#include <unordered_map>\nusing namespace std;\n\nclass LRUCache {\n    struct Node {\n        int key, val;\n        Node* prev;\n        Node* next;\n        Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}\n    };\n    \n    int capacity;\n    unordered_map<int, Node*> map;\n    Node* head;\n    Node* tail;\n    \n    void removeNode(Node* node) {\n        node->prev->next = node->next;\n        node->next->prev = node->prev;\n    }\n    \n    void addToHead(Node* node) {\n        node->next = head->next;\n        node->prev = head;\n        head->next->prev = node;\n        head->next = node;\n    }\n    \npublic:\n    LRUCache(int cap) : capacity(cap) {\n        head = new Node(0, 0);\n        tail = new Node(0, 0);\n        head->next = tail;\n        tail->prev = head;\n    }\n    \n    int get(int key) {\n        if (map.find(key) == map.end()) return -1;\n        Node* node = map[key];\n        removeNode(node);\n        addToHead(node); // Mark as most recently used\n        return node->val;\n    }\n    \n    void put(int key, int value) {\n        if (map.find(key) != map.end()) {\n            Node* node = map[key];\n            node->val = value;\n            removeNode(node);\n            addToHead(node);\n        } else {\n            if (map.size() >= capacity) {\n                Node* lru = tail->prev;\n                map.erase(lru->key);\n                removeNode(lru);\n                delete lru;\n            }\n            Node* newNode = new Node(key, value);\n            map[key] = newNode;\n            addToHead(newNode);\n        }\n    }\n};\n```\n\nPART (C): Trace for Capacity = 2\n1. put(1, 10): Cache = [1:10]\n2. put(2, 20): Cache = [2:20, 1:10]\n3. get(1): Returns 10. Key 1 moved to front: Cache = [1:10, 2:20]\n4. put(3, 30): Capacity exceeded! Key 2 (tail->prev) is evicted! Cache = [3:30, 1:10]\n5. get(2): Key 2 was evicted -> Returns -1!',
              keyStepsOrFormulas: [
                'Time: get() O(1), put() O(1)',
                'Space: O(capacity) for map and nodes'
              ],
              commonMistakesToAvoid: 'Not updating recency on a `get()` call. A `get()` is also an access and must move the node to the head.'
            }
          },
          {
            id: 'p2-q6',
            questionNumber: 'Q6 (External Memory B-Tree Operations & Disk Block I/O)',
            prompt: 'In database storage engines, secondary storage I/O is the primary bottleneck.\n(a) Explain why multi-way B-Trees are preferred over balanced binary trees (AVL / Red-Black) for indexing relational database tables on disk. [3 Marks]\n(b) For a B-Tree with order m = 100, page size 4096 bytes, and 1,000,000 indexed records, calculate the maximum disk seeks required to locate any record. [3 Marks]\n(c) Demonstrate the node splitting operation during insertion overflow. Draw the step-by-step split and promotion when inserting key 25 into a leaf node that is already full: [10, 20, 30, 40] in a B-Tree of order m = 4. [4 Marks]',
            marks: 10,
            subMarksBreakdown: '3 Marks for disk block I/O locality comparison + 3 Marks for height calculation + 4 Marks for node split and median promotion drawing',
            bloomLevel: 'Evaluating',
            topic: 'B-Trees & External Memory Storage',
            markingScheme: [
              '3 Marks: Disk block seek time is ~5-10ms. B-Trees match node size to disk block size (4KB). High branching factor (m=100-500) keeps tree height extremely low (2-3 levels), minimizing disk seeks.',
              '3 Marks: Max height h <= log_{ceil(m/2)} (N/2) + 1. For m=100, branching factor >= 50. Height <= log_50 (1,000,000) ≈ 3.5 -> at most 4 disk seeks.',
              '4 Marks: Correctly shows [10, 20, 25, 30, 40] overflow. Median key 25 is promoted to parent. Node splits into [10, 20] and [30, 40].'
            ],
            modelSolution: {
              summary: 'B-Trees optimize disk block I/O by matching node size to disk sectors (4KB), keeping height <= 3-4 for millions of records. Node overflow triggers median promotion.',
              detailedExplanation: 'PART (A): Why B-Trees for Disk Storage\nDisks read data in fixed sectors/blocks (typically 4KB or 8KB). A mechanical disk seek takes ~5-10ms. In an AVL tree with 1,000,000 nodes, height is ~20, requiring up to 20 random disk block reads (~200ms).\nA B-Tree sizes its nodes to fit exactly one disk page (e.g. 4096 bytes). With branching factor m = 100 to 500, height drops to 3. Only 3 disk seeks are required (~30ms), resulting in a 7x speedup.\n\nPART (B): Disk Seek Calculation\nOrder m = 100. Minimum branching factor B = ceil(m / 2) = 50.\nFor N = 1,000,000 records:\nHeight h <= log_{B} (N) = log_{50} (1,000,000) = ln(1,000,000) / ln(50) = 13.81 / 3.91 ≈ 3.53.\nTherefore, the tree height is at most 4 levels. With the root node cached in RAM, at most 3 physical disk seeks are required to locate any record among 1 million entries.\n\nPART (C): Insertion Overflow & Split Demonstration\nInitial full leaf node (m = 4, max keys = 3): [10, 20, 30, 40]\nInsert key 25:\n1. Insert into sorted position: [10, 20, 25, 30, 40] (5 keys -> Overflow!)\n2. Find median key: Index ceil(5/2) - 1 = Index 2 -> Key 25.\n3. Split node into two halves:\n   - Left child: [10, 20]\n   - Right child: [30, 40]\n4. Promote median key 25 up to parent node.\nIf parent is full, split cascades upward; if root splits, tree height increases by 1.',
              keyStepsOrFormulas: [
                'Branching factor: m = 100',
                'Max Disk Seeks: h <= log_{m/2}(N) <= 4',
                'Median promotion: key 25 promoted to parent'
              ],
              commonMistakesToAvoid: 'In standard B-Trees, the promoted median key is removed from the leaf. In B+ Trees, the promoted key remains in the leaf. Be precise.'
            }
          }
        ]
      }
    ]
  }
];
