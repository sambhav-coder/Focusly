// Focusly Curriculum & Roadmap Data for Sambhav
// All external DSA links point to free submission platforms (LeetCode, GFG, Naukri Code360) — zero TUF Plus paywalls.

const FOCUSLY_DATA = {
  dsa: {
    id: 'dsa',
    title: 'DSA Mastery (Java + Striver A2Z)',
    subtitle: 'Kunal Kushwaha Java DSA × Striver A2Z Sheet — 15-Day Sprint + 18-Step Roadmap',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ',
    days: [
      {
        day: 1,
        title: 'Java Setup, I/O, Datatypes & Flowcharts',
        kunalTopic: 'Intro to Programming, Flow of Program & First Java Program',
        duration: '~1 hr 30 min',
        videoType: 'youtube',
        videoId: 'TAtrPoaJ7gc',
        timeline: [
          { time: '00:00', label: 'How Java works (JDK, JRE, JVM) & File Structure' },
          { time: '18:30', label: 'Input/Output with Scanner & Primitive Datatypes' },
          { time: '42:00', label: 'Type Casting, Promotion & Basic Debugging' }
        ],
        tasks: [
          {
            id: 'dsa-d1-t1',
            title: 'User Input / Output (Striver A2Z Step 1.1)',
            desc: 'Practice reading integers/strings and printing output cleanly in Java.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/java-inputoutput/1'
          },
          {
            id: 'dsa-d1-t2',
            title: 'Data Types & Size Check (Striver A2Z Step 1.1)',
            desc: 'Return the byte size of Character, Integer, Long, Float, Double.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/data-type-1666706751/1'
          },
          {
            id: 'dsa-d1-t3',
            title: 'If-Else Decision Making (Striver A2Z Step 1.1)',
            desc: 'Compare two integers n and m and return lesser/equal/greater.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/java-if-else-decision-making0924/0'
          }
        ]
      },
      {
        day: 2,
        title: 'Conditionals, Loops & Switch Statements',
        kunalTopic: 'Conditionals and Loops + Calculator Program',
        duration: '~1 hr 15 min',
        videoType: 'youtube',
        videoId: 'ldYLYRNaucM',
        timeline: [
          { time: '00:00', label: 'if-else & Multiple Checks' },
          { time: '19:00', label: 'for, while, do-while Loops & Fibonacci' },
          { time: '45:00', label: 'Count Digits, Reverse Number & Calculator App' }
        ],
        tasks: [
          {
            id: 'dsa-d2-t1',
            title: 'Switch Statement (Striver A2Z Step 1.1)',
            desc: 'Compute area of circle or rectangle based on choice.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/java-switch-case-statement3529/1'
          },
          {
            id: 'dsa-d2-t2',
            title: 'Nth Fibonacci Number (Striver A2Z Step 1.1)',
            desc: 'Find the Nth Fibonacci number using loops.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/fibonacci-number/'
          },
          {
            id: 'dsa-d2-t3',
            title: 'While Loop - Print Table Reverse (Striver A2Z Step 1.1)',
            desc: 'Print multiplication table of n in reverse using while loop.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/while-loop-printtable-java/1'
          }
        ]
      },
      {
        day: 3,
        title: 'Functions, Scope, Overloading & Patterns',
        kunalTopic: 'Functions / Methods in Java + Pattern Trick',
        duration: '~1 hr 40 min',
        videoType: 'youtube',
        videoId: 'vvanI8NRlSI',
        timeline: [
          { time: '00:00', label: 'Method Syntax, Return Types & Pass-by-Value' },
          { time: '32:00', label: 'Block Scope, Shadowing & Varargs' },
          { time: '55:00', label: 'Method Overloading, Prime & Armstrong Numbers' }
        ],
        tasks: [
          {
            id: 'dsa-d3-t1',
            title: 'Pass by Value vs Reference (Striver A2Z Step 1.1)',
            desc: 'Understand Java parameter passing in competitive problems.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/pass-by-reference-and-value/1'
          },
          {
            id: 'dsa-d3-t2',
            title: 'Pattern Printing (Watch Kunal Pattern Trick video Nt-qa_SuBHM)',
            desc: 'Solve classic star & number patterns (Step 1.2 of Striver A2Z).',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/square-pattern/1'
          },
          {
            id: 'dsa-d3-t3',
            title: 'Armstrong Numbers (Striver A2Z Step 1.4)',
            desc: 'Check whether a 3-digit or n-digit number is Armstrong.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/armstrong-numbers2727/1'
          }
        ]
      },
      {
        day: 4,
        title: 'Basic Maths for DSA (Digits, GCD, Primes)',
        kunalTopic: 'Math for DSA + Number Manipulation',
        duration: '~1 hr 15 min',
        videoType: 'youtube',
        videoId: 'lsOOs5J8ycw',
        timeline: [
          { time: '00:00', label: 'Pattern Matrix Intuition (Rows, Cols, Formula)' },
          { time: '25:00', label: 'Digit Extraction, Modulo & Division Tricks' },
          { time: '45:00', label: 'Prime Check & Euclidean GCD' }
        ],
        tasks: [
          {
            id: 'dsa-d4-t1',
            title: 'Count Digits (Striver A2Z Step 1.4)',
            desc: 'Count digits in N that evenly divide N.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/count-digits5716/1'
          },
          {
            id: 'dsa-d4-t2',
            title: 'Reverse Integer (Striver A2Z Step 1.4)',
            desc: 'Reverse 32-bit signed integer with overflow check.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/reverse-integer/'
          },
          {
            id: 'dsa-d4-t3',
            title: 'Palindrome Number (Striver A2Z Step 1.4)',
            desc: 'Check if integer x is a palindrome without string conversion.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/palindrome-number/'
          },
          {
            id: 'dsa-d4-t4',
            title: 'LCM and GCD (Striver A2Z Step 1.4)',
            desc: 'Find LCM and GCD using Euclidean algorithm.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/lcm-and-gcd4516/1'
          }
        ]
      },
      {
        day: 5,
        title: 'Arrays, ArrayList & Basic Array Operations',
        kunalTopic: 'Introduction to Arrays and ArrayList in Java',
        duration: '~1 hr 35 min',
        videoType: 'youtube',
        videoId: 'n60Dn0UsbEk',
        timeline: [
          { time: '00:00', label: 'How Arrays are Stored in Heap & Stack Memory' },
          { time: '30:00', label: '2D Arrays & Dynamic Column Sizes' },
          { time: '55:00', label: 'ArrayList Internal Working & Reversing Arrays' }
        ],
        tasks: [
          {
            id: 'dsa-d5-t1',
            title: 'Largest Element in Array (Striver A2Z Step 3.1)',
            desc: 'Find the maximum element in an array in O(N).',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/largest-element-in-array4009/1'
          },
          {
            id: 'dsa-d5-t2',
            title: 'Second Largest Element (Striver A2Z Step 3.1)',
            desc: 'Find second largest without sorting in one pass.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/second-largest3735/1'
          },
          {
            id: 'dsa-d5-t3',
            title: 'Check if Array is Sorted and Rotated (Striver A2Z Step 3.1)',
            desc: 'Verify non-decreasing order with at most one rotation drop.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/check-if-array-is-sorted-and-rotated/'
          }
        ]
      },
      {
        day: 6,
        title: 'Linear Search & Easy Array Patterns',
        kunalTopic: 'Linear Search Algorithm - Theory + Code + Questions',
        duration: '~1 hr 15 min',
        videoType: 'youtube',
        videoId: '_HRA37X8N_Q',
        timeline: [
          { time: '00:00', label: 'Linear Search Time/Space Complexity' },
          { time: '22:00', label: 'Search in Strings & 2D Arrays' },
          { time: '48:00', label: 'Even Digits & Richest Customer Wealth' }
        ],
        tasks: [
          {
            id: 'dsa-d6-t1',
            title: 'Find Numbers with Even Number of Digits',
            desc: 'Solved directly in Kunal video — use Math.log10 optimization.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/find-numbers-with-even-number-of-digits/'
          },
          {
            id: 'dsa-d6-t2',
            title: 'Remove Duplicates from Sorted Array (Striver A2Z Step 3.1)',
            desc: 'Use two-pointer in-place overwrite.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/'
          },
          {
            id: 'dsa-d6-t3',
            title: 'Move Zeroes to End (Striver A2Z Step 3.1)',
            desc: 'Maintain relative order of non-zero elements in-place.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/move-zeroes/'
          },
          {
            id: 'dsa-d6-t4',
            title: 'Missing Number (Striver A2Z Step 3.1)',
            desc: 'Solve using XOR or sum formula in O(N) time, O(1) space.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/missing-number/'
          }
        ]
      },
      {
        day: 7,
        title: 'Binary Search Theory & 1D Classic Problems',
        kunalTopic: 'Binary Search Algorithm - Theory + Code',
        duration: '~1 hr 25 min',
        videoType: 'youtube',
        videoId: 'f6UU7V3szVw',
        timeline: [
          { time: '00:00', label: 'Why Binary Search is O(log N) & Overflow-Safe Mid' },
          { time: '28:00', label: 'Order-Agnostic Binary Search' },
          { time: '50:00', label: 'Ceiling, Floor & First/Last Position' }
        ],
        tasks: [
          {
            id: 'dsa-d7-t1',
            title: 'Binary Search (Striver A2Z Step 4.1)',
            desc: 'Classic target lookup in sorted array.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/binary-search/'
          },
          {
            id: 'dsa-d7-t2',
            title: 'Search Insert Position (Striver A2Z Step 4.1)',
            desc: 'Implement lower bound using binary search.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/search-insert-position/'
          },
          {
            id: 'dsa-d7-t3',
            title: 'First and Last Position of Element (Striver A2Z Step 4.1)',
            desc: 'Run two binary searches for lower & upper bounds.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/'
          },
          {
            id: 'dsa-d7-t4',
            title: 'Peak Index in a Mountain Array (Striver A2Z Step 4.1)',
            desc: 'Find peak element in O(log N).',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/peak-index-in-a-mountain-array/'
          }
        ]
      },
      {
        day: 8,
        title: 'Binary Search on Rotated Arrays & 2D Matrices',
        kunalTopic: 'Binary Search in 2D Arrays + Rotated BS',
        duration: '~1 hr 15 min',
        videoType: 'youtube',
        videoId: 'W9QJ8HaRvJQ',
        timeline: [
          { time: '00:00', label: 'Matrix Search Basics' },
          { time: '05:06', label: 'Row-Column Sorted Matrix (Staircase Search)' },
          { time: '22:41', label: 'Strictly Sorted 2D Matrix via Flattened Binary Search' }
        ],
        tasks: [
          {
            id: 'dsa-d8-t1',
            title: 'Search in Rotated Sorted Array (Striver A2Z Step 4.1)',
            desc: 'Identify sorted half and eliminate the other half.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/'
          },
          {
            id: 'dsa-d8-t2',
            title: 'Find Minimum in Rotated Sorted Array (Striver A2Z Step 4.1)',
            desc: 'Track minimum from the sorted half.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/'
          },
          {
            id: 'dsa-d8-t3',
            title: 'Search a 2D Matrix (Striver A2Z Step 4.3)',
            desc: 'Map 1D index to (mid / cols, mid % cols).',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/search-a-2d-matrix/'
          }
        ]
      },
      {
        day: 9,
        title: 'Bubble Sort & Selection Sort (A2Z Step 2.1)',
        kunalTopic: 'Bubble Sort & Selection Sort Theory + Code',
        duration: '~1 hr 10 min',
        videoType: 'youtube',
        videoId: 'F5MZyqRp_IM',
        timeline: [
          { time: '00:00', label: 'Bubble Sort Intuition, Swapping & Early Exit Flag' },
          { time: '24:00', label: 'Stability in Sorting Algorithms' },
          { time: '40:00', label: 'Selection Sort (Watch Nd4SaisauZM next)' }
        ],
        tasks: [
          {
            id: 'dsa-d9-t1',
            title: 'Bubble Sort (Striver A2Z Step 2.1)',
            desc: 'Implement in-place O(N^2) Bubble Sort with swapped flag.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/bubble-sort/1'
          },
          {
            id: 'dsa-d9-t2',
            title: 'Selection Sort (Striver A2Z Step 2.1)',
            desc: 'Select minimum element and place at front.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/selection-sort/1'
          },
          {
            id: 'dsa-d9-t3',
            title: 'Sort Colors / 0s 1s 2s (Striver A2Z Step 3.2)',
            desc: 'Dutch National Flag 3-pointer algorithm.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/sort-colors/'
          }
        ]
      },
      {
        day: 10,
        title: 'Insertion Sort & Cycle Sort (Amazon/Google Qs)',
        kunalTopic: 'Insertion Sort Algorithm - Theory + Code (companion video: Cycle Sort — youtube.com/watch?v=JfinxytTYFQ)',
        duration: '~1 hr 30 min',
        videoType: 'youtube',
        videoId: 'By_5-RRqVeE',
        timeline: [
          { time: '00:00', label: 'Insertion Sort theory, code & complexity' },
          { time: '30:40', label: 'Next: Cycle Sort pattern (youtube.com/watch?v=JfinxytTYFQ)' },
          { time: '45:00', label: 'Cycle Sort: numbers in range [1, N] → Find Duplicate & First Missing Positive' }
        ],
        tasks: [
          {
            id: 'dsa-d10-t1',
            title: 'Insertion Sort (Striver A2Z Step 2.1)',
            desc: 'Insert each element into its correct sorted prefix position.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/insertion-sort/1'
          },
          {
            id: 'dsa-d10-t2',
            title: 'Find the Duplicate Number (Cycle Sort)',
            desc: 'Solve in O(N) time and O(1) space.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/find-the-duplicate-number/'
          },
          {
            id: 'dsa-d10-t3',
            title: 'Find All Numbers Disappeared in an Array',
            desc: 'Classic Cycle Sort placement check.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/'
          },
          {
            id: 'dsa-d10-t4',
            title: 'First Missing Positive (Hard)',
            desc: 'Ignore negatives and > N, place positives at index val - 1.',
            difficulty: 'Hard',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/first-missing-positive/'
          }
        ]
      },
      {
        day: 11,
        title: 'Strings, StringBuilder & Immutability (A2Z Step 5)',
        kunalTopic: 'Strings and StringBuilder in Java',
        duration: '~1 hr 25 min',
        videoType: 'youtube',
        videoId: 'zL1DPZ0Ovlo',
        timeline: [
          { time: '00:00', label: 'String Pool, Immutability & == vs .equals()' },
          { time: '32:00', label: 'Why StringBuilder is O(N) vs String Concatenation O(N^2)' },
          { time: '55:00', label: 'Palindrome Check & String Methods' }
        ],
        tasks: [
          {
            id: 'dsa-d11-t1',
            title: 'Valid Palindrome (Striver A2Z Step 1.5 / 5.1)',
            desc: 'Two pointers ignoring non-alphanumeric characters.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/valid-palindrome/'
          },
          {
            id: 'dsa-d11-t2',
            title: 'Reverse Words in a String (Striver A2Z Step 5.1)',
            desc: 'Trim spaces and reverse word order cleanly.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/reverse-words-in-a-string/'
          },
          {
            id: 'dsa-d11-t3',
            title: 'Valid Anagram (Striver A2Z Step 5.1)',
            desc: 'Frequency array of size 26.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/valid-anagram/'
          },
          {
            id: 'dsa-d11-t4',
            title: 'Longest Common Prefix (Striver A2Z Step 5.1)',
            desc: 'Compare characters vertically or sort first/last strings.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/longest-common-prefix/'
          }
        ]
      },
      {
        day: 12,
        title: 'Medium Arrays: Two Sum, Kadane & Majority Element',
        kunalTopic: 'Array Interview Patterns + HashMap/Two-Pointer Intuition',
        duration: '~1 hr 20 min',
        videoType: 'youtube',
        videoId: 'n60Dn0UsbEk',
        timeline: [
          { time: '00:00', label: 'Review Array Traversal & Two-Pointer Patterns' },
          { time: '35:00', label: 'Prefix Sums & Subarray Thinking' },
          { time: '55:00', label: 'In-Place Array Swapping' }
        ],
        tasks: [
          {
            id: 'dsa-d12-t1',
            title: 'Two Sum (Striver A2Z Step 3.2)',
            desc: 'Use HashMap for O(N) lookup.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/two-sum/'
          },
          {
            id: 'dsa-d12-t2',
            title: 'Maximum Subarray — Kadane Algorithm (Striver A2Z Step 3.2)',
            desc: 'Reset running sum when negative.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/maximum-subarray/'
          },
          {
            id: 'dsa-d12-t3',
            title: 'Majority Element — Moore Voting (Striver A2Z Step 3.2)',
            desc: 'Find element appearing > N/2 times in O(1) space.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/majority-element/'
          },
          {
            id: 'dsa-d12-t4',
            title: 'Best Time to Buy and Sell Stock (Striver A2Z Step 3.2)',
            desc: 'Track minimum price so far and max profit.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/'
          }
        ]
      },
      {
        day: 13,
        title: 'Introduction to Recursion & Call Stack',
        kunalTopic: 'Introduction to Recursion - Learn In The Best Way',
        duration: '~1 hr 20 min',
        videoType: 'youtube',
        videoId: 'M2uO2nMT0Bk',
        timeline: [
          { time: '00:00', label: 'How Function Calls Work in Stack Memory' },
          { time: '25:00', label: 'Base Condition & Recurrence Relation' },
          { time: '50:00', label: 'Fibonacci Recursion Tree & Binary Search via Recursion' }
        ],
        tasks: [
          {
            id: 'dsa-d13-t1',
            title: 'Print 1 to N Without Loop (Striver A2Z Step 1.5)',
            desc: 'Understand head vs tail recursion.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/print-1-to-n-without-using-loops-1587115620/1'
          },
          {
            id: 'dsa-d13-t2',
            title: 'Sum of First N Terms (Striver A2Z Step 1.5)',
            desc: 'Practice functional vs parameterized recursion.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/sum-of-first-n-terms5843/1'
          },
          {
            id: 'dsa-d13-t3',
            title: 'Power of Two (Recursion)',
            desc: 'Check recursively if n is a power of 2.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/power-of-two/'
          }
        ]
      },
      {
        day: 14,
        title: 'Recursion Level 1 (Digits, Reverse, Steps)',
        kunalTopic: 'Recursion - Level 1 Questions',
        duration: '~1 hr 15 min',
        videoType: 'youtube',
        videoId: 'JxILxTwHukM',
        timeline: [
          { time: '00:00', label: 'Concept of Passing Numbers (n-- vs --n)' },
          { time: '22:00', label: 'Sum & Product of Digits' },
          { time: '45:00', label: 'Reverse a Number, Count Zeros & Reduce to Zero' }
        ],
        tasks: [
          {
            id: 'dsa-d14-t1',
            title: 'Number of Steps to Reduce a Number to Zero',
            desc: 'Solved in Kunal video — recursive step counter.',
            difficulty: 'Easy',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/number-of-steps-to-reduce-a-number-to-zero/'
          },
          {
            id: 'dsa-d14-t2',
            title: 'Pow(x, n) (Striver A2Z Step 7.1)',
            desc: 'Binary exponentiation using recursion in O(log N).',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/powx-n/'
          },
          {
            id: 'dsa-d14-t3',
            title: 'Factorial Less Than or Equal to N (Striver A2Z Step 1.5)',
            desc: 'Return all factorial numbers <= N.',
            difficulty: 'Easy',
            platform: 'GeeksforGeeks',
            url: 'https://www.geeksforgeeks.org/problems/find-all-factorial-numbers-less-than-or-equal-to-n3548/0'
          }
        ]
      },
      {
        day: 15,
        title: 'Recursion on Arrays & Sprint Checkpoint',
        kunalTopic: 'Recursion - Array Questions (Theory + Code)',
        duration: '~1 hr 10 min',
        videoType: 'youtube',
        videoId: 'sTdiMLom00U',
        timeline: [
          { time: '00:00', label: 'Check if Array is Sorted Using Recursion' },
          { time: '20:00', label: 'Linear Search & Returning ArrayList in Recursion' },
          { time: '48:00', label: 'Rotated Binary Search Using Recursion' }
        ],
        tasks: [
          {
            id: 'dsa-d15-t1',
            title: 'Subsets (Striver A2Z Step 7.2)',
            desc: 'Classic Pick / Not-Pick recursion tree.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/subsets/'
          },
          {
            id: 'dsa-d15-t2',
            title: 'Combination Sum (Striver A2Z Step 7.2)',
            desc: 'Unlimited pick recursion with target pruning.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/combination-sum/'
          },
          {
            id: 'dsa-d15-t3',
            title: 'Next Permutation (Striver A2Z Step 3.2)',
            desc: 'Find pivot, swap next greater, reverse suffix.',
            difficulty: 'Medium',
            platform: 'LeetCode',
            url: 'https://leetcode.com/problems/next-permutation/'
          }
        ]
      }
    ],
    a2zRoadmap: [
      {
        step: 'Step 1',
        title: 'Learn the Basics (I/O, Loops, Patterns, Basic Maths, Recursion, Hashing)',
        kunalCoverage: '100% Covered by Kunal Kushwaha (Videos 1–8 + Math + Recursion Intro)',
        problems: [
          { name: 'Count Digits', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/count-digits5716/1' },
          { name: 'Reverse Integer', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-integer/' },
          { name: 'Palindrome Number', platform: 'LeetCode', url: 'https://leetcode.com/problems/palindrome-number/' },
          { name: 'LCM And GCD', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/lcm-and-gcd4516/1' },
          { name: 'Valid Palindrome', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-palindrome/' },
          { name: 'Fibonacci Number', platform: 'LeetCode', url: 'https://leetcode.com/problems/fibonacci-number/' }
        ]
      },
      {
        step: 'Step 2',
        title: 'Learn Important Sorting Techniques (Bubble, Selection, Insertion, Merge, Quick)',
        kunalCoverage: '100% Covered by Kunal Kushwaha (Sorting Playlist Videos)',
        problems: [
          { name: 'Selection Sort', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/selection-sort/1' },
          { name: 'Bubble Sort', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/bubble-sort/1' },
          { name: 'Insertion Sort', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/insertion-sort/1' },
          { name: 'Merge Sort', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/merge-sort/1' },
          { name: 'Quick Sort', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/quick-sort/1' }
        ]
      },
      {
        step: 'Step 3',
        title: 'Solve Problems on Arrays (Easy → Medium → Hard)',
        kunalCoverage: '90% Covered by Kunal (Arrays + Cycle Sort). Supplement Hard Array Qs directly on LeetCode.',
        problems: [
          { name: 'Two Sum', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-sum/' },
          { name: 'Sort Colors', platform: 'LeetCode', url: 'https://leetcode.com/problems/sort-colors/' },
          { name: 'Majority Element', platform: 'LeetCode', url: 'https://leetcode.com/problems/majority-element/' },
          { name: 'Maximum Subarray (Kadane)', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-subarray/' },
          { name: 'Rotate Image', platform: 'LeetCode', url: 'https://leetcode.com/problems/rotate-image/' },
          { name: '3Sum', platform: 'LeetCode', url: 'https://leetcode.com/problems/3sum/' },
          { name: 'Merge Intervals', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-intervals/' }
        ]
      },
      {
        step: 'Step 4',
        title: 'Binary Search (1D, BS on Answers, 2D Arrays)',
        kunalCoverage: '100% Covered by Kunal (Best Binary Search explanation on YouTube!)',
        problems: [
          { name: 'Binary Search', platform: 'LeetCode', url: 'https://leetcode.com/problems/binary-search/' },
          { name: 'Search in Rotated Sorted Array', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
          { name: 'Koko Eating Bananas (BS on Answers)', platform: 'LeetCode', url: 'https://leetcode.com/problems/koko-eating-bananas/' },
          { name: 'Capacity To Ship Packages', platform: 'LeetCode', url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/' },
          { name: 'Aggressive Cows', platform: 'GFG', url: 'https://www.geeksforgeeks.org/problems/aggressive-cows/1' },
          { name: 'Search a 2D Matrix', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-a-2d-matrix/' }
        ]
      },
      {
        step: 'Step 5',
        title: 'Strings (Basic & Medium)',
        kunalCoverage: 'Covered by Kunal (Strings & StringBuilder)',
        problems: [
          { name: 'Reverse Words in a String', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-words-in-a-string/' },
          { name: 'Valid Anagram', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-anagram/' },
          { name: 'Isomorphic Strings', platform: 'LeetCode', url: 'https://leetcode.com/problems/isomorphic-strings/' },
          { name: 'Longest Palindromic Substring', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-palindromic-substring/' }
        ]
      },
      {
        step: 'Step 6',
        title: 'Learn LinkedList (1D, Doubly LL, Medium/Hard LL)',
        kunalCoverage: '100% Covered by Kunal (Linked List + Interview Qs)',
        problems: [
          { name: 'Reverse Linked List', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-linked-list/' },
          { name: 'Linked List Cycle', platform: 'LeetCode', url: 'https://leetcode.com/problems/linked-list-cycle/' },
          { name: 'Middle of the Linked List', platform: 'LeetCode', url: 'https://leetcode.com/problems/middle-of-the-linked-list/' },
          { name: 'Merge Two Sorted Lists', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' }
        ]
      },
      {
        step: 'Step 7',
        title: 'Recursion & Backtracking (Patternwise)',
        kunalCoverage: '100% Covered by Kunal (Subsets, Permutations, N-Queens, Sudoku)',
        problems: [
          { name: 'Subsets', platform: 'LeetCode', url: 'https://leetcode.com/problems/subsets/' },
          { name: 'Combination Sum', platform: 'LeetCode', url: 'https://leetcode.com/problems/combination-sum/' },
          { name: 'Permutations', platform: 'LeetCode', url: 'https://leetcode.com/problems/permutations/' },
          { name: 'N-Queens', platform: 'LeetCode', url: 'https://leetcode.com/problems/n-queens/' }
        ]
      },
      {
        step: 'Step 8–12',
        title: 'Bit Manipulation, Stacks & Queues, Sliding Window, Heaps, Greedy',
        kunalCoverage: 'Covered by Kunal (Bitwise, Stacks/Queues, Heaps). For Sliding Window & Greedy, solve A2Z directly.',
        problems: [
          { name: 'Valid Parentheses', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-parentheses/' },
          { name: 'Next Greater Element I', platform: 'LeetCode', url: 'https://leetcode.com/problems/next-greater-element-i/' },
          { name: 'Longest Substring Without Repeating Characters', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
          { name: 'Kth Largest Element in an Array', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
          { name: 'Assign Cookies (Greedy)', platform: 'LeetCode', url: 'https://leetcode.com/problems/assign-cookies/' }
        ]
      },
      {
        step: 'Step 13–14',
        title: 'Binary Trees & Binary Search Trees (BST)',
        kunalCoverage: '100% Covered by Kunal (Binary Trees, BST, AVL, Segment Trees)',
        problems: [
          { name: 'Binary Tree Level Order Traversal', platform: 'LeetCode', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
          { name: 'Maximum Depth of Binary Tree', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
          { name: 'Lowest Common Ancestor of a Binary Tree', platform: 'LeetCode', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
          { name: 'Validate Binary Search Tree', platform: 'LeetCode', url: 'https://leetcode.com/problems/validate-binary-search-tree/' }
        ]
      },
      {
        step: 'Step 15–16',
        title: 'Graphs & Dynamic Programming (DP) [CRITICAL GAP]',
        kunalCoverage: '⚠️ NOT on Kunal YouTube! Switch to Striver Free YouTube Graph & DP Playlists here.',
        problems: [
          { name: 'Number of Islands (Graph)', platform: 'LeetCode', url: 'https://leetcode.com/problems/number-of-islands/' },
          { name: 'Rotting Oranges (BFS)', platform: 'LeetCode', url: 'https://leetcode.com/problems/rotting-oranges/' },
          { name: 'Course Schedule (Topo Sort)', platform: 'LeetCode', url: 'https://leetcode.com/problems/course-schedule/' },
          { name: 'Climbing Stairs (1D DP)', platform: 'LeetCode', url: 'https://leetcode.com/problems/climbing-stairs/' },
          { name: 'House Robber (1D DP)', platform: 'LeetCode', url: 'https://leetcode.com/problems/house-robber/' },
          { name: 'Longest Common Subsequence (2D DP)', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-common-subsequence/' }
        ]
      },
      {
        step: 'Step 17–18',
        title: 'Tries & Advanced Strings',
        kunalCoverage: 'Use Striver Free YouTube Tries Playlist',
        problems: [
          { name: 'Implement Trie (Prefix Tree)', platform: 'LeetCode', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
          { name: 'Maximum XOR of Two Numbers in an Array', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/' }
        ]
      }
    ]
  },

  flutter: {
    id: 'flutter',
    title: 'Flutter Developer (Dart + Flutter)',
    subtitle: 'Rivaan Ranawat 20-Hr Course + Modern Flutter 3.24–3.29+ Updates — 15-Day Sprint',
    days: [
      {
        day: 1,
        title: 'Dart Basics: SDK, Variables, Operators & Control Flow',
        rivaanSection: '20-Hr Course: 00:00:00 → 01:46:06',
        duration: '1 hr 46 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 0,
        timestamps: [
          { sec: 0, time: '00:00:00', label: 'Course Overview & What is Dart' },
          { sec: 232, time: '00:03:52', label: 'Dart SDK Setup' },
          { sec: 1051, time: '00:17:31', label: 'Variables, final vs const, Null Safety' },
          { sec: 4295, time: '01:11:35', label: 'Control Flow (if/else, switch)' },
          { sec: 5872, time: '01:37:52', label: 'Exercise 1: Shipping Cost Calculator' }
        ],
        updates: [
          'Dart 3.x uses Sound Null Safety by default — never use --no-sound-null-safety.',
          'In Dart 3, switch expressions return values directly without break statements (e.g. final cost = switch (zone) { ... };).'
        ],
        tasks: [
          {
            id: 'fl-d1-t1',
            title: 'Watch 00:00:00 to 01:46:06 & Install Dart/VS Code',
            desc: 'Verify `dart --version` works in your terminal.',
            difficulty: 'Easy'
          },
          {
            id: 'fl-d1-t2',
            title: 'Practical Problem 1: Shipping Cost CLI',
            desc: 'Solve Rivaan Exercise 1 (01:37:52) using a Dart 3 switch expression instead of old switch-case.',
            difficulty: 'Easy'
          },
          {
            id: 'fl-d1-t3',
            title: 'Practical Problem 2: Nullable Grade Evaluator',
            desc: 'Write a function accepting `int? score` using `??` fallback and grading A/B/C/F.',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 2,
        title: 'Dart Loops, Functions, Arrow Syntax & Records',
        rivaanSection: '20-Hr Course: 01:46:06 → 02:46:53',
        duration: '1 hr 01 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 6366,
        timestamps: [
          { sec: 6366, time: '01:46:06', label: 'for, while, do-while Loops & break/continue' },
          { sec: 7849, time: '02:10:49', label: 'Functions, Named Parameters & Records' },
          { sec: 26386, time: '07:19:46', label: '(Bonus) Creating Records' },
          { sec: 26637, time: '07:23:57', label: '(Bonus) Patterns & Pattern Matching' }
        ],
        updates: [
          'Dart 3 introduces Records `(int, String)` so functions can return multiple values cleanly without creating dummy wrapper classes!'
        ],
        tasks: [
          {
            id: 'fl-d2-t1',
            title: 'Watch 01:46:06 to 02:46:53',
            desc: 'Master positional vs named required parameters in Dart.',
            difficulty: 'Easy'
          },
          {
            id: 'fl-d2-t2',
            title: 'Practical Problem: Expense Splitter Function',
            desc: 'Write `({double perPerson, double tip}) splitBill({required double total, required int people, double tipPercent = 10})` returning a Dart 3 Record.',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 3,
        title: 'Dart OOP: Classes, Constructors & Inheritance',
        rivaanSection: '20-Hr Course: 02:46:53 → 04:15:03',
        duration: '1 hr 28 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 10013,
        timestamps: [
          { sec: 10013, time: '02:46:53', label: 'Classes, Constructors & Getters/Setters' },
          { sec: 13270, time: '03:41:10', label: 'Inheritance & super keyword' },
          { sec: 14398, time: '03:59:58', label: 'implements keyword' },
          { sec: 15013, time: '04:10:13', label: 'Abstract Classes' }
        ],
        updates: [
          'Use Dart 3 super-parameters (`MyChild(super.name)`) instead of `MyChild(String name) : super(name)`. Cleaner and standard in modern Flutter!'
        ],
        tasks: [
          {
            id: 'fl-d3-t1',
            title: 'Watch 02:46:53 to 04:15:03',
            desc: 'Understand `extends` vs `implements` vs `abstract class`.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d3-t2',
            title: 'Practical Problem: BankAccount & SavingsAccount',
            desc: 'Create an abstract `Account` class, extend `SavingsAccount` with interest, enforce private `_balance` with getter & `deposit/withdraw` validation.',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 4,
        title: 'OOP Pillars, Mixins, Class Modifiers & Collections',
        rivaanSection: '20-Hr Course: 04:15:03 → 06:03:03',
        duration: '1 hr 48 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 15303,
        timestamps: [
          { sec: 15303, time: '04:15:03', label: 'Polymorphism, Abstraction, Encapsulation' },
          { sec: 15974, time: '04:26:14', label: 'Mixins & Dart 3 Class Modifiers (sealed/final/base)' },
          { sec: 16848, time: '04:40:48', label: 'Lists & Higher-Order Methods' },
          { sec: 19384, time: '05:23:04', label: 'Sets' },
          { sec: 19539, time: '05:25:39', label: 'Maps' },
          { sec: 21032, time: '05:50:32', label: 'Enums' }
        ],
        updates: [
          'Dart 3 `sealed class` is huge for Flutter state management (Loading, Success, Error) because `switch` enforces exhaustiveness at compile time!'
        ],
        tasks: [
          {
            id: 'fl-d4-t1',
            title: 'Watch 04:15:03 to 06:03:03',
            desc: 'Focus on `List.map`, `.where`, `.fold`, `Map<String, dynamic>`, and `sealed` classes.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d4-t2',
            title: 'Practical Problem: Product Cart Filter',
            desc: 'Given a `List<Map<String, dynamic>>` of products, filter items > ₹500, apply 10% discount using `.map()`, and compute total using `.fold()`.',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 5,
        title: 'Async Dart: Exceptions, Futures, Streams & Extensions',
        rivaanSection: '20-Hr Course: 06:03:03 → 07:42:25',
        duration: '1 hr 39 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 21783,
        timestamps: [
          { sec: 21783, time: '06:03:03', label: 'Exception Handling (try/on/catch/finally)' },
          { sec: 22305, time: '06:11:45', label: 'Futures, async/await & HTTP calls' },
          { sec: 24968, time: '06:56:08', label: 'Streams & StreamControllers' },
          { sec: 27371, time: '07:36:11', label: 'Extensions' }
        ],
        updates: [
          'Always wrap `Future` network calls in `try/catch` and check `mounted` before using `BuildContext` after an `await` in Flutter widgets (`if (!context.mounted) return;`).'
        ],
        tasks: [
          {
            id: 'fl-d5-t1',
            title: 'Watch 06:03:03 to 07:42:25',
            desc: 'Complete the entire Dart section of the 20-hour course!',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d5-t2',
            title: 'Practical Problem: Simulated API Fetcher + Stream Timer',
            desc: 'Write an `async` function that simulates fetching user JSON after 2s, parses it into a `User` model (`fromJson`), and builds a 5-second countdown `Stream<int>`.',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 6,
        title: 'Flutter SDK Setup, Emulator & First App Architecture',
        rivaanSection: '20-Hr Course: 07:42:25 → 09:40:05',
        duration: '1 hr 57 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 27745,
        timestamps: [
          { sec: 27745, time: '07:42:25', label: 'Intro to Flutter & Installing Flutter SDK' },
          { sec: 28319, time: '07:51:59', label: 'Android Studio & Emulator Setup' },
          { sec: 28727, time: '07:58:47', label: 'VS Code Extensions & First Flutter App' }
        ],
        updates: [
          'Flutter 3.16+ enables Material 3 (`useMaterial3: true`) BY DEFAULT. Colors, AppBars, and Buttons look slightly different from older Material 2 tutorials — use `ColorScheme.fromSeed(seedColor: ...)`!',
          'Run `flutter doctor -v` and ensure zero red X marks before Day 7.'
        ],
        tasks: [
          {
            id: 'fl-d6-t1',
            title: 'Watch 07:42:25 to 09:40:05 & Run `flutter doctor`',
            desc: 'Set up Flutter SDK, Android Studio emulator (or physical Android phone via USB debugging), and VS Code.',
            difficulty: 'Easy'
          },
          {
            id: 'fl-d6-t2',
            title: 'Practical Problem: Custom Profile Card App',
            desc: 'Create a new Flutter project (`flutter create profile_card`) and display your name, college, 6-month goal, and a `CircleAvatar` using `Scaffold`, `AppBar`, `Column`, and `Card`.',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 7,
        title: 'Currency Converter UI: Column, TextField & Styling',
        rivaanSection: '20-Hr Course: 09:40:05 → 11:30:00 (Week 1 Target)',
        duration: '1 hr 50 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 34805,
        timestamps: [
          { sec: 34805, time: '09:40:05', label: 'Relative Importing' },
          { sec: 34967, time: '09:42:47', label: 'Breaking Down Currency Converter App' },
          { sec: 35011, time: '09:43:31', label: 'Column, ColoredBox, TextStyle & Colors' },
          { sec: 36409, time: '10:06:49', label: 'TextField Widget & InputDecoration' }
        ],
        updates: [
          '⚠️ IMPORTANT UPDATE (Flutter 3.22+ & 3.27+): `MaterialStateProperty` is now `WidgetStateProperty`! Also `Color.withOpacity(0.5)` is deprecated in Flutter 3.27+ — use `Color.withValues(alpha: 0.5)`!'
        ],
        tasks: [
          {
            id: 'fl-d7-t1',
            title: 'Watch 09:40:05 to 11:30:00',
            desc: 'Build the complete Currency Converter UI layout.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d7-t2',
            title: 'Week 1 Milestone App: Build "SplitQuick" Tip & Bill Splitter',
            desc: 'Apply today’s TextField + ElevatedButton + Column skills to build your own Tip/Bill Splitter app (check Weekly Targets tab for exact steps!).',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 8,
        title: 'StatefulWidget, setState & Completing Currency Converter',
        rivaanSection: '20-Hr Course: 11:30:00 → 13:09:53',
        duration: '1 hr 40 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 41400,
        timestamps: [
          { sec: 42707, time: '11:51:47', label: 'StatefulWidget' },
          { sec: 44831, time: '12:27:11', label: 'setState' },
          { sec: 46754, time: '12:59:14', label: 'initState and dispose' },
          { sec: 46925, time: '13:02:05', label: 'Recap & Widgets LifeCycle' }
        ],
        updates: [
          'Always call `textEditingController.dispose()` inside `@override void dispose()` to prevent memory leaks!'
        ],
        tasks: [
          {
            id: 'fl-d8-t1',
            title: 'Watch 11:30:00 to 13:09:53',
            desc: 'Finish the Currency Converter app with live USD → INR conversion.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d8-t2',
            title: 'Practical Problem: Add Currency Swap & Validation',
            desc: 'Extend the Currency Converter with a toggle (USD ↔ INR) and handle empty/invalid input without crashing (`double.tryParse`).',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 9,
        title: 'Weather App UI: Cards, BackdropFilter & Layout Widgets',
        rivaanSection: '20-Hr Course: 13:09:53 → 14:35:02',
        duration: '1 hr 25 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 47393,
        timestamps: [
          { sec: 47393, time: '13:09:53', label: 'Weather App Demo & Project Setup' },
          { sec: 48862, time: '13:34:22', label: 'Card Widget' },
          { sec: 49535, time: '13:45:35', label: 'ClipRRect Widget' },
          { sec: 49621, time: '13:47:01', label: 'Backdrop and ImageFilter Widget' },
          { sec: 50294, time: '13:58:14', label: 'Row Widget' },
          { sec: 51907, time: '14:25:07', label: 'Passing Arguments' }
        ],
        updates: [
          'Use `ListView.builder` instead of `Row` inside `SingleChildScrollView` for long lists — it lazily renders only visible items.'
        ],
        tasks: [
          {
            id: 'fl-d9-t1',
            title: 'Watch 13:09:53 to 14:35:02',
            desc: 'Build the glassmorphic Weather App UI (Card, ClipRRect, BackdropFilter, Row).',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d9-t2',
            title: 'Practical Problem: Reusable ForecastCard Widget',
            desc: 'Extract a clean `ForecastCard` widget with `final` fields and `const` constructor.',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 10,
        title: 'Weather App API: HTTP, JSON Parsing & FutureBuilder',
        rivaanSection: '20-Hr Course: 14:35:02 → 16:32:15',
        duration: '1 hr 57 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 52502,
        timestamps: [
          { sec: 52502, time: '14:35:02', label: 'http plugin in Flutter' },
          { sec: 52692, time: '14:38:12', label: 'OpenMapWeather API' },
          { sec: 53285, time: '14:48:05', label: 'Extracting Data from API' },
          { sec: 54415, time: '15:06:55', label: 'FutureBuilder Widget' },
          { sec: 56382, time: '15:39:42', label: 'ListView.builder Widget' },
          { sec: 57023, time: '15:50:23', label: 'Date Formatting using intl' }
        ],
        updates: [
          'Never hardcode API keys in public GitHub repos! Use `--dart-define=WEATHER_API_KEY=...` or `.env` with `.gitignore`.'
        ],
        tasks: [
          {
            id: 'fl-d10-t1',
            title: 'Watch 14:35:02 to 16:32:15',
            desc: 'Connect live OpenWeatherMap API and handle loading/error states.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d10-t2',
            title: 'Practical Problem: City Search + Typed WeatherModel',
            desc: 'Instead of raw `Map<String, dynamic>` in UI, create a `WeatherModel.fromJson()` class and add a city search bar!',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 11,
        title: 'Shop App: Assets, Dummy Data & Product Grid/List',
        rivaanSection: '20-Hr Course: 16:32:15 → 18:09:51',
        duration: '1 hr 38 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 59535,
        timestamps: [
          { sec: 59535, time: '16:32:15', label: 'Shop App Demo' },
          { sec: 59612, time: '16:33:32', label: 'Shop App Project Setup (Fonts, Theme, ColorScheme)' },
          { sec: 60743, time: '16:52:23', label: 'Header (SafeArea Widget)' },
          { sec: 61166, time: '16:59:26', label: 'Expanded Widget' },
          { sec: 62056, time: '17:14:16', label: 'Chip Widget' },
          { sec: 63520, time: '17:38:40', label: 'Images and Dummy Data' },
          { sec: 63912, time: '17:45:12', label: 'Displaying Products List on Home Page (Image Widget)' }
        ],
        updates: [
          'Use `Theme.of(context).colorScheme.primary` (Material 3) and `FilterChip` for category filtering.'
        ],
        tasks: [
          {
            id: 'fl-d11-t1',
            title: 'Watch 16:32:15 to 18:09:51',
            desc: 'Configure `pubspec.yaml` assets and build the Shop Home screen.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d11-t2',
            title: 'Practical Problem: Responsive GridView',
            desc: 'Use `LayoutBuilder` to show 1 column on narrow phones and 2–3 columns on tablets/desktop.',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 12,
        title: 'Shop App: Product Details, Navigation & BottomNavBar',
        rivaanSection: '20-Hr Course: 18:09:51 → 19:11:59',
        duration: '1 hr 02 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 65391,
        timestamps: [
          { sec: 65391, time: '18:09:51', label: 'Designing Product Details Page (Spacer and Flex Widget)' },
          { sec: 67053, time: '18:37:33', label: 'Navigation & Routing' },
          { sec: 67700, time: '18:48:20', label: 'How Navigator Works Behind The Scenes? (And State Management)' },
          { sec: 68399, time: '18:59:59', label: 'BottomNavigationBar Widget' },
          { sec: 68950, time: '19:09:10', label: 'IndexedStack Widget' }
        ],
        updates: [
          '⚠️ FLUTTER 3.12–3.29+ UPDATE: `WillPopScope` is DEPRECATED! Use `PopScope(canPop: ..., onPopInvokedWithResult: (didPop, result) { ... })` for back-button interception.',
          'Also consider Material 3 `NavigationBar` as a modern alternative to `BottomNavigationBar`.'
        ],
        tasks: [
          {
            id: 'fl-d12-t1',
            title: 'Watch 18:09:51 to 19:11:59',
            desc: 'Implement Product Details page and tab navigation with `IndexedStack`.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d12-t2',
            title: 'Practical Problem: PopScope Exit Confirmation',
            desc: 'Wrap the Home Scaffold with `PopScope` to confirm before exiting the app.',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 13,
        title: 'Shop App: Cart Page & Provider State Management',
        rivaanSection: '20-Hr Course: 19:11:59 → 20:09:55',
        duration: '58 min',
        videoId: 'CzRQ9mnmh44',
        startSec: 69119,
        timestamps: [
          { sec: 69119, time: '19:11:59', label: 'Designing Cart Page (ListTile Widget)' },
          { sec: 69758, time: '19:22:38', label: 'State Management with Provider, SnackBar' },
          { sec: 71480, time: '19:51:20', label: 'Dialogs in Flutter' },
          { sec: 72018, time: '20:00:18', label: 'Provider Extension Methods on BuildContext & Recap' }
        ],
        updates: [
          'Learn `Provider` here because many legacy codebases use it, then on Day 15 you will upgrade to **Riverpod 2** (which Rivaan recommends for modern production apps).'
        ],
        tasks: [
          {
            id: 'fl-d13-t1',
            title: 'Watch 19:11:59 to 20:09:55 (Finish 20-Hr Course!)',
            desc: 'Complete Cart Add/Remove, SnackBar feedback, and Delete confirmation Dialog.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d13-t2',
            title: 'Practical Problem: Cart Quantity & Total Price',
            desc: 'Add quantity increment/decrement (`+`/`-`) and display live subtotal in CartPage.',
            difficulty: 'Medium'
          }
        ]
      },
      {
        day: 14,
        title: 'Responsive UI, InheritedWidget & Build Day',
        rivaanSection: '20-Hr Course: 20:09:55 → 20:46:53 (Course Finale)',
        duration: '37 min video + 2 hr build',
        videoId: 'CzRQ9mnmh44',
        startSec: 72595,
        timestamps: [
          { sec: 72595, time: '20:09:55', label: 'Flutter Responsive UI (MediaQuery)' },
          { sec: 73995, time: '20:33:15', label: 'InheritedWidget vs InheritedModel' },
          { sec: 74103, time: '20:35:03', label: 'Responsive UI in Flutter (LayoutBuilder Widget)' },
          { sec: 74521, time: '20:42:01', label: 'MediaQuery vs LayoutBuilder' },
          { sec: 74724, time: '20:45:24', label: 'Challenge: Make Weather App Responsive' },
          { sec: 74813, time: '20:46:53', label: 'Conclusion' }
        ],
        updates: [
          'Internships expect clean folder structure: `lib/features/<feature>/{data,domain,presentation}` or `models/`, `services/`, `providers/`, `screens/`, `widgets/`.'
        ],
        tasks: [
          {
            id: 'fl-d14-t1',
            title: 'Week 2 Milestone App: Expense Tracker + Weather Dashboard',
            desc: 'Refactor your app into `models/`, `providers/`, `screens/`, `widgets/` and persist data locally with `shared_preferences`.',
            difficulty: 'Hard'
          },
          {
            id: 'fl-d14-t2',
            title: 'Push to GitHub with Clean README & Screenshots',
            desc: 'Create a real GitHub repo with app screenshots — recruiters check your GitHub first!',
            difficulty: 'Easy'
          }
        ]
      },
      {
        day: 15,
        title: 'Modern State Management: Riverpod 2 + Generator',
        rivaanSection: 'Rivaan Ranawat — Flutter Riverpod 2 Tutorial for Beginners (1 hr 54 min)',
        duration: '1 hr 54 min',
        videoId: 'pwflXIA-6YQ',
        startSec: 0,
        timestamps: [
          { sec: 0, time: '00:00:00', label: 'Introduction & Why should we use Riverpod?' },
          { sec: 81, time: '00:01:21', label: 'ProviderScope' },
          { sec: 187, time: '00:03:07', label: 'Provider' },
          { sec: 415, time: '00:06:55', label: 'Reading Providers using ConsumerWidget' },
          { sec: 821, time: '00:13:41', label: 'ref.watch vs ref.read' },
          { sec: 1100, time: '00:18:20', label: 'StateProvider' },
          { sec: 1525, time: '00:25:25', label: 'StateNotifier & StateNotifierProvider' },
          { sec: 3221, time: '00:53:41', label: 'FutureProvider' },
          { sec: 3563, time: '00:59:23', label: 'AsyncValue' },
          { sec: 4432, time: '01:13:52', label: 'StreamProvider' },
          { sec: 6325, time: '01:45:25', label: 'Riverpod Generator + Annotation' },
          { sec: 6862, time: '01:54:22', label: 'Conclusion' }
        ],
        updates: [
          'Riverpod 2.x/3.x with `AsyncNotifier` & `@riverpod` code generation is the #1 most requested state management skill in Indian Flutter internships (alongside Bloc).'
        ],
        tasks: [
          {
            id: 'fl-d15-t1',
            title: 'Watch Rivaan’s Riverpod 2 Tutorial',
            desc: 'Understand `ProviderScope`, `ConsumerWidget`, `ref.watch`, `ref.read`, and `FutureProvider`.',
            difficulty: 'Medium'
          },
          {
            id: 'fl-d15-t2',
            title: 'Practical Problem: Migrate Weather App to FutureProvider',
            desc: 'Replace `FutureBuilder` in your Weather App with Riverpod `FutureProvider` + `.when(data, error, loading)`.',
            difficulty: 'Hard'
          }
        ]
      }
    ],
    weeklyTargets: [
      {
        week: 'Week 1 (Days 1–7)',
        goal: 'Master Dart 3 fundamentals + Flutter Widget Tree + First Interactive UI App',
        appIdea: 'SplitQuick — Smart Bill & Tip Splitter (with GST + Per-Person Breakdown)',
        howToStart: [
          '1. Run `flutter create split_quick` and delete the default counter comments.',
          '2. Create `lib/main.dart` with Material 3 `ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal), useMaterial3: true)`.',
          '3. Build `HomeScreen` (`StatefulWidget`) with `TextField` for total bill, `Slider` for tip %, and `+`/`-` buttons for number of people.',
          '4. Keep calculation logic in a pure Dart helper function so you can unit-test it (`flutter test`).'
        ]
      },
      {
        week: 'Week 2 (Days 8–15)',
        goal: 'Master Async REST APIs, Multi-screen Navigation, Provider & Riverpod 2',
        appIdea: 'SkyPulse — Live Weather + City Bookmarks App (with Riverpod & SharedPreferences)',
        howToStart: [
          '1. Sign up for a free OpenWeatherMap API key (pass via `--dart-define`).',
          '2. Create `lib/models/weather_model.dart` with `factory WeatherModel.fromJson(Map<String, dynamic> json)`.',
          '3. Create `lib/services/weather_service.dart` using `package:http` with proper `try/catch` and status code checks.',
          '4. Wire it to Riverpod `FutureProvider.family<WeatherModel, String>` so searching any city caches & displays loading/error states cleanly.'
        ]
      },
      {
        week: 'Months 2–6 (Internship Readiness Blueprint)',
        goal: 'Build 3 Production-Grade Portfolio Apps + Apply to Paid Internships',
        appIdea: 'Month 2: Full-Stack Notes/Habit App (Supabase/Firebase Auth + CRUD) | Month 3: E-Commerce App (Riverpod + GoRouter + Razorpay/Stripe Sandbox) | Month 4: Real-Time Chat/Tracker (Streams + Push Notifications) | Months 5–6: Resume, 200+ DSA A2Z Qs, Mock Interviews & Internshala/LinkedIn/Wellfound Applications',
        howToStart: [
          '1. Learn `go_router` for declarative deep-linkable navigation.',
          '2. Learn `flutter_bloc` or `riverpod` deeply + `dio` + `freezed` for immutable models.',
          '3. Write Widget Tests & Unit Tests for at least 1 flagship project (massive differentiator for Tier-3 students!).',
          '4. Deploy 1 app to Google Play Store (or Firebase App Distribution) and record 60-second demo videos for LinkedIn.'
        ]
      }
    ]
  }
};
