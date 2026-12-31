// Focusly authored quizzes. Questions test concepts already introduced in the
// corresponding first roadmap phase; no third-party question text is copied.
window.FOCUSLY_QUIZZES = {
  dsa: [{
    id: 'dsa-java-foundations-1',
    title: 'Java Foundations · Checkpoint',
    phaseId: 'phase-1',
    questions: [
      { id: 'dsa-java-foundations-1-1', type: 'concept', prompt: 'Which component executes Java bytecode on a device?', options: ['JVM', 'Javadoc', 'Maven', 'Git'], answer: 0, explanation: 'The Java Virtual Machine executes compiled bytecode.' },
      { id: 'dsa-java-foundations-1-2', type: 'concept', prompt: 'Which type stores a true or false value?', options: ['int', 'String', 'boolean', 'double'], answer: 2, explanation: 'Java boolean values are either true or false.' },
      { id: 'dsa-java-foundations-1-3', type: 'concept', prompt: 'How many times does the loop body run: for (int i = 0; i < 4; i++)?', options: ['3', '4', '5', 'It never runs'], answer: 1, explanation: 'The values 0, 1, 2 and 3 satisfy i < 4.' },
      { id: 'dsa-java-foundations-1-4', type: 'concept', prompt: 'What does a Java method return when its declared return type is void?', options: ['An integer', 'A string', 'No value', 'A boolean'], answer: 2, explanation: 'void means the method does not return a value.' },
      { id: 'dsa-java-foundations-1-5', type: 'complexity', prompt: 'A single loop visits each of n array elements once. What is its time complexity?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explanation: 'The number of operations grows in proportion to n.' },
      { id: 'dsa-java-foundations-1-6', type: 'concept', prompt: 'What is the index of the first element in a Java array?', options: ['-1', '0', '1', 'It depends on the array size'], answer: 1, explanation: 'Java arrays use zero-based indexing.' }
    ]
  }],
  flutter: [{
    id: 'flutter-setup-1',
    title: 'Flutter Setup · Checkpoint',
    phaseId: 'phase-1',
    questions: [
      { id: 'flutter-setup-1-1', type: 'concept', prompt: 'Which command reports missing or misconfigured Flutter development tools?', options: ['flutter doctor', 'flutter inspect', 'dart doctor', 'flutter verify'], answer: 0, explanation: 'flutter doctor checks the SDK and connected development tooling.' },
      { id: 'flutter-setup-1-2', type: 'concept', prompt: 'Which folder usually contains the main Dart application source?', options: ['test', 'android', 'lib', 'build'], answer: 2, explanation: 'Application Dart code is conventionally organized under lib.' },
      { id: 'flutter-setup-1-3', type: 'concept', prompt: 'What is the usual purpose of hot reload during development?', options: ['Publish to an app store', 'Apply code changes quickly while preserving app state where possible', 'Install the Flutter SDK', 'Delete build artifacts'], answer: 1, explanation: 'Hot reload updates the running app quickly without a full restart in many cases.' },
      { id: 'flutter-setup-1-4', type: 'concept', prompt: 'Where are a Flutter project’s package dependencies declared?', options: ['README.md', 'pubspec.yaml', 'analysis_options.yaml', 'main.dart'], answer: 1, explanation: 'pubspec.yaml declares dependencies, assets and package metadata.' },
      { id: 'flutter-setup-1-5', type: 'concept', prompt: 'What does an emulator provide?', options: ['A simulated device for running and debugging an app', 'A replacement for Dart syntax', 'A package registry', 'A source code formatter'], answer: 0, explanation: 'An emulator simulates a device so the app can be run and inspected.' },
      { id: 'flutter-setup-1-6', type: 'concept', prompt: 'Which language is used to write Flutter application code?', options: ['JavaScript', 'Swift', 'Dart', 'Kotlin only'], answer: 2, explanation: 'Flutter application code is written in Dart.' }
    ]
  }]
};

function focuslyPhaseQuiz(track, phaseId, title, items) {
  return {
    id: track + '-' + phaseId + '-checkpoint', title: title, phaseId: phaseId,
    questions: items.map((item, i) => {
      const at = i % 4;
      const options = [];
      for (let n = 0; n < 4; n++) options.push(n === at ? item[1] : item[2 + (n < at ? n : n - 1)]);
      return { id: track + '-' + phaseId + '-q' + (i + 1), type: 'concept', prompt: item[0], options: options, answer: at, explanation: item[5] };
    })
  };
}

const FOCUSLY_DSA_PHASE_QUIZZES = [
  ['phase-2','Basic Mathematics',[
    ['How does Euclid’s algorithm reduce a GCD problem?', 'Replace (a, b) with (b, a mod b)', 'Add the values until they match', 'Divide both by their sum', 'Sort the values first', 'The remainder strictly reduces the second argument until it reaches zero.'],
    ['Why can trial division stop after √n?', 'A composite n has a factor at or below √n', 'All primes are below √n', 'The remainder becomes zero at √n', 'It changes the result to a probability', 'If both factors exceeded √n, their product would exceed n.'],
    ['What is the purpose of the Sieve of Eratosthenes?', 'Mark multiples of primes as composite', 'Sort numbers by size', 'Find the GCD of a list', 'Reverse each number’s digits', 'The sieve marks composites so the remaining values are primes.'],
    ['What does n % 10 return for a non-negative integer n?', 'Its last decimal digit', 'Its number of digits', 'Its first decimal digit', 'Its square root', 'Remainder by ten extracts the least significant decimal digit.'],
    ['How should a palindrome-number check treat a negative integer?', 'Reject it because the minus sign cannot mirror', 'Always accept it', 'Drop the sign and accept it', 'Convert it to binary first', 'The conventional signed representation is not symmetric around the sign.'],
    ['When is modular arithmetic useful in counting problems?', 'When results must stay within a fixed residue range', 'When a value must be sorted', 'When recursion is forbidden', 'When all numbers are prime', 'Taking remainders keeps large counts bounded while preserving modular operations.']
  ]],
  ['phase-3','Arrays',[
    ['What is the time complexity of reading array element a[i] by index?', 'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'Arrays provide direct indexed access.'],
    ['For prefix sums P, how do you get the sum from l through r?', 'P[r + 1] - P[l]', 'P[r] + P[l]', 'P[l] - P[r + 1]', 'P[r] × P[l]', 'A half-open prefix range subtracts the total before l from the total through r.'],
    ['When does the standard two-pointer pair-sum scan work by moving pointers based on sum?', 'The input is sorted', 'The input contains only negative values', 'The array has an odd length', 'The target is zero', 'Sorted order tells which pointer move can increase or decrease the sum.'],
    ['What does Kadane’s algorithm track at each position?', 'The best subarray sum ending here', 'The smallest array value only', 'The number of distinct values', 'The total prefix XOR', 'It compares starting fresh at the current value with extending the previous subarray.'],
    ['What is the key constraint for the usual in-place duplicate removal from a sorted array?', 'Equal values are adjacent', 'The array must have even length', 'All values must be positive', 'The array must be rotated', 'Sorted order groups duplicates so a write pointer can keep one copy.'],
    ['How does a matrix spiral traversal avoid revisiting cells?', 'Move four boundaries inward after each edge', 'Sort every row first', 'Use binary search on each column', 'Swap the matrix diagonal repeatedly', 'Top, bottom, left and right bounds shrink after each side is emitted.']
  ]],
  ['phase-4','Binary Search',[
    ['What input property lets binary search discard half the candidates?', 'A sorted or monotonic search space', 'All elements are distinct', 'The array length is prime', 'The target is positive', 'Order or monotonicity proves which half cannot contain the answer.'],
    ['What does lower bound return in a sorted array?', 'The first index whose value is at least the target', 'The last index below the target', 'Any matching index', 'The count of all values', 'Lower bound is the first position not less than the target.'],
    ['Why use a half-open interval [lo, hi) in binary search?', 'Its size is hi - lo and hi is excluded', 'It guarantees a match exists', 'It removes the need to update bounds', 'It only works with odd arrays', 'The excluded upper endpoint makes empty intervals and insertion positions precise.'],
    ['What must be true of a predicate for binary search on the answer?', 'It changes monotonically from false to true or true to false', 'It returns a random boolean', 'It is true only at the midpoint', 'It depends on array indices being prime', 'Monotonic feasibility lets each check eliminate half the answer range.'],
    ['In a rotated sorted array with distinct values, what identifies the sorted half?', 'Compare the midpoint value with an endpoint', 'Count the number of zeros', 'Check whether the length is even', 'Reverse the whole array each iteration', 'At least one half remains sorted and can be checked against the target.'],
    ['How can first and last occurrence be found safely?', 'Run boundary-oriented searches for lower and upper bounds', 'Stop at the first arbitrary match', 'Use a stack and reverse the array', 'Compare only the first and last values', 'Lower/upper-bound searches locate the full equal-value range.']
  ]],
  ['phase-5','Strings',[
    ['What does Java String immutability mean?', 'A String object’s contents do not change after creation', 'Strings cannot be compared', 'Strings cannot contain spaces', 'Every String is stored as a char array you can edit', 'Operations that appear to modify a String create another value.'],
    ['Why use StringBuilder for repeated concatenation in a loop?', 'It mutates a growable buffer instead of creating many intermediate Strings', 'It sorts characters automatically', 'It guarantees constant total time', 'It makes strings case-insensitive', 'Repeated immutable concatenation can allocate many intermediate objects.'],
    ['How do you check whether two lowercase strings are anagrams in linear time?', 'Compare character-frequency counts', 'Sort each character by its ASCII code only', 'Compare the first characters', 'Compare their hash codes once', 'Matching frequencies for every character establishes the same multiset.'],
    ['What is the two-pointer palindrome check?', 'Compare matching ends and move inward', 'Compare adjacent pairs from the center only', 'Reverse the string twice', 'Count vowels only', 'Every mirrored pair must match until the pointers meet.'],
    ['What does KMP use to avoid rescanning matched characters?', 'A prefix-function or LPS table', 'A min-heap of characters', 'A sorted copy of the pattern', 'A graph adjacency matrix', 'The LPS table reuses the longest valid prefix/suffix after a mismatch.'],
    ['What is a rolling hash useful for?', 'Quickly compare candidate substrings by hash', 'Finding a tree’s height', 'Sorting a linked list', 'Detecting a stack underflow', 'A rolling update computes substring fingerprints efficiently, with collision checks as needed.']
  ]],
  ['phase-6','Recursion & Backtracking',[
    ['What must every terminating recursive function eventually reach?', 'A base case', 'A global variable', 'A sorted input', 'A hash collision', 'The base case stops further recursive calls.'],
    ['What is a recursive call stack frame used for?', 'Keeping that call’s parameters and local state', 'Storing every possible input globally', 'Sorting the return values', 'Replacing the heap', 'Each call needs its own execution context until it returns.'],
    ['What does backtracking do after exploring a choice?', 'Undo the choice before trying another branch', 'Keep every choice permanently', 'Restart the entire program', 'Sort the candidate list', 'Restoring state lets sibling branches start from the same partial solution.'],
    ['How can subsets of n distinct elements be generated recursively?', 'Choose include or exclude for each element', 'Only swap adjacent elements', 'Use binary search on the original array', 'Keep only prefixes', 'Each element creates two branches, yielding 2^n subsets.'],
    ['What is the first correctness check for a permutation recursion?', 'Each position receives one unused element', 'All permutations are sorted', 'The recursion depth is always one', 'Every element appears twice', 'A used-element or swap invariant prevents reuse and omissions.'],
    ['Why is a Sudoku backtracking search valid?', 'Try a legal value, recurse, then undo if it fails', 'Fill every empty cell with the same value', 'Use a greedy choice without reconsidering', 'Ignore row and column constraints', 'It explores candidates while preserving constraints and restores failed choices.']
  ]],
  ['phase-7','Sorting',[
    ['What does bubble sort compare in each pass?', 'Adjacent elements', 'Only the first and last element', 'Every pair exactly once', 'A pivot with the array midpoint', 'Out-of-order adjacent values are swapped repeatedly.'],
    ['What is merge sort’s usual time complexity?', 'O(n log n)', 'O(n²)', 'O(log n)', 'O(n³)', 'It divides into logarithmically many levels and merges n values per level.'],
    ['Which property is commonly true of merge sort?', 'It is stable when its merge chooses equal left values first', 'It always uses O(1) extra space', 'It is in-place in every implementation', 'It needs distinct values', 'A stable merge preserves the relative order of equal-key elements.'],
    ['What is quicksort’s worst-case time complexity?', 'O(n²)', 'O(n log n)', 'O(log n)', 'O(n)', 'Repeatedly poor pivots can create highly unbalanced partitions.'],
    ['When is counting sort a good fit?', 'Keys are integers in a manageable range', 'Keys are arbitrary long objects with no key function', 'The input is a linked list of unknown length', 'Comparisons are the only available operation', 'Counting occurrences avoids comparison sorting when the key range is limited.'],
    ['What is insertion sort’s best-case time on already sorted data?', 'O(n)', 'O(n²)', 'O(n log n)', 'O(1)', 'Each element needs only a constant check when no shifts are needed.']
  ]],
  ['phase-8','Linked Lists',[
    ['What does the head reference represent?', 'The first node in the list', 'The last node’s value', 'The list length', 'The middle node always', 'Traversal starts from the head reference.'],
    ['How does Floyd’s cycle algorithm detect a loop?', 'Move slow by one and fast by two until they meet', 'Sort nodes by value', 'Count null pointers', 'Reverse the list twice', 'Inside a cycle, the faster pointer eventually laps and meets the slower one.'],
    ['What must be saved before reversing a node’s next pointer?', 'The original next node', 'The node’s hash code', 'The list’s tail value', 'The array capacity', 'Saving next preserves access to the unreversed remainder.'],
    ['How can two linked lists’ intersection node be found with O(1) extra space?', 'Switch each pointer to the other head after reaching null', 'Store all nodes in a HashSet', 'Sort both lists by node value', 'Compare only their lengths', 'Both pointers then travel equal combined lengths and meet at the shared node.'],
    ['What do slow and fast pointers commonly find?', 'The middle node or a cycle', 'The maximum value in constant time', 'Every duplicate node', 'A sorted insertion index', 'Different pointer speeds reveal middle positions and cycles.'],
    ['How is a doubly linked list different from a singly linked list?', 'Each node stores a previous link as well as next', 'It is always circular', 'Nodes are stored contiguously', 'It cannot be reversed', 'The previous reference supports traversal and updates in both directions.']
  ]],
  ['phase-9','Bit Manipulation',[
    ['What is the result of x XOR x?', '0', 'x', '1', '-x', 'Equal bits produce zero under XOR.'],
    ['What does x & 1 reveal for an integer x?', 'Whether its least significant bit is set', 'Its number of digits', 'Its highest set bit', 'Whether it is prime', 'For two’s-complement integers, an odd value has low bit one.'],
    ['What is x << 1 for non-overflowing positive integers?', 'x multiplied by 2', 'x divided by 2', 'x plus 1', 'x squared', 'A left shift moves the bit pattern one position toward higher significance.'],
    ['How can you test whether bit k is set?', 'Check (x & (1 << k)) != 0', 'Check x % k == 0', 'Check x == k', 'Check (x | k) == 0', 'A mask isolates the requested bit using AND.'],
    ['How many set bits does x &= x - 1 remove?', 'One lowest set bit', 'Every set bit', 'No bits', 'Two highest bits', 'Subtracting one clears the least significant one-bit when ANDed with x.'],
    ['Why is XOR useful for finding a lone value among pairs?', 'Each paired value cancels because a XOR a is zero', 'XOR sorts all values', 'XOR counts array positions', 'XOR multiplies values', 'Associativity and self-cancellation leave the unpaired value.']
  ]],
  ['phase-10','Stacks & Queues',[
    ['Which rule does a stack follow?', 'Last in, first out', 'First in, first out', 'Smallest first', 'Random access by priority', 'The most recently pushed item is popped first.'],
    ['Which Java collection is commonly used as a stack or deque?', 'ArrayDeque', 'TreeMap', 'HashSet', 'StringBuilder', 'ArrayDeque supports efficient operations at both ends.'],
    ['What does a monotonic stack help find efficiently?', 'Next greater or smaller elements', 'All shortest paths in a graph', 'Every substring hash', 'The median of a stream automatically', 'Maintaining an ordered candidate stack resolves next-element queries in linear time.'],
    ['How is a queue different from a stack?', 'A queue removes the earliest inserted item first', 'A queue removes the newest item first', 'A queue always sorts values', 'A queue cannot be empty', 'Queues are FIFO: first in, first out.'],
    ['Why use a deque for sliding-window maximum?', 'It keeps useful candidate indices in decreasing value order', 'It stores every subarray sum', 'It sorts the whole array for every window', 'It replaces the window with a heap of strings', 'Expired indices leave the front and dominated values leave the back.'],
    ['What is the usual stack approach to balanced brackets?', 'Push openers and match each closer with the top', 'Count all bracket types without order', 'Reverse the input and compare halves', 'Use binary search for each bracket', 'Proper nesting requires the most recent unmatched opener to close first.']
  ]],
  ['phase-11','Greedy Algorithms',[
    ['For maximum non-overlapping activities, which activity is usually selected first?', 'The one with the earliest finishing time', 'The one with the latest start time', 'The longest activity', 'The highest input index', 'Finishing earliest leaves the most room for remaining compatible activities.'],
    ['What must a greedy strategy establish for correctness?', 'A locally chosen step can be part of an optimal solution', 'The input is always sorted already', 'Every solution has the same cost', 'Recursion is not used', 'An exchange or other proof is needed to justify the local choice.'],
    ['How are many interval scheduling problems made easier?', 'Sort intervals by an appropriate endpoint', 'Sort only by their input index', 'Use a stack of characters', 'Convert every endpoint to binary', 'Endpoint ordering enables a simple compatible-choice scan.'],
    ['What is the core rule for minimum platforms at a station?', 'Track overlapping arrival and departure times', 'Count only arrivals', 'Pair each train with the next input row', 'Sort train names alphabetically', 'The maximum simultaneous overlap gives the required number.'],
    ['Why does the standard fractional knapsack greedy rule work?', 'Items can be split, so choose highest value per unit weight first', 'All item values are identical', 'Weights are negative', 'Items must be selected in input order', 'Divisibility permits taking the best remaining value density.'],
    ['Does the same value-density greedy rule solve 0/1 knapsack in general?', 'No, because each item must be taken whole or skipped', 'Yes, for every input', 'Only when there are two items', 'Only when weights are equal', 'The indivisible choice structure can make local density choices suboptimal.']
  ]],
  ['phase-12','Binary Trees',[
    ['Which traversal visits a node between its left and right subtrees?', 'Inorder', 'Preorder', 'Postorder', 'Level order', 'Inorder is left, node, right.'],
    ['Which traversal is naturally implemented with a queue?', 'Level order', 'Inorder', 'Postorder', 'Reverse preorder only', 'A queue processes nodes breadth-first, one level at a time.'],
    ['What does preorder traversal visit first?', 'The current node', 'The leftmost leaf only', 'The right subtree', 'The deepest node', 'Preorder is node, left, right.'],
    ['How is tree height commonly computed recursively?', 'One plus the maximum child height', 'The sum of all node values', 'The number of leaves squared', 'The left height minus the right height', 'The longest root-to-leaf path is one level plus the taller subtree.'],
    ['What does a balanced binary tree condition bound at each node?', 'The height difference of its subtrees', 'The node values to be equal', 'The number of leaves to one', 'The tree size to a power of two', 'A typical height-balance rule limits the difference to at most one.'],
    ['What is the diameter of a tree?', 'The longest path between any two nodes', 'The count of root children', 'The shortest root-to-leaf path', 'The sum of all node depths', 'The diameter may pass through a node other than the root.']
  ]],
  ['phase-13','Binary Search Trees',[
    ['What ordering property defines a BST?', 'Left subtree keys are smaller and right subtree keys larger, under its duplicate policy', 'Every node has exactly two children', 'Leaves are all at the same depth', 'The tree is complete', 'BST search relies on the ordering invariant at every node.'],
    ['What order does inorder traversal produce for a valid BST?', 'Sorted key order', 'Reverse insertion order', 'Breadth-first order', 'Random order', 'Inorder visits left, node, right while respecting the BST invariant.'],
    ['Why should BST validation carry lower and upper bounds?', 'A node must satisfy all ancestor constraints, not just its parent', 'To calculate its color', 'To count only leaf nodes', 'To find the tree diameter', 'Local parent comparisons can miss violations of a distant ancestor’s bound.'],
    ['How do you find the kth smallest BST value efficiently?', 'Use inorder traversal and stop at visit k', 'Search the tree by node value k only', 'Run BFS and sort all levels', 'Choose the node at depth k', 'Inorder visits keys in ascending order.'],
    ['What is the successor of a node with a right subtree?', 'The leftmost node in that right subtree', 'The root always', 'The largest node in the left subtree', 'The node’s parent always', 'That node is the next greater key in inorder order.'],
    ['What can make BST operations degrade to O(n)?', 'The tree becomes skewed', 'The keys are distinct', 'The tree has a root', 'The inorder traversal is ascending', 'A skewed tree has height proportional to its number of nodes.']
  ]],
  ['phase-14','Heaps',[
    ['What is the min-heap property?', 'Every parent is no greater than its children', 'Every level is sorted left to right', 'Every leaf is smaller than the root', 'Each node has exactly two children', 'The root stores the minimum while local parent-child ordering is maintained.'],
    ['What is the time complexity of inserting into a binary heap?', 'O(log n)', 'O(1) always', 'O(n log n)', 'O(n²)', 'The new item may move up a heap-height number of levels.'],
    ['What does Java PriorityQueue return from peek() by default?', 'The least element under its ordering', 'The most recently inserted element', 'A random element', 'The full backing array', 'Java’s default PriorityQueue is a min-priority queue.'],
    ['How do you find the k largest values with a bounded min-heap?', 'Keep the largest k seen and evict the smallest', 'Keep every value in a stack', 'Sort the input after each insertion', 'Use a max-heap of size n for every case', 'The heap root is the smallest retained candidate and is replaced when a larger value arrives.'],
    ['What is the time complexity of removing the heap root?', 'O(log n)', 'O(1) always', 'O(n²)', 'O(n log n) for every removal', 'Replacing the root and sifting down takes heap height.'],
    ['Why combine a frequency map with a heap for top-k frequent items?', 'The map counts values and the heap orders candidate frequencies', 'The heap stores string prefixes only', 'The map performs a sorted traversal', 'The map removes duplicate keys from the heap automatically', 'Each structure handles a different part of ranking the values.']
  ]],
  ['phase-15','Hashing',[
    ['What is a HashMap useful for in frequency counting?', 'Mapping each value to its count', 'Keeping values in sorted order', 'Finding a graph’s shortest path', 'Reversing a linked list', 'A key-to-count map updates each observed value’s frequency.'],
    ['What is a hash collision?', 'Different keys map to the same bucket or hash location', 'Two values are equal', 'A key is missing', 'The map is sorted twice', 'A finite table cannot assign a unique slot to every possible key.'],
    ['What does HashSet membership testing commonly provide on average?', 'O(1)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)', 'Hashing gives expected constant-time lookup under typical distribution assumptions.'],
    ['Which pattern counts how many times each integer occurs?', 'Increment map[value] for each input value', 'Sort the map keys before every increment', 'Use a stack and discard duplicates', 'Store only the first input value', 'Each occurrence increments the frequency associated with its key.'],
    ['Why is a hash table’s expected complexity not an absolute worst-case guarantee?', 'Many keys can collide and require extra work', 'It only stores positive keys', 'It cannot resize', 'It always scans the full input twice', 'Collision behavior and implementation details affect worst-case lookup cost.'],
    ['How can a set help find the longest consecutive sequence?', 'Start runs only at values with no predecessor in the set', 'Sort the set after every query', 'Check only even values', 'Use the maximum value as the sequence length', 'Only run starts are extended, so each value is processed a bounded number of times.']
  ]],
  ['phase-16','Graphs',[
    ['What does an adjacency list store?', 'The neighbors of each vertex', 'Only the graph’s largest edge', 'A sorted path for every pair', 'The tree height', 'Each vertex maps to the vertices connected by its outgoing edges.'],
    ['Which data structure gives BFS its level-by-level order?', 'Queue', 'Stack', 'HashMap only', 'Priority queue in all cases', 'BFS processes vertices in order of discovery distance.'],
    ['When is ordinary Dijkstra’s algorithm correct?', 'All edge weights are non-negative', 'Every edge is negative', 'The graph has no vertices', 'Only when the graph is a tree', 'Greedy settling of the minimum tentative distance depends on non-negative edge weights.'],
    ['What does topological sorting require?', 'A directed acyclic graph', 'An undirected complete graph', 'A graph with negative cycles', 'A binary tree only', 'A directed cycle makes a topological order impossible.'],
    ['What does disjoint set union efficiently track?', 'Connected components under repeated unions', 'Shortest weighted paths', 'Tree traversal order', 'String prefixes', 'Find and union operations maintain component membership.'],
    ['What is a minimum spanning tree’s goal in a connected weighted undirected graph?', 'Connect every vertex with minimum total edge weight and no cycle', 'Find the shortest path from every source', 'Maximize the number of cycles', 'Visit only the lowest-weight vertex', 'A spanning tree connects all vertices using n−1 edges with minimal total weight.']
  ]],
  ['phase-17','Dynamic Programming',[
    ['When is dynamic programming a good fit?', 'Overlapping subproblems and reusable optimal substructure', 'The input is always sorted', 'Every choice is independent and unique', 'The answer is a single array index', 'DP reuses results of repeated subproblems to avoid recomputation.'],
    ['What is memoization?', 'Top-down recursion with cached subproblem results', 'Bottom-up sorting of all inputs', 'A greedy choice at each index', 'A hash function for strings only', 'A computed state is stored and reused when requested again.'],
    ['What is tabulation?', 'Fill states iteratively from known base cases', 'Recurse without a base case', 'Store only the final answer', 'Enumerate every permutation', 'Bottom-up order ensures dependencies are ready before each state.'],
    ['In 0/1 knapsack, what choice is considered for each item?', 'Take it once or skip it', 'Take any fraction of it', 'Take it an unlimited number of times', 'Sort it by value and always accept', 'The 0/1 constraint makes each item available at most once.'],
    ['What does an LIS dynamic program usually track?', 'The best increasing subsequence length ending at each index', 'The longest substring in a graph', 'The minimum edge weight', 'The number of stack operations', 'A state per ending index extends earlier smaller values.'],
    ['Why can some DP use O(1) or O(n) rolling space?', 'Only a small number of previous state layers are needed', 'Every state is identical', 'Memoization is impossible', 'The input has no elements', 'If a transition reads only recent layers, older storage can be discarded.']
  ]],
  ['phase-18','Tries',[
    ['What does each edge in a character trie usually represent?', 'One character in a prefix path', 'One array index', 'A whole graph component', 'A heap priority', 'Following characters from the root spells a prefix or word.'],
    ['How is a complete word distinguished from a prefix in a trie?', 'A terminal marker on the ending node', 'The node must be a leaf', 'The word must be sorted', 'A second root is created', 'A word may end at a node that also has children.'],
    ['What is the typical lookup time for a trie word of length L?', 'O(L)', 'O(n²)', 'O(log L) regardless of alphabet', 'O(2ᴸ)', 'Lookup follows one edge per character.'],
    ['Why can tries support prefix search efficiently?', 'All words sharing a prefix share its path from the root', 'Every prefix is stored in sorted arrays', 'The root contains every answer', 'They only work for numeric keys', 'The prefix path identifies the matching subtree.'],
    ['What is a bitwise trie commonly used for?', 'Maximum XOR queries over integer bit patterns', 'Sorting strings lexicographically', 'Finding tree diameter', 'Counting graph components', 'Greedy opposite-bit choices can maximize XOR from the most significant bit down.'],
    ['What is a common trie memory trade-off?', 'Fast prefix operations can use many nodes', 'It cannot store repeated prefixes', 'Every query is O(n²)', 'It requires sorted input', 'Shared paths help time but each distinct prefix may allocate a node.']
  ]],
  ['phase-19','Advanced Topics',[
    ['What does a segment tree support efficiently after O(n) to O(n log n) construction?', 'Range queries and point updates in O(log n)', 'Only stack push and pop', 'Only string equality', 'Only full-array sorting', 'Each operation visits a logarithmic number of tree nodes.'],
    ['What is the main idea behind KMP string matching?', 'Use prefix-suffix information to skip redundant comparisons', 'Sort the text before each character', 'Build a binary search tree of bytes', 'Try every substring from scratch', 'The LPS table preserves useful partial-match knowledge.'],
    ['What does a Fenwick tree commonly maintain?', 'Prefix aggregates with point updates', 'All graph paths', 'A linked list cycle', 'A set of permutations', 'Binary indexed tree operations update and query prefix ranges efficiently.'],
    ['What is a bitmask often used to represent in DP?', 'A subset of a small indexed set', 'A linked list pointer', 'A floating-point value', 'A tree traversal order', 'Each bit records whether the corresponding element or state is included.'],
    ['Why is Mo’s algorithm useful for some range-query problems?', 'Reorder offline queries to reduce pointer movement', 'Answer online shortest paths', 'Sort each range independently', 'Build a trie for every range', 'Block ordering amortizes changes to a maintained range state.'],
    ['What should be checked before selecting an advanced technique?', 'Its assumptions and complexity fit the problem constraints', 'Its name sounds familiar', 'The input has a multiple of four elements', 'It avoids all data structures', 'Technique choice must follow the problem’s operations, limits and required guarantees.']
  ]]
];

FOCUSLY_DSA_PHASE_QUIZZES.forEach(([id, title, items]) => {
  window.FOCUSLY_QUIZZES.dsa.push(focuslyPhaseQuiz('dsa', id, title + ' · Checkpoint', items));
});

const FOCUSLY_FLUTTER_PHASE_QUIZZES = [
  ['phase-2','Dart Fundamentals',[
    ['What is the key difference between final and const in Dart?', 'final is assigned once at runtime; const is a compile-time constant', 'final can change; const cannot be read', 'const is only for strings', 'final creates a class', 'const values must be known at compile time while final can be initialized at runtime.'],
    ['What does a nullable Dart type such as String? allow?', 'A String value or null', 'Only an empty string', 'Any type without checking', 'A list of strings', 'The question mark marks the variable as nullable.'],
    ['Which collection stores ordered values and permits duplicates?', 'List', 'Set', 'Map keys', 'Enum', 'Lists are indexed ordered collections and can contain repeated values.'],
    ['What does await do inside an async function?', 'Wait for a Future result without blocking the event loop', 'Turn every function into synchronous code', 'Create a new isolate automatically', 'Convert a Stream into a List', 'await suspends that async function until the Future settles.'],
    ['What does a Dart Map associate?', 'Keys with values', 'Indices with widgets only', 'Classes with constructors only', 'Streams with listeners only', 'A map lookup retrieves a value by its key.'],
    ['When can a Stream be more suitable than a Future?', 'When values arrive over time as multiple events', 'When there is exactly one immediate value', 'When no asynchronous work exists', 'When a number must be rounded', 'A stream can emit zero or more events during its lifetime.']
  ]],
  ['phase-3','Flutter Fundamentals',[
    ['What is a Flutter widget?', 'An immutable description of part of the user interface', 'A database row', 'A native operating system process', 'A mutable canvas pixel', 'Widgets describe configuration that Flutter uses to build the interface.'],
    ['When should a widget generally be StatefulWidget?', 'When its displayed state changes during its lifetime', 'When it has a Text child', 'Whenever it is inside a Column', 'Only when it makes a network request', 'Mutable UI state belongs in a state object that triggers rebuilds.'],
    ['What does setState signal?', 'That the widget state changed and its UI should rebuild', 'That the app should close', 'That a route should be deleted', 'That the Dart SDK should update', 'setState schedules a rebuild of the associated stateful widget.'],
    ['What is Scaffold commonly used for?', 'A Material page structure with app bar, body and related slots', 'A JSON parser', 'A database transaction', 'A custom compiler', 'Scaffold provides a standard Material screen layout.'],
    ['How does Flutter’s box layout model generally work?', 'Constraints go down, sizes go up, parent sets position', 'Children choose every parent size and position', 'Pixels flow from screen edges to the root', 'Widgets always receive infinite width', 'Parent constraints bound child size; parents then position the sized child.'],
    ['What is Navigator used for?', 'Managing a stack of routes or screens', 'Managing Dart package versions', 'Drawing a custom font', 'Starting a background isolate', 'Navigator pushes and pops routes in an application’s navigation stack.']
  ]],
  ['phase-4','State Management',[
    ['What does a ConsumerWidget provide in Riverpod?', 'A widget that can read providers through WidgetRef', 'A database schema', 'A replacement for MaterialApp', 'A network socket', 'ConsumerWidget exposes a ref for provider interaction.'],
    ['When is ref.watch typically used?', 'To subscribe so the widget rebuilds when the provider changes', 'To read a value once without listening', 'To delete a provider', 'To navigate to a route', 'watch establishes a reactive dependency.'],
    ['When is ref.read typically appropriate?', 'For an imperative one-time action such as a button callback', 'To rebuild on every provider change', 'Only in a constructor', 'To declare a provider', 'read obtains the current value without subscribing.'],
    ['What does ProviderScope do?', 'Makes Riverpod providers available to a widget subtree', 'Creates a Flutter project', 'Stores images in assets', 'Replaces the widget tree', 'The app needs a ProviderScope ancestor for provider containers.'],
    ['What does AsyncValue help represent?', 'Loading, data and error states of asynchronous provider output', 'Only a boolean toggle', 'A list of routes', 'A widget’s pixel size', 'AsyncValue gives explicit branches for async status.'],
    ['Why should UI state and business logic be separated?', 'It makes behavior easier to test and reuse', 'It avoids all rebuilds', 'It guarantees zero bugs', 'It removes the need for models', 'Clear boundaries make state transitions and presentation easier to reason about.']
  ]],
  ['phase-5','Data & Backend Integration',[
    ['What should a network-backed screen show while its request is pending?', 'A loading state', 'A false success message', 'An empty error with no context', 'A completed state before the response', 'Users need feedback while asynchronous work is in progress.'],
    ['What is a FutureBuilder designed to react to?', 'A Future’s waiting, success or error state', 'A synchronous integer only', 'A route stack', 'A local file path only', 'FutureBuilder rebuilds based on the Future snapshot.'],
    ['Why parse JSON into typed models?', 'To validate and access response fields predictably', 'To guarantee the network is fast', 'To avoid HTTP status codes', 'To remove all null values automatically', 'Typed models make expected fields and conversions explicit.'],
    ['What should an HTTP client do when a response status is unsuccessful?', 'Surface an error state and handle the status', 'Assume the JSON is correct', 'Mark the lesson complete', 'Retry forever without a limit', 'Status codes and exceptions need explicit user-facing error handling.'],
    ['What is a repository layer useful for?', 'Separating data access from widgets and business logic', 'Drawing icons', 'Managing animation frames', 'Replacing async code', 'A repository centralizes how the app obtains and persists domain data.'],
    ['Why avoid doing complex network work directly inside build()?','Build may run often, so work should be managed outside repeated rendering','build runs once per app','Network requests are synchronous','Widgets cannot display network data','Side effects in build can repeat unexpectedly on rebuild.']
  ]],
  ['phase-6','Advanced Flutter',[
    ['What does LayoutBuilder provide?', 'Constraints available from the parent during layout', 'The device’s GPS position', 'A database transaction', 'A provider cache only', 'Its builder receives the parent’s BoxConstraints.'],
    ['Why use go_router or another declarative router?', 'To define routes, parameters and navigation rules centrally', 'To replace all widgets with strings', 'To compile Dart to JavaScript only', 'To store user passwords in the widget tree', 'A router keeps application navigation structure explicit and composable.'],
    ['What is an interceptor commonly used for in Dio?', 'Applying shared request or response handling', 'Drawing a custom painter', 'Sorting a ListView', 'Creating a provider scope', 'Interceptors can add headers, logging and centralized error handling.'],
    ['Why should a stateful widget clean up controllers or subscriptions?', 'To avoid leaks and callbacks after disposal', 'To improve image resolution', 'To keep the widget mounted forever', 'To guarantee every request succeeds', 'dispose releases resources owned by the widget.'],
    ['What should a responsive layout adapt to?', 'Available constraints and screen size', 'Only the emulator brand', 'The current source-file line count', 'A fixed desktop width on every device', 'LayoutBuilder and MediaQuery can inform adaptive structure.'],
    ['What is a useful reason to write widget tests?', 'Verify visible behavior and interactions in the widget tree', 'Guarantee production has no defects', 'Replace all manual testing', 'Avoid defining expected behavior', 'Widget tests can assert rendered state and user interactions.']
  ]],
  ['phase-7','Deployment',[
    ['What does a release build optimize for?', 'Distribution and performance rather than interactive debugging', 'Hot reload only', 'Verbose debug overlays', 'Changing source code at runtime', 'Release mode is built for deployment and normally omits debug tooling.'],
    ['Why must Android app signing be configured?', 'To identify and authorize the publisher of the app package', 'To make widgets responsive', 'To generate Dart models', 'To enable hot reload', 'A signed package is required for trusted installation and store updates.'],
    ['What is a build flavor used for?', 'Separating environment-specific app configurations', 'Changing every button color at runtime', 'Replacing tests with screenshots', 'Sorting dependencies alphabetically', 'Flavors can distinguish development, staging and production settings.'],
    ['Why should API secrets not be embedded in a mobile client?', 'They can be extracted from a distributed app', 'They make network requests asynchronous', 'They prevent the app from compiling', 'They are automatically encrypted by Dart', 'Client bundles can be inspected, so sensitive credentials belong on a trusted server.'],
    ['What should be checked before publishing a Flutter app?', 'Release build, signing, permissions and target-device behavior', 'Only the app icon', 'Only the debug console', 'That all buttons use the same color', 'A release checklist covers build configuration, security and device compatibility.'],
    ['Why keep a version code or build number increasing?', 'Stores use it to distinguish successive releases', 'It controls widget nesting', 'It signs the package by itself', 'It changes the app’s display name automatically', 'Release platforms need a monotonically updated build identifier.']
  ]]
];

FOCUSLY_FLUTTER_PHASE_QUIZZES.forEach(([id, title, items]) => {
  window.FOCUSLY_QUIZZES.flutter.push(focuslyPhaseQuiz('flutter', id, title + ' · Checkpoint', items));
});
