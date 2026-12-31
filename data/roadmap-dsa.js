// Focusly — DSA Roadmap, concept registry and A2Z concept map (pure data, no functions/DOM/network).
// Schemas per docs/DATA-CONTRACT.md sections 1-3. Video IDs are verified (Kunal Kushwaha list from the
// contract; Striver videos come from the official data/a2z.js sheet's own video fields, oEmbed-checked).
window.FOCUSLY_ROADMAPS = window.FOCUSLY_ROADMAPS || {};
window.FOCUSLY_ROADMAPS.dsa = {
  id: 'dsa',
  title: 'Java DSA Roadmap',
  tagline: 'Nineteen phases that take you from your first Java line to graphs, DP and advanced algorithms — every concept mapped to the Striver A2Z sheet.',
  phases: [
    {
      id: 'phase-1',
      number: 1,
      title: 'Java Foundations',
      summary: 'Set up Java, learn how programs think, and build the control-flow and complexity instincts every DSA problem assumes. You finish able to write, trace, debug and measure small Java programs with confidence.',
      topics: [
        { id: 'p1-t1', title: 'Introduction to Programming & Computational Thinking', blurb: 'What a program is, how memory and execution work, and the mindset that makes DSA feel language-independent.', conceptId: 'programming-fundamentals' },
        { id: 'p1-t2', title: 'Flowcharts, Pseudocode & Dry Runs', blurb: 'Plan before you code: express logic as flowcharts and pseudocode, then dry-run it to catch bugs early.', conceptId: 'programming-fundamentals' },
        { id: 'p1-t3', title: 'Java Setup, Architecture & First Program', blurb: 'Install the JDK, understand JVM bytecode at a high level, and compile and run your first Java file.', conceptId: 'java-first-program' },
        { id: 'p1-t4', title: 'Datatypes, Input/Output & Debugging', blurb: 'Primitives, casting, scanner input and print output — plus the debugging habits that save hours later.', conceptId: 'java-first-program' },
        { id: 'p1-t5', title: 'Conditionals & Loops', blurb: 'if/else, ternary and every loop shape you will reuse in interviews: for, while, nested and infinite-until-break.', conceptId: 'control-flow-loops' },
        { id: 'p1-t6', title: 'Switch Statements & Nested Cases', blurb: 'Clean multi-branch logic with switch, fall-through rules, and when an if-chain is still the better tool.', conceptId: 'control-flow-loops' },
        { id: 'p1-t7', title: 'Functions & Methods', blurb: 'Parameters, return values, overloading and scope — the building block for every recursive solution later.', conceptId: 'functions-and-methods' },
        { id: 'p1-t8', title: 'Pattern Printing with Nested Loops', blurb: 'Classic star and number patterns that train nested-loop control before real array problems begin.', conceptId: 'pattern-printing' },
        { id: 'p1-t9', title: 'Time & Space Complexity', blurb: 'Big-O, best/worst case and auxiliary space so you can compare solutions instead of guessing which is faster.', conceptId: 'time-space-complexity' },
        { id: 'p1-t10', title: 'Java Collections Framework', blurb: 'ArrayList, HashMap, HashSet and LinkedList at a glance: what to reach for and the complexity you get.', conceptId: 'java-collections' }
      ]
    },
    {
      id: 'phase-2',
      number: 2,
      title: 'Basic Mathematics',
      summary: 'Numbers are the raw material of DSA: digit tricks, divisibility, primes and factorials hide inside array, string and DP problems. This phase builds the number sense that lets you spot a closed form instead of writing brute force.',
      topics: [
        { id: 'p2-t1', title: 'Digits, Reverse & Palindrome Numbers', blurb: 'Extract digits with modulo and division to reverse numbers, check palindromes and find largest digits.', conceptId: 'digit-manipulation' },
        { id: 'p2-t2', title: 'GCD, LCM & Divisors', blurb: 'Euclid’s algorithm, the GCD–LCM identity, and enumerating divisors in O(√n) — used constantly in reductions.', conceptId: 'gcd-lcm-divisors' },
        { id: 'p2-t3', title: 'Prime Testing & Factorisation', blurb: 'Trial division up to √n, why it works, and splitting a number into its prime factors efficiently.', conceptId: 'primality-and-sieve' },
        { id: 'p2-t4', title: 'Sieve of Eratosthenes', blurb: 'Mark composites in O(n log log n) to answer prime-counting queries and range questions fast.', conceptId: 'primality-and-sieve' },
        { id: 'p2-t5', title: 'Factorial, Powers & Modular Arithmetic', blurb: 'Factorials, fast exponentiation and mod rules — the arithmetic behind combinatorics and counting DP.', conceptId: 'factorial-and-power' },
        { id: 'p2-t6', title: 'Special Numbers: Armstrong, Perfect & Drills', blurb: 'Armstrong and perfect numbers as digit-sum practice, plus mixed number drills to lock the patterns in.', conceptId: 'digit-manipulation' }
      ]
    },
    {
      id: 'phase-3',
      number: 3,
      title: 'Arrays',
      summary: 'Arrays are the workhorse of interviews: contiguous memory, O(1) indexing and cache-friendly scans. Master traversal, two pointers, prefix sums and matrix moves here, because nearly every later phase builds on them.',
      topics: [
        { id: 'p3-t1', title: 'Arrays & ArrayList in Java', blurb: 'Declaration, indexing, static arrays vs ArrayList, and how contiguous storage shapes your algorithms.', conceptId: 'array-traversal' },
        { id: 'p3-t2', title: 'Linear Search', blurb: 'Scan every element, track the best candidate, and know exactly when linear search is already optimal.', conceptId: 'array-traversal' },
        { id: 'p3-t3', title: 'Traversal Drills: Sum, Max & Sorted Check', blurb: 'One-pass accumulators for sum, largest, second largest and sorted-check questions — the interview warm-up.', conceptId: 'array-traversal' },
        { id: 'p3-t4', title: 'Reversal & Rotation', blurb: 'Reverse whole arrays and rotate by K in place using segment or reversal tricks instead of extra arrays.', conceptId: 'array-manipulation' },
        { id: 'p3-t5', title: 'Two Pointer Technique', blurb: 'Two indices moving toward a goal: pair sums, triple sums and in-place edits in linear time.', conceptId: 'two-pointer' },
        { id: 'p3-t6', title: 'In-Place Manipulation', blurb: 'Move zeroes, drop duplicates from sorted input and find the missing number without extra space.', conceptId: 'array-manipulation' },
        { id: 'p3-t7', title: 'Union & Intersection of Sorted Arrays', blurb: 'Merge-style pointer walks that count distinct shared elements without hashing the whole input.', conceptId: 'two-pointer' },
        { id: 'p3-t8', title: 'Prefix Sums & Subarray Sums', blurb: 'Precompute running sums so any range or subarray total becomes a single subtraction.', conceptId: 'prefix-sums' },
        { id: 'p3-t9', title: "Kadane's Algorithm", blurb: 'Track the best subarray ending here to get maximum subarray sum in one linear pass.', conceptId: 'kadane-algorithm' },
        { id: 'p3-t10', title: 'Matrix Patterns: Spiral, Rotate, Set Zeroes', blurb: 'Boundary walking, layer-by-layer rotation and marker rows for classic 2D array rewrites.', conceptId: 'matrix-operations' },
        { id: 'p3-t11', title: 'Majority Element & Leaders', blurb: 'Boyer–Moore voting and right-to-left scans that find dominant and suffix-max elements in O(n).', conceptId: 'array-traversal' },
        { id: 'p3-t12', title: "Pascal's Triangle & Combinatorics on Arrays", blurb: 'Build rows from binomial coefficients and reuse the pattern for many counting questions.', conceptId: 'factorial-and-power' }
      ]
    },
    {
      id: 'phase-4',
      number: 4,
      title: 'Binary Search',
      summary: 'Binary search is divide and conquer over a monotonic answer: halve the space until one candidate remains. Learn the bounds template first, then apply it to rotated arrays, 2D matrices and "search on answer" puzzles.',
      topics: [
        { id: 'p4-t1', title: 'Binary Search Foundations', blurb: 'The mid calculation, loop invariants and off-by-one discipline that make the template reliable.', conceptId: 'binary-search' },
        { id: 'p4-t2', title: 'Lower/Upper Bound & Occurrences', blurb: 'Find the first and last index of a value, count occurrences and locate insertion positions.', conceptId: 'binary-search-bounds' },
        { id: 'p4-t3', title: 'Rotated Sorted Arrays', blurb: 'Search, find minimum and count rotations in a rotated array by testing which half stays sorted.', conceptId: 'binary-search' },
        { id: 'p4-t4', title: 'Binary Search on Answers', blurb: 'When the answer is a number, binary search it: square roots, Koko bananas and minimum divisors.', conceptId: 'binary-search-on-answer' },
        { id: 'p4-t5', title: 'Allocation Problems', blurb: 'Books, cows, ships and painters: check feasibility of a candidate limit, then shrink or grow it.', conceptId: 'binary-search-on-answer' },
        { id: 'p4-t6', title: 'Peak, Single & Occurrence Variants', blurb: 'Odd-one-out, peak element and boundary variants that test your loop-invariant reasoning.', conceptId: 'binary-search-bounds' },
        { id: 'p4-t7', title: 'Median & Kth Element of Two Sorted Arrays', blurb: 'Partition-based binary search that runs in O(log(min(m,n))) instead of merging both arrays.', conceptId: 'binary-search-bounds' },
        { id: 'p4-t8', title: '2D Matrix Search', blurb: 'Binary search across rows, columns and flattened matrices: row with max ones, peak II and median.', conceptId: 'matrix-binary-search' }
      ]
    },
    {
      id: 'phase-5',
      number: 5,
      title: 'Strings',
      summary: 'Strings are arrays of characters with their own tricks: immutable text, builders, frequency maps and window scans. This phase covers manipulation, palindrome logic, parsing and the sliding window patterns that dominate string interviews.',
      topics: [
        { id: 'p5-t1', title: 'Strings & StringBuilder in Java', blurb: 'Immutability, char arrays and why StringBuilder exists — plus safe ways to build and compare text.', conceptId: 'string-manipulation' },
        { id: 'p5-t2', title: 'String Manipulation Drills', blurb: 'Reverse, rotate, check anagrams and isomorphic pairs, and find longest common prefixes.', conceptId: 'string-manipulation' },
        { id: 'p5-t3', title: 'Palindrome Problems', blurb: 'Two-pointer validation, expand-around-centre and the longest palindromic substring family.', conceptId: 'string-manipulation' },
        { id: 'p5-t4', title: 'String Conversions & Parsing', blurb: 'Roman numerals, atoi-style parsing and count-and-say: convert text to numbers safely and back.', conceptId: 'string-manipulation' },
        { id: 'p5-t5', title: 'Character Frequency & Sorting by Frequency', blurb: 'Count characters with arrays or maps, then order them — the base skill for anagram and encoding checks.', conceptId: 'frequency-counting' },
        { id: 'p5-t6', title: 'Sliding Window on Strings', blurb: 'Grow and shrink a window to keep it valid: longest substring without repeats and its close cousins.', conceptId: 'sliding-window' },
        { id: 'p5-t7', title: 'Counting Substrings with Constraints', blurb: 'Count windows containing all required characters, at most K distinct, or matching a frequency target.', conceptId: 'sliding-window' }
      ]
    },
    {
      id: 'phase-6',
      number: 6,
      title: 'Recursion & Backtracking',
      summary: 'Recursion lets a problem be solved by smaller copies of itself; backtracking adds the "undo a bad choice" step. These two ideas power subsets, permutations, mazes and constraint puzzles — and they are the mental bridge to dynamic programming.',
      topics: [
        { id: 'p6-t1', title: 'Recursion Foundations & Base Cases', blurb: 'Call stacks, base cases and the two questions every recursive solution must answer first.', conceptId: 'recursion-basics' },
        { id: 'p6-t2', title: 'Recursion on Arrays & Numbers', blurb: 'Sum, reverse and sorted-check arrays recursively, plus factorial, Fibonacci and digit sums.', conceptId: 'recursion-basics' },
        { id: 'p6-t3', title: 'Subsets, Subsequences & Power Set', blurb: 'Pick or skip each element to enumerate every subsequence — the template behind dozens of problems.', conceptId: 'subsequence-patterns' },
        { id: 'p6-t4', title: 'Permutations', blurb: 'Swap-based and used-array approaches that generate all orderings without duplicates.', conceptId: 'subsequence-patterns' },
        { id: 'p6-t5', title: 'Backtracking Template & Maze Problems', blurb: 'Choose, explore, un-choose: the four-step skeleton for mazes, paths and grids.', conceptId: 'backtracking' },
        { id: 'p6-t6', title: 'Combination Sum & Subset Interviews', blurb: 'Reuse-one, skip-duplicates and bounded picking to solve the classic combination family.', conceptId: 'backtracking' },
        { id: 'p6-t7', title: 'Constraint Puzzles: N-Queens, Sudoku, Word Search', blurb: 'Prune early, validate fast: backtracking under hard constraints on boards and words.', conceptId: 'backtracking' }
      ]
    },
    {
      id: 'phase-7',
      number: 7,
      title: 'Sorting',
      summary: 'Sorting turns chaos into order and unlocks greedy and two-pointer solutions. Learn the simple O(n²) sorts for intuition, the O(n log n) workhorses for interviews, and the linear-time specials for integer keys.',
      topics: [
        { id: 'p7-t1', title: 'Bubble & Selection Sort', blurb: 'The two intuitive O(n²) sorts: swapping adjacent out-of-order pairs versus selecting the minimum.', conceptId: 'basic-comparison-sorts' },
        { id: 'p7-t2', title: 'Insertion Sort & Recursive Variants', blurb: 'Build a sorted prefix one element at a time — near-linear on nearly-sorted input, and easy to recurse.', conceptId: 'basic-comparison-sorts' },
        { id: 'p7-t3', title: 'Merge Sort', blurb: 'Divide, sort halves and merge: guaranteed O(n log n), stable, and the pattern behind many follow-ups.', conceptId: 'merge-sort' },
        { id: 'p7-t4', title: 'Quick Sort & Partitioning', blurb: 'Pivot partitioning for average O(n log n) and the in-place technique reused across interview problems.', conceptId: 'quick-sort' },
        { id: 'p7-t5', title: 'Dutch National Flag (0-1-2 Sort)', blurb: 'Three-way partitioning that sorts an array of three values in a single pass with three pointers.', conceptId: 'quick-sort' },
        { id: 'p7-t6', title: 'Cycle Sort & In-Place Tricks', blurb: 'Write each value straight to its correct index — minimal writes, and a lens on index-based problems.', conceptId: 'cycle-sort' },
        { id: 'p7-t7', title: 'Counting & Radix Sort', blurb: 'Linear sorts for small integer ranges: count frequencies, then digit-by-digit bucket passes.', conceptId: 'sorting-algorithms' },
        { id: 'p7-t8', title: 'Choosing a Sort: Stability & Complexity', blurb: 'Compare sorts by time, space and stability so you can justify your choice in an interview.', conceptId: 'sorting-algorithms' }
      ]
    },
    {
      id: 'phase-8',
      number: 8,
      title: 'Linked Lists',
      summary: 'Linked lists trade random access for cheap rewrites through pointer rewiring. They isolate one core interview skill: visualising pointer moves safely, including the fast–slow tricks that solve loops, middles and intersections.',
      topics: [
        { id: 'p8-t1', title: 'Singly Linked List: Structure & Traversal', blurb: 'Nodes, head references and walking a list iteratively without losing the rest of the chain.', conceptId: 'linked-lists' },
        { id: 'p8-t2', title: 'Insertion, Deletion & Length', blurb: 'Add or remove nodes at the head, tail, Kth position or before a value, and measure list length.', conceptId: 'linked-lists' },
        { id: 'p8-t3', title: 'Doubly Linked Lists', blurb: 'Prev pointers give O(1) deletion and reverse walks — plus building a DLL from an array.', conceptId: 'linked-lists' },
        { id: 'p8-t4', title: 'Reversal, Rotation & Groups of K', blurb: 'Iterative and recursive reversal, then rotate lists and reverse them in chunks of K.', conceptId: 'linked-lists' },
        { id: 'p8-t5', title: 'Fast & Slow Pointers: Middle, Loops & Palindrome', blurb: 'Tortoise and hare find the middle, detect loops and split lists for palindrome checks.', conceptId: 'fast-slow-pointers' },
        { id: 'p8-t6', title: 'Intersection Point of Two Lists', blurb: 'Align two lists of different lengths so the walk meets exactly at the shared node.', conceptId: 'fast-slow-pointers' },
        { id: 'p8-t7', title: 'Merge, Add, Sort & Clone Lists', blurb: 'Merge sorted lists, add digit-reversed numbers, sort via merge sort and clone random pointers.', conceptId: 'linked-list-merging' }
      ]
    },
    {
      id: 'phase-9',
      number: 9,
      title: 'Bit Manipulation',
      summary: 'Bits give O(1) answers to questions that look like they need arrays or sets. Learn the number systems and operators once, then reuse a small set of masks and XOR tricks across dozens of problems.',
      topics: [
        { id: 'p9-t1', title: 'Number Systems & Binary Representation', blurb: 'Binary, hex, two’s complement and how negative numbers are stored and compared.', conceptId: 'bitwise-operators' },
        { id: 'p9-t2', title: 'Bitwise Operators & Masks', blurb: 'AND, OR, XOR, NOT and shifts — plus building a mask to isolate any field you care about.', conceptId: 'bitwise-operators' },
        { id: 'p9-t3', title: 'Bit Tests: i-th Bit, Odd/Even, Power of Two', blurb: 'Test and set single bits with masks, check parity instantly and recognise powers of two.', conceptId: 'bit-checks' },
        { id: 'p9-t4', title: 'Set Bit Counting & Bit Tricks', blurb: 'Count 1s with Brian Kernighan’s trick and solve swap, rightmost-unset and flip questions.', conceptId: 'bit-checks' },
        { id: 'p9-t5', title: 'XOR Patterns: Single Numbers & Range XOR', blurb: 'XOR cancels pairs: find the lone element, deduce missing numbers and XOR whole ranges.', conceptId: 'bit-checks' },
        { id: 'p9-t6', title: 'Bitmasking for Subsets', blurb: 'Encode any subset as an integer from 0 to 2ⁿ−1 and iterate them in a tight loop.', conceptId: 'bitmasking-subsets' },
        { id: 'p9-t7', title: 'Shifts, Division & Flips via Bits', blurb: 'Multiply, divide and count differing bits with shifts and XOR instead of arithmetic operators.', conceptId: 'bitwise-operators' }
      ]
    },
    {
      id: 'phase-10',
      number: 10,
      title: 'Stacks & Queues',
      summary: 'Stacks are last-in-first-out and queues first-in-first-out — tiny structures with huge leverage. Expect expression parsing, monotonic stacks, parentheses and cache design questions in nearly every interview.',
      topics: [
        { id: 'p10-t1', title: 'Stack & Queue Fundamentals', blurb: 'LIFO vs FIFO, the operations you may perform, and where each structure naturally fits.', conceptId: 'stacks-and-queues' },
        { id: 'p10-t2', title: 'Implementations & Structure Conversions', blurb: 'Build stacks and queues from arrays or linked lists, and simulate each using the other.', conceptId: 'stacks-and-queues' },
        { id: 'p10-t3', title: 'Monotonic Stack: Next Greater & Smaller', blurb: 'Maintain an increasing or decreasing stack to answer next-greater, next-smaller and span questions.', conceptId: 'monotonic-stack' },
        { id: 'p10-t4', title: 'Infix, Prefix & Postfix Expressions', blurb: 'Convert between notation forms and evaluate expressions with precedence-aware stacks.', conceptId: 'expression-conversions' },
        { id: 'p10-t5', title: 'Balanced Parentheses', blurb: 'Match brackets of every type with a stack, and count minimum reversals for near-balanced text.', conceptId: 'parentheses-validation' },
        { id: 'p10-t6', title: 'Queue Variants: Circular Queues & Deques', blurb: 'Ring buffers for fixed capacity and double-ended queues for fast both-side insertion.', conceptId: 'stacks-and-queues' },
        { id: 'p10-t7', title: 'Sliding Window Maximum with Deque', blurb: 'Keep a decreasing deque of candidates so every window reports its maximum in O(1).', conceptId: 'monotonic-stack' },
        { id: 'p10-t8', title: 'Geometric Stack Problems: Rainwater & Histogram', blurb: 'Use bounded neighbours to trap water, and compute largest rectangles in O(n).', conceptId: 'monotonic-stack' },
        { id: 'p10-t9', title: 'LRU & LFU Cache Design', blurb: 'Combine a hash map with list ordering to evict the least recent or least frequent entries fast.', conceptId: 'stacks-and-queues' }
      ]
    },
    {
      id: 'phase-11',
      number: 11,
      title: 'Greedy',
      summary: 'Greedy algorithms commit to the locally best choice and prove it never hurts globally. The skill is recognising when that proof holds — sorting by an endpoint, by gain, or scanning from both sides.',
      topics: [
        { id: 'p11-t1', title: 'Greedy Foundations: Local Choice & Proof', blurb: 'How to spot a greedy choice, and the exchange argument that certifies it produces the optimum.', conceptId: 'greedy-choice-patterns' },
        { id: 'p11-t2', title: 'Fractional Knapsack & Activity Choice', blurb: 'Take items by value-to-weight ratio, or keep the earliest finisher, to maximise value or count.', conceptId: 'greedy-choice-patterns' },
        { id: 'p11-t3', title: 'Jump Game Patterns', blurb: 'Track the farthest reachable index to decide reachability and the minimum number of jumps.', conceptId: 'jump-game-greedy' },
        { id: 'p11-t4', title: 'Interval Scheduling: Meetings & Platforms', blurb: 'Sort by end time or start time to pack meetings, count platforms and remove overlaps.', conceptId: 'interval-scheduling' },
        { id: 'p11-t5', title: 'Merge & Remove Intervals', blurb: 'Sort by start, then merge overlapping ranges or delete the minimum to make them disjoint.', conceptId: 'interval-scheduling' },
        { id: 'p11-t6', title: 'Job Sequencing & Scheduling Greeds', blurb: 'Schedule jobs before deadlines by profit, or order short tasks first to cut average waiting time.', conceptId: 'greedy-choice-patterns' },
        { id: 'p11-t7', title: 'Candy & Two-Direction Greeds', blurb: 'Satisfy constraints from left to right, then right to left — the two-pass trick for rating problems.', conceptId: 'two-pass-greedy' },
        { id: 'p11-t8', title: 'Huffman Coding & Compression', blurb: 'Repeatedly merge the two rarest symbols with a min-heap to build optimal prefix codes.', conceptId: 'huffman-coding' }
      ]
    },
    {
      id: 'phase-12',
      number: 12,
      title: 'Binary Trees',
      summary: 'Trees combine recursion with hierarchy: every subtree is a smaller instance of the same problem. Learn traversals deeply first, because views, metrics, construction and LCA questions all reuse them.',
      topics: [
        { id: 'p12-t1', title: 'Tree Terminology & Node Structure', blurb: 'Roots, leaves, depth and height, plus the recursive Node class every tree solution starts from.', conceptId: 'binary-trees' },
        { id: 'p12-t2', title: 'Traversals: Pre/In/Post & Level Order', blurb: 'Recursive and iterative DFS orders plus BFS by levels — the vocabulary of every tree question.', conceptId: 'tree-traversals' },
        { id: 'p12-t3', title: 'Views, Boundary & Zig-Zag Traversals', blurb: 'Left, right, top and bottom views, boundary walks and spiral output using ordered traversal data.', conceptId: 'tree-traversals' },
        { id: 'p12-t4', title: 'Height, Balance & Tree Checks', blurb: 'Compute depth in O(n), detect imbalance and verify identity or symmetry in one recursion.', conceptId: 'tree-metrics' },
        { id: 'p12-t5', title: 'Diameter, Path Sums & Width', blurb: 'Return per-subtree stats upward to answer diameter, maximum path sum and level widths.', conceptId: 'tree-metrics' },
        { id: 'p12-t6', title: 'Construct Trees from Traversals', blurb: 'Rebuild unique trees from preorder/inorder or postorder/inorder, and serialise for later restore.', conceptId: 'tree-construction' },
        { id: 'p12-t7', title: 'LCA, Distance-K & Burning Tree', blurb: 'Find lowest common ancestors, node distances and burn times with parent maps or returning heights.', conceptId: 'tree-metrics' },
        { id: 'p12-t8', title: 'Morris Traversal (Constant Space)', blurb: 'Thread temporary right pointers to traverse a tree in O(1) extra space without a stack.', conceptId: 'tree-traversals' }
      ]
    },
    {
      id: 'phase-13',
      number: 13,
      title: 'Binary Search Trees',
      summary: 'A BST stores keys so that inorder traversal is sorted, giving O(log n) search when balanced. Exploit that ordering for floor/ceil, kth-smallest and validation questions, then learn why balancing matters.',
      topics: [
        { id: 'p13-t1', title: 'BST Properties & Search', blurb: 'The ordering invariant, recursive and iterative search, and floor, ceil, min and max lookups.', conceptId: 'binary-search-trees' },
        { id: 'p13-t2', title: 'Insert & Delete', blurb: 'Add nodes by comparison and delete with the two-children swap that keeps the invariant intact.', conceptId: 'binary-search-trees' },
        { id: 'p13-t3', title: 'Validate BST & Fix Swapped Nodes', blurb: 'Check bounds, not just local comparisons, and repair a BST where two nodes were swapped.', conceptId: 'bst-validation' },
        { id: 'p13-t4', title: 'Kth Smallest/Largest & BST Iterator', blurb: 'Inorder walks to find ranks on demand and implement a lazy iterator over sorted entries.', conceptId: 'bst-queries' },
        { id: 'p13-t5', title: 'LCA & Successor/Predecessor in BST', blurb: 'Use the ordering to find ancestors, inorder successors and predecessors without extra storage.', conceptId: 'bst-queries' },
        { id: 'p13-t6', title: 'Construct BST from Preorder & Largest BST', blurb: 'Build a valid BST from traversals and count the largest BST hidden inside a binary tree.', conceptId: 'bst-construction' },
        { id: 'p13-t7', title: 'AVL & Self-Balancing Trees', blurb: 'Rotations that keep height logarithmic so BST operations never degrade to a linked list.', conceptId: 'balanced-bst' }
      ]
    },
    {
      id: 'phase-14',
      number: 14,
      title: 'Heaps',
      summary: 'A heap gives O(1) access to the smallest or largest element and O(log n) updates — exactly what priority-queue problems need. Master heapify first, then recognise top-k, k-way merge and scheduling questions on sight.',
      topics: [
        { id: 'p14-t1', title: 'Heap Theory & Priority Queues', blurb: 'The complete-binary-tree shape, array indexing and Java’s PriorityQueue ordering rules.', conceptId: 'heaps' },
        { id: 'p14-t2', title: 'Heapify, Build Heap & Heap Sort', blurb: 'Sift-down a whole array in O(n), then sort by repeatedly extracting the root.', conceptId: 'heaps' },
        { id: 'p14-t3', title: 'Top-K & Kth Largest/Smallest', blurb: 'Keep a heap of size K so each candidate is judged in O(log K) instead of a full sort.', conceptId: 'top-k-problems' },
        { id: 'p14-t4', title: 'K-Way Merge & K-Sorted Inputs', blurb: 'Merge K sorted lists or arrays by pushing heads into one heap and always popping the smallest.', conceptId: 'heap-applications' },
        { id: 'p14-t5', title: 'Scheduling & Cost Problems', blurb: 'Task schedulers, hand-of-straights and stick-merging all repeatedly consume the cheapest option.', conceptId: 'heap-applications' },
        { id: 'p14-t6', title: 'Median from Data Stream & Top-K Frequent', blurb: 'Balance two heaps for running medians, or pair frequency maps with a heap for top-k counts.', conceptId: 'top-k-problems' }
      ]
    },
    {
      id: 'phase-15',
      number: 15,
      title: 'Hashing',
      summary: 'Hashing converts lookup questions into O(1) average-time map and set operations. Beyond counting, the real power is storing prefix state — sums, xors and frequencies — so you can query the past instantly.',
      topics: [
        { id: 'p15-t1', title: 'Hash Maps & Hash Sets in Java', blurb: 'HashMap vs HashSet, keys and collisions, and choosing them over nested loops the moment you can.', conceptId: 'hashing' },
        { id: 'p15-t2', title: 'Frequency Counting Patterns', blurb: 'Count occurrences once, then answer highest-occurring, majority-adjacent and anagram questions.', conceptId: 'frequency-counting' },
        { id: 'p15-t3', title: 'Set Lookups: Consecutive Sequences & Pairs', blurb: 'Membership tests that find longest consecutive runs, two-sum partners and duplicate pairs.', conceptId: 'set-based-lookups' },
        { id: 'p15-t4', title: 'Prefix Sums with Maps: Sum K & XOR K', blurb: 'Store seen prefixes so any earlier subarray with the current target becomes a single map lookup.', conceptId: 'prefix-sums' },
        { id: 'p15-t5', title: 'Hashing Complexity & Choosing Structures', blurb: 'Average vs worst case, load factors, and when an array beats a map despite the same big-O.', conceptId: 'hashing' }
      ]
    },
    {
      id: 'phase-16',
      number: 16,
      title: 'Graphs',
      summary: 'Graphs model any relationship: networks, dependencies, grids and words. You need representation, traversals and one strong toolkit — cycles, topological order, shortest paths, disjoint sets — to unlock the whole A2Z graph section.',
      topics: [
        { id: 'p16-t1', title: 'Graph Representation', blurb: 'Adjacency lists vs matrices, directed vs weighted edges, and building them from input.', conceptId: 'graphs' },
        { id: 'p16-t2', title: 'BFS & DFS Traversals', blurb: 'Queue-based level order and stack/recursive depth-first walks, plus visited bookkeeping.', conceptId: 'graph-traversals' },
        { id: 'p16-t3', title: 'Connected Components & Flood Fill', blurb: 'Count provinces and islands, flood-fill regions and flip enclosed areas on grid graphs.', conceptId: 'grid-graph-problems' },
        { id: 'p16-t4', title: 'Multi-Source BFS & Grid Distances', blurb: 'Start many sources at once to rot oranges and compute nearest-one distances in O(n·m).', conceptId: 'grid-graph-problems' },
        { id: 'p16-t5', title: 'Cycle Detection', blurb: 'Parent-aware DFS for undirected graphs and recursion-stack checks for directed ones.', conceptId: 'graph-cycles' },
        { id: 'p16-t6', title: 'Bipartite Checking', blurb: 'Two-colour a graph with BFS or DFS; a same-coloured edge is exactly the contradiction you seek.', conceptId: 'graph-cycles' },
        { id: 'p16-t7', title: 'Topological Sort & Scheduling', blurb: 'Kahn’s BFS and DFS ordering for DAGs — the backbone of course schedules and alien dictionaries.', conceptId: 'topological-sort' },
        { id: 'p16-t8', title: "Dijkstra's Algorithm", blurb: 'Greedy shortest paths with a priority queue, plus printing the actual path and K-stop variants.', conceptId: 'shortest-path-algorithms' },
        { id: 'p16-t9', title: 'Bellman-Ford & Floyd-Warshall', blurb: 'Handle negative weights and compute all-pairs distances with relaxations or a DP table.', conceptId: 'shortest-path-algorithms' },
        { id: 'p16-t10', title: 'Word Ladder & Implicit Graphs', blurb: 'Treat words or states as nodes and legal edits as edges, then run plain BFS over them.', conceptId: 'graph-traversals' },
        { id: 'p16-t11', title: 'Disjoint Set (Union-Find)', blurb: 'Union by rank/size with path compression to merge components and query them in near O(1).', conceptId: 'disjoint-set' },
        { id: 'p16-t12', title: 'Minimum Spanning Trees', blurb: 'Kruskal with disjoint sets and Prim with a heap to connect all vertices at minimum cost.', conceptId: 'minimum-spanning-tree' },
        { id: 'p16-t13', title: 'DSU Applications', blurb: 'Network connectivity, accounts merge, dynamic islands and most-stones removal via unions.', conceptId: 'disjoint-set' },
        { id: 'p16-t14', title: 'SCC, Bridges & Articulation Points', blurb: 'Kosaraju’s two-pass SCCs and low-link DFS for bridges and critical vertices.', conceptId: 'graph-traversals' }
      ]
    },
    {
      id: 'phase-17',
      number: 17,
      title: 'Dynamic Programming',
      summary: 'DP caches overlapping recursion so exponential brute force becomes polynomial. Learn to define the state, write the recurrence and only then optimise space — that order works for 1D, grids, subsequences, strings and trees alike.',
      topics: [
        { id: 'p17-t1', title: 'DP Foundations: Memoization & Tabulation', blurb: 'From recursion tree to memo to table: identify overlapping subproblems and count states.', conceptId: 'dynamic-programming' },
        { id: 'p17-t2', title: '1D DP: Stairs, Frog Jump', blurb: 'Linear recurrences where each state depends on a few previous ones — the simplest DP shape.', conceptId: 'dp-1d-basics' },
        { id: 'p17-t3', title: 'Non-Adjacent Sums & Robber Patterns', blurb: 'Choose or skip the current item while carrying the best of everything before it.', conceptId: 'dp-1d-basics' },
        { id: 'p17-t4', title: '2D State DP (Ninja Training)', blurb: 'Two-dimensional states with a "not the same as last" constraint across rows of choices.', conceptId: 'dp-on-grids' },
        { id: 'p17-t5', title: 'Grid Paths & Falling Sums', blurb: 'Unique paths, falling path sums and triangle DP — transitions from the valid neighbours only.', conceptId: 'dp-on-grids' },
        { id: 'p17-t6', title: 'Subset Sum & Partition', blurb: 'Reachability tables over items and targets, and the equal-partition and min-difference variants.', conceptId: 'dp-on-subsequences' },
        { id: 'p17-t7', title: 'Knapsack (0/1 & Unbounded)', blurb: 'Take or leave each item, or take it repeatedly — the template behind most counting and value DPs.', conceptId: 'knapsack-problems' },
        { id: 'p17-t8', title: 'Coin Change & Rod Cutting', blurb: 'Min coins, coin change II and rod cutting as unbounded knapsack over denominations.', conceptId: 'knapsack-problems' },
        { id: 'p17-t9', title: 'Longest Increasing Subsequence', blurb: 'O(n²) DP, patience-sorting O(n log n), and every LIS-flavoured follow-up question.', conceptId: 'lis-dp' },
        { id: 'p17-t10', title: 'LCS & Common Substrings', blurb: 'Two-pointer string tables for longest common subsequence, substring and supersequence answers.', conceptId: 'dp-on-strings' },
        { id: 'p17-t11', title: 'Edit Distance, Wildcards & Palindrome DP', blurb: 'Insert/delete/replace costs, wildcard matching and minimum insertions to make text palindromic.', conceptId: 'dp-on-strings' },
        { id: 'p17-t12', title: 'DP on Stocks', blurb: 'State machines with hold/not-hold and transaction counters across every buy-sell-stock variant.', conceptId: 'dp-on-stocks' },
        { id: 'p17-t13', title: 'MCM & Partition DP', blurb: 'Try every split point between i and j: matrix chain, burst balloons and cut-stick problems.', conceptId: 'mcm-dp' },
        { id: 'p17-t14', title: 'DP on Trees', blurb: 'Return best-in-subtree values upward to solve maximum path sum and similar tree DPs.', conceptId: 'dynamic-programming' }
      ]
    },
    {
      id: 'phase-18',
      number: 18,
      title: 'Tries',
      summary: 'A trie is a tree keyed by characters, giving prefix operations in time proportional to word length, not dictionary size. It solves autocomplete-style questions and, with bit nodes, maximum XOR queries too.',
      topics: [
        { id: 'p18-t1', title: 'Trie Fundamentals: Insert & Search', blurb: 'Node arrays for children and flags, with insert, search and startsWith in O(word length).', conceptId: 'tries' },
        { id: 'p18-t2', title: 'Prefix Queries & Lexicographic Tricks', blurb: 'Answer longest-word-with-all-prefixes and autocomplete questions by walking the trie.', conceptId: 'trie-prefix-queries' },
        { id: 'p18-t3', title: 'Counting Distinct Substrings', blurb: 'Insert every suffix and count nodes created — distinct substrings without a hash set.', conceptId: 'trie-substring-counting' },
        { id: 'p18-t4', title: 'Binary Trie for Maximum XOR', blurb: 'Store numbers as bit paths and greedily take the opposite bit to maximise XOR pairs.', conceptId: 'binary-trie-xor' },
        { id: 'p18-t5', title: 'Trie Design Variants & Memory Tradeoffs', blurb: 'Map-based vs array children, delete support, and when a trie beats a hash map.', conceptId: 'tries' }
      ]
    },
    {
      id: 'phase-19',
      number: 19,
      title: 'Advanced Topics',
      summary: 'The final phase covers algorithms that appear less often but decide hard interviews: linear-time pattern matching, range-query structures and bitmask DP. Each one repackages earlier ideas into a reusable superpower.',
      topics: [
        { id: 'p19-t1', title: 'Rolling Hash & Rabin-Karp', blurb: 'Hash windows of text so substring search runs in O(n) on average instead of O(n·m).', conceptId: 'string-matching-algorithms' },
        { id: 'p19-t2', title: 'KMP, LPS & Z-Algorithm', blurb: 'Build prefix-function and Z-array tables to skip re-comparisons and match in linear time.', conceptId: 'kmp-algorithm' },
        { id: 'p19-t3', title: 'Shortest Palindrome & Prefix-Suffix Tricks', blurb: 'Find the longest palindromic prefix using the same border tables that power KMP.', conceptId: 'string-matching-algorithms' },
        { id: 'p19-t4', title: 'Segment Trees', blurb: 'A binary tree over ranges that answers queries and applies updates in O(log n) each.', conceptId: 'range-query-structures' },
        { id: 'p19-t5', title: 'Square Root Decomposition & Mo’s Algorithm', blurb: 'Bucket ranges by √n blocks to answer offline queries with cheap add/remove moves.', conceptId: 'range-query-structures' },
        { id: 'p19-t6', title: 'Bitmask DP for Small Constraints', blurb: 'Encode subsets in state integers when n ≤ 20, for assignment, TSP-style and SOS recurrences.', conceptId: 'bitmask-dp' }
      ]
    }
  ]
};

window.FOCUSLY_CONCEPTS = {
  'problem-solving-patterns': {
    id: 'problem-solving-patterns',
    name: 'Problem-Solving Patterns & Interview Strategy',
    summary: 'A catch-all for mixed practice: recognise which tool a question wants before you write code. Always state the brute force first, name its bottleneck, then optimise one dimension — time, space or structure — at a time.',
    video: null,
    videoNote: 'No single verified video covers cross-topic interview strategy; study each phase lesson for the pattern it drills.'
  },
  'programming-fundamentals': {
    id: 'programming-fundamentals',
    name: 'Programming Fundamentals & Computational Thinking',
    summary: 'Before syntax, learn how a program actually runs: instructions, memory and the step-by-step trace that turns an idea into code. Dry-running small examples on paper builds the instinct that later lets you debug recursion without a debugger.',
    video: { videoId: 'wn49bJOYAZM', title: 'Introduction to Programming - Types of Languages, Memory Management', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '39 min', verified: true },
    videoNote: ''
  },
  'java-first-program': {
    id: 'java-first-program',
    name: 'Java Setup, First Program & Datatypes',
    summary: 'Get a file compiling, understand classes and main, then master the primitives and conversions that cause most beginner bugs. Input, output and systematic debugging belong to the same skill: making the machine tell you what it is doing.',
    video: { videoId: 'TAtrPoaJ7gc', title: 'First Java Program - Input/Output, Debugging and Datatypes', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 32 min', verified: true },
    videoNote: ''
  },
  'control-flow-loops': {
    id: 'control-flow-loops',
    name: 'Conditionals, Loops & Control Flow',
    summary: 'Branches and loops are how algorithms repeat work: every traversal, search and simulation is a loop with a stopping condition. Focus on loop bounds, update rules and nested-loop counts, since miscounting them causes most off-by-one errors.',
    video: { videoId: 'ldYLYRNaucM', title: 'Conditionals and Loops + Calculator Program', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 2 min', verified: true },
    videoNote: ''
  },
  'functions-and-methods': {
    id: 'functions-and-methods',
    name: 'Functions & Methods',
    summary: 'Functions carve problems into named, reusable pieces with clear inputs and outputs. Getting comfortable with parameters, return values and scope now makes recursion in Phase 6 feel like a natural extension rather than a leap.',
    video: { videoId: 'vvanI8NRlSI', title: 'Functions / Methods in Java', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 30 min', verified: true },
    videoNote: ''
  },
  'pattern-printing': {
    id: 'pattern-printing',
    name: 'Pattern Printing with Nested Loops',
    summary: 'Star and number patterns are pure loop control: decide how many rows, what changes each row, and where each character sits. Solving them fluently means nested loops stop being a source of bugs when array and matrix problems arrive.',
    video: { videoId: 'lsOOs5J8ycw', title: 'Solve Any Pattern Question With This Trick!', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '57 min', verified: true },
    videoNote: ''
  },
  'time-space-complexity': {
    id: 'time-space-complexity',
    name: 'Time & Space Complexity (Big-O)',
    summary: 'Big-O abstracts away machine details so you can compare solutions honestly: count how work grows with input size, not how many milliseconds a run took. Practise deriving the complexity of loops and recursions, because interviewers ask you to justify the optimisation you just made.',
    video: { videoId: 'mV3wrLBbuuE', title: 'Time and Space Complexity COMPLETE Tutorial - What is Big O?', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '2 hr 28 min', verified: true },
    videoNote: ''
  },
  'java-collections': {
    id: 'java-collections',
    name: 'Java Collections Framework',
    summary: 'ArrayList, HashMap, HashSet and LinkedList are the containers you will reach for in almost every solution. Learn what each one guarantees — ordering, uniqueness, access cost — so choosing the right structure becomes part of designing the algorithm.',
    video: { videoId: '9ogGan-R1pc', title: 'OOP 7 | Collections Framework, Vector Class, Enums in Java', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '27 min', verified: true },
    videoNote: ''
  },
  'digit-manipulation': {
    id: 'digit-manipulation',
    name: 'Digit & Number Manipulation',
    summary: 'Pull a number apart with modulo 10 and integer division to reverse it, test palindromes or extract its largest digit. These O(log10 n) routines recur inside easy warm-ups and inside harder problems that encode state as digits.',
    video: { videoId: 'lmSpZ0bjCyQ', title: 'Maths for Data Structures & Algorithms', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 55 min', verified: true },
    videoNote: ''
  },
  'gcd-lcm-divisors': {
    id: 'gcd-lcm-divisors',
    name: 'GCD, LCM & Divisor Tools',
    summary: "Euclid's algorithm reduces GCD to repeated remainder steps in O(log min(a,b)), and LCM follows from the product identity. Enumerating divisors up to the square root turns 'is this divisible' questions into efficient loops.",
    video: { videoId: 'lmSpZ0bjCyQ', title: 'Maths for Data Structures & Algorithms', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 55 min', verified: true },
    videoNote: ''
  },
  'primality-and-sieve': {
    id: 'primality-and-sieve',
    name: 'Primality Testing & Sieve of Eratosthenes',
    summary: 'Test a single number by trial division up to its square root, then upgrade to a sieve when you need primes in bulk. The sieve marks each composite once, yielding all primes up to N in near-linear time.',
    video: { videoId: 'g5Fuxn_AvSk', title: 'L6. Sieve of Eratosthenes | Maths Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'factorial-and-power': {
    id: 'factorial-and-power',
    name: 'Factorials, Fast Powers & Combinatorics',
    summary: "Factorials and binomial coefficients power counting problems, while repeated squaring computes a^n in O(log n) instead of O(n). Learn these once and Pascal's triangle, grid paths and modulo arithmetic all become straightforward.",
    video: { videoId: 'lmSpZ0bjCyQ', title: 'Maths for Data Structures & Algorithms', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 55 min', verified: true },
    videoNote: ''
  },
  'array-traversal': {
    id: 'array-traversal',
    name: 'Array Traversal, Linear Search & Scan Tricks',
    summary: 'A single pass with a running best candidate solves sums, maxima, sorted checks, leaders and majority votes. Master the one-loop skeleton — update state at each index — and most easy array questions become a ten-line variation.',
    video: { videoId: 'n60Dn0UsbEk', title: 'Introduction to Arrays and ArrayList in Java', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 46 min', verified: true },
    videoNote: ''
  },
  'array-manipulation': {
    id: 'array-manipulation',
    name: 'In-Place Array Manipulation & Rotation',
    summary: 'Rewrite an array inside itself using swaps, writes and a cursor, instead of allocating a copy. Reverse-a-segment tricks handle rotations, and careful index bookkeeping removes duplicates or moves zeroes without breaking order.',
    video: { videoId: 'wvcQg43_V8U', title: 'Rotate Array by K places | Union, Intersection of Sorted Arrays | Move Zeros to End | Arrays Part-2', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'two-pointer': {
    id: 'two-pointer',
    name: 'Two Pointer Technique',
    summary: 'Two indices moving under a rule — toward each other, or both only forward — turn pair and triple search into linear scans on sorted input. The invariant you maintain (sorted order, bounded sum, unique window) is what makes the pointers correct.',
    video: { videoId: 'DhFh8Kw7ymk', title: '3 Sum | Brute - Better - Optimal with Codes', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'prefix-sums': {
    id: 'prefix-sums',
    name: 'Prefix Sums & Subarray Sum Queries',
    summary: 'Precompute running totals so any range sum is two array lookups instead of a fresh scan. Combined with a hash map of seen prefixes, the same idea counts or locates subarrays with a target sum or XOR in one pass.',
    video: { videoId: 'frf7qxiN2qU', title: 'Longest Subarray with sum K | Brute - Better - Optimal | Generate Subarrays', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'kadane-algorithm': {
    id: 'kadane-algorithm',
    name: "Kadane's Algorithm (Maximum Subarray)",
    summary: 'Keep the best subarray ending at the current index: either extend the previous best or start fresh here. That single recurrence finds the maximum subarray sum in O(n) and reappears in stock and path problems.',
    video: { videoId: 'AHZpyENo7k4', title: "Kadane's Algorithm | Maximum Subarray Sum | Finding and Printing", creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'matrix-operations': {
    id: 'matrix-operations',
    name: 'Matrix Operations & 2D Traversal',
    summary: 'Treat a matrix as layered rings or explicit row/column indices to print spirally, rotate in place or mark zeroes. The skill is choosing a coordinate system — layer, diagonal or marker row — and sticking to it.',
    video: { videoId: 'Z0R2u6gd3GU', title: 'Rotate Matrix/Image by 90 Degrees | Brute - Optimal', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'binary-search': {
    id: 'binary-search',
    name: 'Binary Search Foundations',
    summary: 'On a sorted or monotonic space, discard half the candidates each step and finish in O(log n). Nail the loop condition and mid calculation once, and every variant — rotated arrays, first occurrence, search-on-answer — becomes a small edit.',
    video: { videoId: 'f6UU7V3szVw', title: 'Binary Search Algorithm - Theory + Code', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '58 min', verified: true },
    videoNote: ''
  },
  'binary-search-bounds': {
    id: 'binary-search-bounds',
    name: 'Binary Search Bounds & Variants',
    summary: 'Lower and upper bound locate the first index at or above a value, which then answers occurrence counts, insertion points, peaks and two-array medians. Learn the half-open boundary form and these variants stop needing separate templates.',
    video: { videoId: '6zhGS79oQ4k', title: 'BS-2. Implement Lower Bound and Upper Bound | Search Insert Position | Floor and Ceil', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'binary-search-on-answer': {
    id: 'binary-search-on-answer',
    name: 'Binary Search on Answers & Allocation',
    summary: 'When the answer is a number with a monotonic feasibility test, binary search the answer instead of computing it directly. Koko bananas, ship capacity and book allocation all reduce to: can we finish within limit X, yes or no.',
    video: { videoId: 'qyfekrNni90', title: 'BS-12. Koko Eating Bananas', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'matrix-binary-search': {
    id: 'matrix-binary-search',
    name: 'Binary Search on 2D Matrices',
    summary: 'Rows and columns can be sorted axes, so binary search works on a flattened index or on one dimension at a time. Row-with-max-ones, peak-in-matrix and matrix median all reduce to deciding which half still holds the answer.',
    video: { videoId: 'enI_KyGLYPo', title: 'Binary Search in 2D Arrays', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '59 min', verified: true },
    videoNote: ''
  },
  'string-manipulation': {
    id: 'string-manipulation',
    name: 'String Manipulation, Palindromes & Parsing',
    summary: 'Strings are read-only in Java, so build new ones deliberately with char arrays or StringBuilder. Reversal, anagram checks, palindrome scans, prefixes and numeric parsing are all two-pointer work over characters.',
    video: { videoId: 'zL1DPZ0Ovlo', title: 'Strings and StringBuilder in Java', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 27 min', verified: true },
    videoNote: ''
  },
  'frequency-counting': {
    id: 'frequency-counting',
    name: 'Frequency Counting with Maps & Arrays',
    summary: 'Count occurrences once, then answer "most frequent", anagram-equality and character-ordering questions with lookups. A fixed int[26] beats a HashMap for letters; a map wins for arbitrary keys — knowing the trade is half the interview.',
    video: { videoId: 'KEs5UyBJ39g', title: 'Hashing | Maps | Time Complexity | Collisions | Division Rule of Hashing | Strivers A2Z DSA Course', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'sliding-window': {
    id: 'sliding-window',
    name: 'Sliding Window & Substring Counting',
    summary: 'Keep a window whose validity you can restore by moving one edge, so each element enters and leaves at most once. Grow for "longest", shrink for "shortest", and count by fixing the right edge and tracking how far the left may move.',
    video: { videoId: '-zSxTJkcdAo', title: 'L3. Longest Substring Without Repeating Characters | 2 Pointers and Sliding Window Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'recursion-basics': {
    id: 'recursion-basics',
    name: 'Recursion Foundations',
    summary: 'A recursive solution trusts that a smaller instance of the same problem already works, then combines its answer. Always identify the base case and the shrinking step first, and trace the call stack on paper before coding.',
    video: { videoId: 'M2uO2nMT0Bk', title: 'Introduction to Recursion - Learn In The Best Way', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 56 min', verified: true },
    videoNote: ''
  },
  'subsequence-patterns': {
    id: 'subsequence-patterns',
    name: 'Subsets, Subsequences & Permutations',
    summary: 'At each index you either take an element or skip it, which enumerates every subset and subsequence in 2^n calls. Variations — reuse allowed, duplicates skipped, fixed length — are small edits to the same pick/unpick skeleton.',
    video: { videoId: 'gdifkIwCJyg', title: 'Recursion Subset, Subsequence, String Questions', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 24 min', verified: true },
    videoNote: ''
  },
  'backtracking': {
    id: 'backtracking',
    name: 'Backtracking: Choose, Explore, Un-choose',
    summary: 'Make a choice, recurse, then undo it so the next branch starts clean — with pruning the moment a partial solution cannot succeed. Combination sums, mazes, N-Queens and Sudoku all follow this exact four-line rhythm.',
    video: { videoId: 'zg5v2rlV1tM', title: 'Backtracking Introduction + Maze Problems - Theory + Code + Tips', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 28 min', verified: true },
    videoNote: ''
  },
  'basic-comparison-sorts': {
    id: 'basic-comparison-sorts',
    name: 'Basic Comparison Sorts (Bubble, Selection, Insertion)',
    summary: 'Three O(n^2) sorts that make swapping and partitioning intuitive: bubble fixes adjacent inversions, selection picks the minimum, insertion grows a sorted prefix. Understand them before the O(n log n) sorts, and recursion-based variants come for free.',
    video: { videoId: 'F5MZyqRp_IM', title: 'Bubble Sort Algorithm - Theory + Code', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '46 min', verified: true },
    videoNote: ''
  },
  'merge-sort': {
    id: 'merge-sort',
    name: 'Merge Sort',
    summary: 'Split the array in half, sort each half recursively, then merge the two sorted runs in linear time. It guarantees O(n log n), is stable, and its merge step powers divide-and-conquer questions like counting inversions.',
    video: { videoId: 'iKGAgWdgoRk', title: 'Merge Sort Using Recursion (Theory + Complexity + Code)', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '50 min', verified: true },
    videoNote: ''
  },
  'quick-sort': {
    id: 'quick-sort',
    name: 'Quick Sort & Partitioning',
    summary: 'Pick a pivot, move everything smaller left and larger right, then recurse on both sides — average O(n log n) with almost no extra memory. The partition routine is the reusable part: three-way partitioning even sorts 0s, 1s and 2s in one pass.',
    video: { videoId: 'Z8svOqamag8', title: 'Quick Sort Using Recursion (Theory + Complexity + Code)', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '42 min', verified: true },
    videoNote: ''
  },
  'cycle-sort': {
    id: 'cycle-sort',
    name: 'Cycle Sort & Index-Based In-Place Tricks',
    summary: 'Write each value directly to the index it belongs to, chasing cycles until every element is placed with minimal writes. Beyond sorting, the same "correct index is computable" insight solves missing-number style questions.',
    video: { videoId: 'JfinxytTYFQ', title: 'Cycle Sort - Amazon, Google, Microsoft Interview Questions', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 36 min', verified: true },
    videoNote: ''
  },
  'sorting-algorithms': {
    id: 'sorting-algorithms',
    name: 'Distribution Sorts & Choosing the Right Sort',
    summary: 'Counting and radix sort exploit small integer keys to sort in linear time, trading space for speed. When asked to pick a sort, reason about time, space, stability and input shape — interviewers grade that argument as much as the code.',
    video: { videoId: 'FOo820lJV1Y', title: 'Count Sort Algorithm - Theory + Code', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '21 min', verified: true },
    videoNote: ''
  },
  'linked-lists': {
    id: 'linked-lists',
    name: 'Linked Lists: Structure, Edits & Reversal',
    summary: 'Nodes linked by references give O(1) insertion and deletion at a known position, at the cost of random access. Track previous nodes carefully and reversal, rotation, group-of-K and doubly-linked edits all become pointer choreography.',
    video: { videoId: '58YbpRDc4yw', title: 'Linked List Tutorial - Singly + Doubly + Circular (Theory + Code + Implementation)', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 56 min', verified: true },
    videoNote: ''
  },
  'fast-slow-pointers': {
    id: 'fast-slow-pointers',
    name: 'Fast & Slow Pointers on Lists',
    summary: 'A one-step and a two-step pointer reveal the middle, prove or detect a cycle, and align lists of different lengths to find intersections. These O(1)-space tricks are the signature technique of linked-list interviews.',
    video: { videoId: 'wiOo4DC5GGA', title: 'L14. Detect a loop or cycle in LinkedList | With proof and Intuition', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'linked-list-merging': {
    id: 'linked-list-merging',
    name: 'Merging, Sorting & Cloning Linked Lists',
    summary: 'Merge two sorted lists in place, sort a list by recursion-splitting it like merge sort, and copy structures with random pointers using a map or interleaving. The theme is rewriting links while a second walk keeps your place.',
    video: { videoId: '70tx7KcMROc', title: 'Linked List Interview Questions - Google, Facebook, Amazon, Microsoft', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '3 hr 8 min', verified: true },
    videoNote: ''
  },
  'bitwise-operators': {
    id: 'bitwise-operators',
    name: 'Number Systems & Bitwise Operators',
    summary: "Binary representation underlies everything digital: AND, OR, XOR, NOT and the shift operators manipulate it directly. Learn two's complement for negatives and build masks to touch just the bits you care about.",
    video: { videoId: 'fzip9Aml6og', title: 'Bitwise Operators + Number Systems - Maths for DSA', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '2 hr 17 min', verified: true },
    videoNote: ''
  },
  'bit-checks': {
    id: 'bit-checks',
    name: 'Bit Tests, Set-Bit Counting & XOR Tricks',
    summary: 'Masks answer "is bit i set" and "is this a power of two" in O(1), and Brian Kernighan\'s trick counts set bits by clearing the lowest one. XOR cancels pairs, which finds lone elements and range xors without extra storage.',
    video: { videoId: 'nttpF8kwgd4', title: 'L2. Must Know Tricks in Bit Manipulation | Swap two numbers without third variable', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'bitmasking-subsets': {
    id: 'bitmasking-subsets',
    name: 'Bitmasking for Subsets',
    summary: 'An integer from 0 to 2^n - 1 encodes exactly which of n items are chosen, so one loop iterates every subset. This is the standard trick when n is small — usually n ≤ 20 — and permutations or assignments follow the same idea.',
    video: { videoId: 'LqKaUv1G3_I', title: 'L4. Power Set | Bit Manipulation', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'stacks-and-queues': {
    id: 'stacks-and-queues',
    name: 'Stacks, Queues & Cache Design',
    summary: 'A stack is last-in-first-out for nesting problems; a queue is first-in-first-out for scheduling and BFS. Implement each from arrays or lists, then combine a map with ordered storage to design LRU/LFU caches in O(1).',
    video: { videoId: 'rHQI4mrJ3cg', title: 'Stacks and Queues Complete Tutorial - Theory + Implementation + Types (Dynamic, Circular)', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 30 min', verified: true },
    videoNote: ''
  },
  'monotonic-stack': {
    id: 'monotonic-stack',
    name: 'Monotonic Stack & Deque Patterns',
    summary: 'Maintain a stack whose elements stay strictly increasing or decreasing, popping everything the current element invalidates. That single move answers next-greater, spans, trapped water, histogram rectangles and sliding-window maximum in O(n).',
    video: { videoId: 'e7XQLtOQM3I', title: 'L5. Next Greater Element | Stack and Queue Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'expression-conversions': {
    id: 'expression-conversions',
    name: 'Infix, Prefix & Postfix Expressions',
    summary: 'Operator precedence and associativity become stack operations when converting between notation forms or evaluating them directly. Learn one precedence table and the six conversion directions reduce to the same push/pop routine.',
    video: { videoId: '4pIc9UBHJtk', title: 'L3. Prefix, Infix, and Postfix Conversion | Stack and Queue Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'parentheses-validation': {
    id: 'parentheses-validation',
    name: 'Balanced Parentheses & Bracket Logic',
    summary: 'Push opening brackets and pop on closers; any mismatch or leftover pop means the string is invalid. Variants add nesting depth, minimum reversals and generating all valid strings — all built on the same matching discipline.',
    video: { videoId: 'xwjS0iZhw4I', title: 'L2. Check for Balanced Parentheses | Stack and Queue', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'greedy-choice-patterns': {
    id: 'greedy-choice-patterns',
    name: 'Greedy Choice Patterns & Proof',
    summary: 'Commit to the locally best option — earliest finisher, highest ratio, biggest gain — and trust it once an exchange argument justifies it. Recognising which sorting key makes the greedy choice optimal is the core skill of this phase.',
    video: { videoId: 'DIX2p7vb9co', title: 'L1. Assign Cookies | Greedy Algorithm Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'jump-game-greedy': {
    id: 'jump-game-greedy',
    name: 'Jump Game & Reachability Greeds',
    summary: 'Track the farthest index reachable so far; if you ever stand beyond it, the target is unreachable. One extra counter turns the same scan into the minimum number of jumps, with no backtracking required.',
    video: { videoId: 'tZAa_jJ3SwQ', title: 'L4. Jump Game - I | Greedy Algorithm Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'interval-scheduling': {
    id: 'interval-scheduling',
    name: 'Interval Scheduling & Merging',
    summary: 'Sort intervals by end time to keep the maximum number of non-overlapping meetings, or by start time to merge overlapping ones. The same sorted scan answers platform counts, insertion and minimum removal questions.',
    video: { videoId: 'mKfhTotEguk', title: 'L7. N Meeting in One Room | Greedy Algorithms Playlist', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'two-pass-greedy': {
    id: 'two-pass-greedy',
    name: 'Two-Direction & Slope Greeds',
    summary: 'Some constraints only settle after satisfying them from both sides: scan left to right, then right to left, taking the stricter requirement. The candy problem and similar rating tasks need exactly this two-pass discipline.',
    video: { videoId: 'IIqVFvKE6RY', title: 'L12. Candy | Slope Approach Intuition Based', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'huffman-coding': {
    id: 'huffman-coding',
    name: 'Huffman Coding (Greedy Compression)',
    summary: 'Repeatedly merge the two least frequent symbols using a min-heap until one tree remains, giving shorter codes to common characters. It is the flagship example of a greedy algorithm with a clean optimality proof.',
    video: { videoId: 'XLfgeaYHinM', title: 'Huffman Coding Greedy Algorithm | Text Compression', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '49 min', verified: true },
    videoNote: ''
  },
  'binary-trees': {
    id: 'binary-trees',
    name: 'Binary Trees: Structure & Core Checks',
    summary: 'Every node has at most two children, and nearly every operation is a recursion over left and right subtrees. Learn the Node class, terminology and the identity/symmetry/balance checks that form the tree warm-up set.',
    video: { videoId: '4s1Tcvm00pA', title: 'Binary Trees Tutorial - Introduction + Traversals + Code | BST', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '2 hr 52 min', verified: true },
    videoNote: ''
  },
  'tree-traversals': {
    id: 'tree-traversals',
    name: 'Tree Traversals: DFS, BFS, Views & Morris',
    summary: 'Preorder, inorder and postorder visit nodes in fixed orders; level order adds the queue. Reuse those orders for boundary and view outputs, and Morris threading traverses without a stack using temporary right links.',
    video: { videoId: 'lxTGsVXjwvM', title: 'L10. iterative Inorder Traversal in Binary Tree | C++ | Java | Stack', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'tree-metrics': {
    id: 'tree-metrics',
    name: 'Tree Metrics: Height, Diameter, Paths & LCA',
    summary: 'Return depth or best path from each subtree so parents can combine answers in constant time — this one pattern gives height, diameter, maximum path sum and balanced checks. Lowest common ancestor and distance-K questions extend it by carrying information upward or through parents.',
    video: { videoId: 'eD3tmO66aBA', title: 'L14. Maximum Depth in Binary Tree | Height of Binary Tree | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'tree-construction': {
    id: 'tree-construction',
    name: 'Constructing & Serialising Trees',
    summary: 'Two traversals plus one uniqueness condition pin down a tree: use inorder splits to recurse on preorder or postorder roots. Serialisation stores the shape as text so a destroyed tree can be rebuilt exactly.',
    video: { videoId: 'aZNaLrVebKQ', title: 'L34. Construct a Binary Tree from Preorder and Inorder Traversal | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'binary-search-trees': {
    id: 'binary-search-trees',
    name: 'Binary Search Trees: Order & Updates',
    summary: "Left keys are smaller and right keys larger, so inorder traversal is sorted and search follows one root-to-leaf path. Insert and delete must preserve that invariant — including the two-children deletion swap.",
    video: { videoId: 'p7-9UvDQZ3w', title: 'L39. Introduction to Binary Search Tree | BST', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'bst-validation': {
    id: 'bst-validation',
    name: 'Validating & Repairing BSTs',
    summary: 'Local comparisons are not enough: each node needs a valid (low, high) range inherited from its ancestors. Pass those bounds down to validate in one pass, and spot swapped nodes when an inorder sequence stops being sorted.',
    video: { videoId: 'f-sj7I5oXEI', title: 'L46. Check if a tree is a BST or BT | Validate a BST', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'bst-queries': {
    id: 'bst-queries',
    name: 'BST Queries: Rank, Successor & Ancestors',
    summary: 'Exploit ordering to find the kth smallest with an inorder walk, or an iterator that yields keys lazily. LCA, successor and predecessor fall out of the same downward search without storing extra structures.',
    video: { videoId: 'guzgnCSafg4', title: 'Kth Smallest Element in a BST - Google, Amazon, Facebook', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '14 min', verified: true },
    videoNote: ''
  },
  'bst-construction': {
    id: 'bst-construction',
    name: 'Constructing BSTs & Largest BST Subtrees',
    summary: 'A preorder stream can build a BST by tracking valid key bounds at each step, in O(n). The reverse problem — find the largest BST hidden inside an ordinary tree — returns size and bounds from each subtree.',
    video: { videoId: 'UmJT3j26t1I', title: 'L48. Construct a BST from a preorder traversal | 3 Methods', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'balanced-bst': {
    id: 'balanced-bst',
    name: 'AVL & Self-Balancing Trees',
    summary: 'Rotations restore height balance after insertions and deletions, keeping operations logarithmic instead of linear on sorted input. Understand why a skewed tree degrades and how single and double rotations fix it.',
    video: { videoId: 'CVA85JuJEn0', title: 'AVL Trees Tutorial | Self Balancing BST', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 6 min', verified: true },
    videoNote: ''
  },
  'heaps': {
    id: 'heaps',
    name: 'Heaps, Heapify & Heap Sort',
    summary: 'A complete binary tree stored in an array keeps the extreme value at index 0 with sift-up and sift-down in O(log n). Heapify builds a heap bottom-up in linear time, and heap sort then extracts the root n times.',
    video: { videoId: 'Qf-TDPr0nYw', title: 'Introduction to Heap Data Structure + Priority Queue + Heapsort Tutorial', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 12 min', verified: true },
    videoNote: ''
  },
  'top-k-problems': {
    id: 'top-k-problems',
    name: 'Top-K & Streaming Order Statistics',
    summary: 'Keep a heap of size K so every candidate competes in O(log K) rather than re-sorting the whole set. The same idea runs over streams: medians from two balanced heaps, and top-k frequent counts from a frequency map.',
    video: null,
    videoNote: 'No verified Java-specific video for top-K and streaming order statistics yet; the heap intro video covers the priority-queue mechanics used here.'
  },
  'heap-applications': {
    id: 'heap-applications',
    name: 'Heap Applications: K-Way Merge & Scheduling',
    summary: 'Whenever a problem repeatedly needs the cheapest or smallest pending option, a heap is the structure to reach for. K-way merges pop the global minimum across lists, while schedulers and stick-merging consume the lowest-cost pair each turn.',
    video: null,
    videoNote: 'No verified Java-specific video for k-way merge and heap scheduling drills yet; reuse the heap intro lesson for priority-queue mechanics.'
  },
  'hashing': {
    id: 'hashing',
    name: 'Hash Maps, Hash Sets & Hashing Theory',
    summary: 'Hash functions spread keys into buckets so average insert, lookup and delete take O(1). Understand collisions, load factors and why hashing beats nested loops the moment you need membership or pairing.',
    video: { videoId: 'XLbvmMz8Fr8', title: 'Introduction to HashMap & HashTable in Java', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '1 hr 40 min', verified: true },
    videoNote: ''
  },
  'set-based-lookups': {
    id: 'set-based-lookups',
    name: 'Set & Map Lookup Patterns (Consecutive Runs, Pairs)',
    summary: 'Store what you have seen once and every later question becomes a constant-time lookup: longest consecutive run, two-sum partners, duplicate detection. The trick is choosing the right key — value, prefix or count — to put in the map.',
    video: { videoId: 'oO5uLE7EUlM', title: 'Longest Consecutive Sequence | Google Interview Question | Brute Better Optimal', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'graphs': {
    id: 'graphs',
    name: 'Graph Representation & Terminology',
    summary: 'Graphs are vertices plus edges, directed or weighted, stored as adjacency lists for sparse input or matrices for dense input. Choosing the right representation first determines how clean every traversal after it will be.',
    video: { videoId: '3oI-34aPMWM', title: 'G-2. Graph Representation in C++ | Two Ways to Represent', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'graph-traversals': {
    id: 'graph-traversals',
    name: 'Graph Traversal, Connectivity & Implicit Graphs',
    summary: 'BFS explores in layers with a queue; DFS dives with recursion or a stack — both visit every vertex and edge once. From them flow component counting, word ladders on implicit graphs, and connectivity algorithms like Kosaraju and bridge-finding.',
    video: { videoId: 'Qzf1a--rhp8', title: 'G-6. Depth-First Search (DFS) | C++ and Java | Traversal Technique in Graphs', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'grid-graph-problems': {
    id: 'grid-graph-problems',
    name: 'Grid Graphs: Flood Fill, Islands & Multi-Source BFS',
    summary: 'Every cell of a matrix is a vertex with up to four neighbours, so BFS and DFS run directly on pixels of data. Multi-source starts — all rotten oranges at once — give nearest distances in one wave instead of repeated searches.',
    video: { videoId: 'muncqlKJrH0', title: 'G-8. Number of Islands | Number of Connected Components in Matrix | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'graph-cycles': {
    id: 'graph-cycles',
    name: 'Cycle Detection & Bipartite Checking',
    summary: 'In undirected graphs, revisiting a non-parent neighbour proves a cycle; in directed graphs, a hit on the recursion stack does. Two-colouring with BFS is the same idea with a different goal: a same-coloured edge breaks bipartiteness.',
    video: { videoId: 'zQ3zgFypzX4', title: 'G-12. Detect a Cycle in an Undirected Graph using DFS | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'topological-sort': {
    id: 'topological-sort',
    name: 'Topological Sort & Dependency Problems',
    summary: 'A DAG can be linearised so every edge points forward — Kahn’s algorithm peels zero-indegree nodes, while DFS emits nodes post-order. Course schedules, alien dictionaries and safe states are all this one ordering in disguise.',
    video: { videoId: '5lZ0iJMrUMk', title: 'G-21. Topological Sort Algorithm | DFS', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'shortest-path-algorithms': {
    id: 'shortest-path-algorithms',
    name: 'Shortest Path Algorithms',
    summary: 'Dijkstra’s greedy priority-queue walk wins for non-negative weights, Bellman-Ford tolerates negatives and detects negative cycles, and Floyd-Warshall answers all pairs at once. Pick by weight sign and graph size, not by habit.',
    video: { videoId: 'rp1SMw7HSO8', title: "G-35. Print Shortest Path - Dijkstra's Algorithm", creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'disjoint-set': {
    id: 'disjoint-set',
    name: 'Disjoint Set (Union-Find)',
    summary: 'Point parents toward roots and flatten paths so union and find cost nearly O(1) amortised. Kruskal’s MST, connected-component counting and dynamic connectivity all lean on this single structure.',
    video: { videoId: 'aBxjDBC4M1U', title: 'G-46. Disjoint Set | Union by Rank | Union by Size | Path Compression', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'minimum-spanning-tree': {
    id: 'minimum-spanning-tree',
    name: 'Minimum Spanning Trees (Prim & Kruskal)',
    summary: 'An MST connects every vertex at minimum total edge weight with no cycles. Kruskal sorts edges and skips those closing a cycle via union-find; Prim grows one tree with a heap — same result, different traversal of the choices.',
    video: { videoId: 'ZSPjZuZWCME', title: 'G-44. Minimum Spanning Tree - Theory', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dynamic-programming': {
    id: 'dynamic-programming',
    name: 'Dynamic Programming Foundations & Tree DP',
    summary: 'DP caches every distinct subproblem state so overlapping recursion collapses into a table or memo map. Define the state, write the recurrence, prove the order — then optimise space; the same discipline scales up to tree-shaped states.',
    video: { videoId: 'tyB0ztf0DNY', title: 'DP 1. Introduction to Dynamic Programming | Memoization | Tabulation | Space Optimization Techniques', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dp-1d-basics': {
    id: 'dp-1d-basics',
    name: '1D DP: Linear Recurrences & Choice States',
    summary: 'One array of states where each entry depends on a few previous ones: climbing stairs, frog jumps and house robber variants. The recurring lesson is deciding what "the best ending here" actually means for your problem.',
    video: { videoId: 'mLfjzJsN8us', title: 'DP 2. Climbing Stairs | Learn How to Write 1D Recurrence Relations', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dp-on-grids': {
    id: 'dp-on-grids',
    name: 'DP on Grids & 2D State Tables',
    summary: 'Grid cells are states whose transitions come only from allowed neighbours, giving unique paths and falling-sum answers directly. Row-wise tables with a "different choice than last time" constraint handle multi-task state problems the same way.',
    video: { videoId: 'sdE0A2Oxofw', title: 'DP 8. Grid Unique Paths | Learn Everything about DP on Grids | ALL TECHNIQUES', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dp-on-subsequences': {
    id: 'dp-on-subsequences',
    name: 'DP on Subsequences: Subset Sum & Partition',
    summary: 'Iterate items while tracking a target dimension: reachability, counts or minimums for every subsequence sum. Subset-sum, equal partition and minimum-difference questions are all one boolean or integer table with different reading of the last row.',
    video: { videoId: '7win3dcgo3k', title: 'DP 15. Partition Equal Subset Sum | DP on Subsequences', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'knapsack-problems': {
    id: 'knapsack-problems',
    name: 'Knapsack, Coin Change & Unbounded Variants',
    summary: 'For each item decide take or skip (0/1), or allow repeats by iterating capacity forward (unbounded). That fork covers knapsacks, coin counts, minimum coins and rod cutting with one recurrence template.',
    video: { videoId: 'GqOmJHQZivw', title: 'DP 19. 0/1 Knapsack | Recursion to Single Array Space Optimised Approach | DP on Subsequences', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'lis-dp': {
    id: 'lis-dp',
    name: 'Longest Increasing Subsequence & Variants',
    summary: 'The O(n^2) DP tracks the best run ending at each index; patience sorting with binary search brings it to O(n log n). Bitonic, divisible-subset and string-chain questions reuse the same endpoint structure.',
    video: { videoId: 'on2hvxBXJH4', title: 'DP 43. Longest Increasing Subsequence | Binary Search | Intuition', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dp-on-strings': {
    id: 'dp-on-strings',
    name: 'DP on Strings: LCS, Edit Distance & Wildcards',
    summary: 'Two-index tables compare prefixes of both strings, yielding longest common subsequence, supersequence and edit distance in O(n·m). Matching, palindrome insertion and distinct-subsequence counts are the same table with a different transition.',
    video: { videoId: '-zI4mrF2Pb4', title: 'DP 26. Print Longest Common Subsequence | Dp on Strings', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'dp-on-stocks': {
    id: 'dp-on-stocks',
    name: 'DP on Stocks (State Machines)',
    summary: 'Model holding versus not holding, plus a transaction counter when the variant limits trades, as small state machines. Fees, cooldowns and the IV limits are just extra states or transitions on the same diagram.',
    video: { videoId: 'excAOvwF_Wk', title: 'DP 35. Best Time to Buy and Sell Stock | DP on Stocks', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'mcm-dp': {
    id: 'mcm-dp',
    name: 'MCM & Partition DP',
    summary: 'When a problem splits at some position inside a range, try every split point and combine the two halves — matrix chain multiplication is the canonical case. Burst balloons, stick cutting and boolean expression parsing all follow this interval-recurrence shape.',
    video: { videoId: 'vRVfmbCFW7Y', title: 'DP 48. Matrix Chain Multiplication | MCM | Partition DP Starts', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'tries': {
    id: 'tries',
    name: 'Trie Fundamentals: Insert, Search, StartsWith',
    summary: 'A trie stores shared prefixes as paths, so insert and lookup cost O(word length) regardless of dictionary size. Array or map children, plus an end flag, are all a working implementation needs.',
    video: { videoId: 'dBGUmUQhjaM', title: 'L1. Implement TRIE | INSERT | SEARCH | STARTSWITH', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'trie-prefix-queries': {
    id: 'trie-prefix-queries',
    name: 'Trie Prefix Queries & Lexicographic Order',
    summary: 'Walk character by character to test prefixes, complete strings or the smallest word satisfying a condition. Autocomplete, longest-word-with-all-prefixes and dictionary checks become simple path searches.',
    video: { videoId: 'AWnBa91lThI', title: 'L3. Longest Word With All Prefixes | Complete String | Trie', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'trie-substring-counting': {
    id: 'trie-substring-counting',
    name: 'Counting Distinct Substrings with a Trie',
    summary: 'Insert every suffix of the string into a trie and count how many nodes you had to create: each new node is a new substring. It gives the distinct-substring total without ever storing the substrings themselves.',
    video: { videoId: 'RV0QeTyHZxo', title: 'L4. Number of Distinct Substrings in a String | Trie | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'binary-trie-xor': {
    id: 'binary-trie-xor',
    name: 'Binary Trie for Maximum XOR',
    summary: 'Store numbers as 32-level bit paths and, at each level, prefer the opposite bit of your query to maximise XOR. Range-constrained variants add index filtering while the walk stays the same.',
    video: { videoId: 'EIhAwfHubE8', title: 'L6. Maximum XOR of Two Numbers in an Array | C++ | Java', creator: 'Striver', platform: 'youtube', duration: '', verified: true },
    videoNote: ''
  },
  'string-matching-algorithms': {
    id: 'string-matching-algorithms',
    name: 'Pattern Matching: Rolling Hash & Rabin-Karp',
    summary: 'Hash each window of text so a candidate match costs one hash comparison instead of m character checks. Rolling the hash incrementally keeps the average search linear and generalises to substring-counting problems.',
    video: { videoId: 'swciWFPq3NE', title: 'Karp-Rabin String Matching Algorithm | Substring Search Pattern', creator: 'Kunal Kushwaha', platform: 'youtube', duration: '24 min', verified: true },
    videoNote: ''
  },
  'kmp-algorithm': {
    id: 'kmp-algorithm',
    name: 'KMP, LPS & Z-Algorithm',
    summary: 'The longest-prefix-suffix (LPS) array and the Z-array record how much of the pattern matches at each position, so mismatches skip re-comparisons. Both give guaranteed O(n + m) matching and power prefix-suffix questions like shortest palindrome.',
    video: null,
    videoNote: 'No verified Java-specific video for KMP or the Z-function yet; the Rabin-Karp lesson covers the same pattern-matching goals by another route.'
  },
  'range-query-structures': {
    id: 'range-query-structures',
    name: 'Segment Trees & Square Root Decomposition',
    summary: 'A segment tree answers range queries and point updates in O(log n) each by caching intervals in a binary tree. Square root decomposition buckets the array into blocks instead, making Mo’s algorithm’s add/remove moves cheap for offline queries.',
    video: null,
    videoNote: 'No verified Java-specific video for segment trees or Mo’s algorithm in the curated lists yet.'
  },
  'bitmask-dp': {
    id: 'bitmask-dp',
    name: 'Bitmask DP',
    summary: 'When n is at most about 20, encode which items are used as a state integer and memoise over 2^n states. Assignment, travelling-salesman-style and sum-over-subsets recurrences all follow this template.',
    video: null,
    videoNote: 'No verified Java-specific video for bitmask DP yet; the bit-manipulation and DP foundation lessons cover both prerequisites.'
  }
};

// A2Z concept map (contract section 3): section slug -> conceptId, then module slug -> conceptId.
// Sections whose slug appears under several modules (fundamentals, logic-building, theory, faqs,
// faqs-medium, faqs-hard, hard, problems, theory-and-traversals, medium-problems) are deliberately
// left unmapped so they fall through to their module's specific concept instead of a wrong one.
window.A2Z_CONCEPT_MAP = {
  // --- beginner-problem ---
  'beginner-problem': 'problem-solving-patterns',
  'fundamentals-of-programming': 'programming-fundamentals',
  'language-basics': 'java-first-program',
  'logic-building-patterns': 'pattern-printing',
  'patterns': 'pattern-printing',
  'time-complexity': 'time-space-complexity',
  'standard-libraries-and-collections': 'java-collections',
  'concept-basics': 'problem-solving-patterns',
  'basic-maths': 'digit-manipulation',
  'basic-arrays': 'array-traversal',
  'basic-hashing': 'frequency-counting',
  'basic-strings': 'string-manipulation',
  'basic-recursion': 'recursion-basics',
  // --- sorting ---
  'sorting': 'sorting-algorithms',
  'algorithms': 'sorting-algorithms',
  // --- arrays ---
  'arrays': 'array-traversal',
  // --- hashing ---
  'hashing': 'hashing',
  // --- binary-search ---
  'binary-search': 'binary-search',
  'on-answers': 'binary-search-on-answer',
  '2d-arrays': 'matrix-binary-search',
  // --- strings-basic-and-medium ---
  'strings-basic-and-medium': 'string-manipulation',
  'parentheses': 'parentheses-validation',
  'string-conversions': 'string-manipulation',
  'substring-problems': 'sliding-window',
  // --- recursion ---
  'recursion': 'recursion-basics',
  'implementation-problems': 'recursion-basics',
  'subsequence-pattern-problems': 'subsequence-patterns',
  // --- linked-list ---
  'linked-list': 'linked-lists',
  'fundamentals-single-ll': 'linked-lists',
  'fundamentals-doubly-ll': 'linked-lists',
  'faqs--medium': 'fast-slow-pointers',
  'faqs--hard': 'linked-lists',
  'faqs--dll': 'linked-lists',
  // --- bit-manipulation ---
  'bit-manipulation': 'bitwise-operators',
  'bit-fundamentals': 'bit-checks',
  // --- greedy-algorithms ---
  'greedy-algorithms': 'greedy-choice-patterns',
  'easy': 'greedy-choice-patterns',
  'scheduling-and-interval-problems': 'interval-scheduling',
  // --- sliding-window-and-2-pointer ---
  'sliding-window-and-2-pointer': 'sliding-window',
  'pattern-and-template': 'sliding-window',
  'constant-window': 'sliding-window',
  'longest-and-smallest-window-problems': 'sliding-window',
  'counting-subarrays-and-substrings-problems': 'sliding-window',
  // --- stack-and-queues ---
  'stack-and-queues': 'stacks-and-queues',
  'implementation': 'stacks-and-queues',
  'expression-conversions': 'expression-conversions',
  'monotonic-stack': 'monotonic-stack',
  // --- binary-trees ---
  'binary-trees': 'binary-trees',
  'construction-problems': 'tree-construction',
  'traversal-in-constant-space': 'tree-traversals',
  // --- binary-search-trees ---
  'binary-search-trees': 'binary-search-trees',
  'theory-and-basics': 'binary-search-trees',
  'medium': 'binary-search-trees',
  // --- heaps ---
  'heaps': 'heaps',
  'theory-and-implementation': 'heaps',
  // --- graph ---
  'graph': 'graphs',
  'traversal-problems': 'grid-graph-problems',
  'cycles': 'graph-cycles',
  'hard-problems': 'topological-sort',
  'shortest-path-algorithms': 'shortest-path-algorithms',
  'minimum-spanning-tree': 'minimum-spanning-tree',
  'hard-problems-ii': 'disjoint-set',
  'additional-algorithms': 'graph-traversals',
  // --- dynamic-programming ---
  'dynamic-programming': 'dynamic-programming',
  'introduction': 'dynamic-programming',
  '1d-dp': 'dp-1d-basics',
  '2d-dp': 'dp-on-grids',
  'dp-on-grids': 'dp-on-grids',
  'dp-on-stocks': 'dp-on-stocks',
  'dp-on-subsequences': 'dp-on-subsequences',
  'lis-dp': 'lis-dp',
  'dp-on-strings': 'dp-on-strings',
  'mcm-dp': 'mcm-dp',
  // --- tries ---
  'tries': 'tries',
  'triessubc': 'tries',
  // --- strings--advanced-algo ---
  'strings--advanced-algo': 'string-manipulation',
  'advanced-problems-(less-asked)': 'string-matching-algorithms',
  // --- maths ---
  'maths': 'primality-and-sieve',
  'sieve-of-eratosthenes': 'primality-and-sieve'
};

window.A2Z_CONCEPT_FALLBACK = 'problem-solving-patterns';
