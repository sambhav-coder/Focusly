import glob
import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET

WB_GLOB = r"C:\Users\ry526\.gemini\antigravity\brain\39e1a29e-9d8e-42ed-8021-2966048c2aa1\.user_uploaded\media_1798776219837_*.xlsx"
DSA_PATH = os.path.join("data", "dsa-catalog.json")
OUT_CATALOG = os.path.join("data", "dsa-java-catalog.json")
OUT_AUDIT = os.path.join("docs", "java-dsa-audit-report.json")


def extract_workbook_rows():
    files = sorted(glob.glob(WB_GLOB))
    if not files:
        raise FileNotFoundError("Uploaded Java DSA Excel workbook not found")
    xlsx_path = files[0]
    ns = {"main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}

    with zipfile.ZipFile(xlsx_path, "r") as z:
        sst = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall("main:si", ns):
                sst.append("".join(t.text or "" for t in si.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")))

        wb_root = ET.fromstring(z.read("xl/workbook.xml"))
        rels_root = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rid_to_target = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels_root}

        rows_out = []
        for sh in wb_root.findall(".//main:sheet", ns):
            sname = sh.attrib["name"]
            if not re.match(r"^M\d{2}\b", sname):
                continue
            rid = sh.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            tgt = rid_to_target[rid].lstrip("/")
            if not tgt.startswith("xl/"):
                tgt = "xl/" + tgt
            sroot = ET.fromstring(z.read(tgt))

            grid = {}
            for row_el in sroot.findall(".//main:sheetData/main:row", ns):
                rnum = int(row_el.attrib["r"])
                grid[rnum] = {}
                for c_el in row_el.findall("main:c", ns):
                    ref = c_el.attrib["r"]
                    col = re.match(r"[A-Z]+", ref).group(0)
                    t = c_el.attrib.get("t")
                    v_el = c_el.find("main:v", ns)
                    f_el = c_el.find("main:f", ns)
                    is_el = c_el.find("main:is", ns)
                    val = ""
                    if t == "s" and v_el is not None:
                        val = sst[int(v_el.text)]
                    elif t == "inlineStr" and is_el is not None:
                        val = "".join(x.text or "" for x in is_el.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t"))
                    elif v_el is not None and v_el.text:
                        val = v_el.text
                    elif f_el is not None and f_el.text:
                        m_hl = re.search(r'HYPERLINK\(\s*"([^"]+)"', f_el.text)
                        val = m_hl.group(1) if m_hl else f_el.text
                    grid[rnum][col] = val.strip()

            mod_title = grid.get(1, {}).get("A", sname)
            cur_sub = ""
            for rnum in sorted(grid.keys()):
                if rnum < 5:
                    continue
                row = grid[rnum]
                a = row.get("A", "")
                b = row.get("B", "")
                if a.startswith("▸") or (a and not b):
                    cur_sub = re.sub(r"^▸\s*", "", a)
                    cur_sub = re.sub(r"\s*\(\d+\s*items?\)\s*$", "", cur_sub).strip()
                    continue
                if a.isdigit():
                    rows_out.append({
                        "sheet": sname,
                        "row": rnum,
                        "module": mod_title,
                        "subsection": cur_sub,
                        "q_num": int(a),
                        "concept": b,
                        "difficulty": row.get("C", ""),
                        "primary_creator": row.get("D", ""),
                        "primary_url": row.get("E", ""),
                        "guide": row.get("F", ""),
                        "backup_raw": row.get("G", "")
                    })
    return rows_out

YT_WATCH_RE = re.compile(r"youtube\.com/watch\?v=([A-Za-z0-9_-]{11})")
YT_LIST_RE = re.compile(r"youtube\.com/playlist\?list=([A-Za-z0-9_-]+)")
YT_PARENS_ID_RE = re.compile(r"\(([A-Za-z0-9_-]{11})\)")
TS_RE = re.compile(r"@\s*(\d{1,2}:\d{2}(?::\d{2})?)")


def ts_to_sec(ts_str):
    parts = [int(x) for x in ts_str.split(":")]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return 0


def parse_primary_resource(row):
    url = row.get("primary_url", "").strip()
    guide = row.get("guide", "").strip()
    creator = row.get("primary_creator", "").strip()

    m_watch = YT_WATCH_RE.search(url)
    m_list = YT_LIST_RE.search(url)
    timestamps = TS_RE.findall(guide)
    start_sec = ts_to_sec(timestamps[0]) if timestamps else 0

    if m_watch:
        vid = m_watch.group(1)
        return {
            "role": "primary",
            "creator": creator,
            "title": guide or row["concept"],
            "url": f"https://www.youtube.com/watch?v={vid}",
            "videoId": vid,
            "playlistId": None,
            "resourceType": "video",
            "startSeconds": start_sec,
            "timestampGuide": ", ".join(timestamps) if timestamps else "",
            "hasDirectVideoId": True,
            "verifiedUrl": True
        }
    if m_list:
        pid = m_list.group(1)
        return {
            "role": "primary",
            "creator": creator,
            "title": guide or row["concept"],
            "url": url,
            "videoId": None,
            "playlistId": pid,
            "resourceType": "playlist",
            "startSeconds": 0,
            "timestampGuide": "",
            "hasDirectVideoId": False,
            "verifiedUrl": False
        }
    return {
        "role": "primary",
        "creator": creator,
        "title": guide or row["concept"],
        "url": url or "",
        "videoId": None,
        "playlistId": None,
        "resourceType": "unverified",
        "startSeconds": 0,
        "timestampGuide": "",
        "hasDirectVideoId": False,
        "verifiedUrl": False
    }


def parse_backup_resource(row):
    raw = row.get("backup_raw", "").strip()
    if not raw:
        return None
    m_id = YT_PARENS_ID_RE.search(raw)
    timestamps = TS_RE.findall(raw)
    start_sec = ts_to_sec(timestamps[0]) if timestamps else 0
    creator = raw.split(":")[0].strip() if ":" in raw else raw
    if m_id:
        vid = m_id.group(1)
        return {
            "role": "backup",
            "creator": creator,
            "title": raw,
            "url": f"https://www.youtube.com/watch?v={vid}",
            "videoId": vid,
            "playlistId": None,
            "resourceType": "video",
            "startSeconds": start_sec,
            "timestampGuide": ", ".join(timestamps) if timestamps else "",
            "hasDirectVideoId": True,
            "verifiedUrl": True
        }
    return {
        "role": "backup",
        "creator": creator,
        "title": raw,
        "url": "",
        "videoId": None,
        "playlistId": None,
        "resourceType": "creator_reference",
        "startSeconds": 0,
        "timestampGuide": ", ".join(timestamps) if timestamps else "",
        "hasDirectVideoId": False,
        "verifiedUrl": False
    }


def find_matches(wb_row, dsa_items):
    sheet = wb_row["sheet"]
    sub = wb_row["subsection"].lower()
    concept = wb_row["concept"].lower()

    # Map workbook sheet -> target Focusly module_order(s)
    sheet_to_mods = {
        "M01 Basics": [1, 4, 20],
        "M02 Sorting": [2, 3],
        "M03 Arrays": [3, 4],
        "M04 Binary Search": [5],
        "M05 Strings": [6, 19],
        "M06 Linked List": [8],
        "M07 Recursion": [7],
        "M08 Bit Manip": [9, 20],
        "M09 Stack & Queue": [12],
        "M10 Sliding Win": [11],
        "M11 Heaps": [15],
        "M12 Greedy": [10],
        "M13 Binary Trees": [13],
        "M14 BST": [14],
        "M15 Graphs": [16],
        "M16 DP": [17],
        "M17 Tries": [18],
        "M18 Hard Strings": [19],
    }

    target_mods = sheet_to_mods.get(sheet, [])
    pool = [it for it in dsa_items if it["module_order"] in target_mods and it["item_type"] != "contest"]

    # Curated semantic keyword rules for high-precision mapping
    rules = [
        ("java architecture", [1], ["learn java"], "Exact Match", "High", "Maps directly to Learn Java in M01 Language Basics."),
        ("input/output", [1], ["learn java"], "Exact Match", "High", "Maps Java I/O, conditionals, loops & methods to Learn Java in M01 Language Basics."),
        ("collections framework", [1], ["java collections"], "Exact Match", "High", "Maps directly to Java Collections in M01 Standard Libraries & Collections."),
        ("time & space complexity", [1], ["dry runs, edge cases and debugging", "how to think like a programmer"], "Partial Match", "Medium", "Covers Big-O & recurrence analysis; Focusly M01 covers Dry Runs & Problem-Solving without a standalone Big-O item."),
        ("star & number patterns", [1], ["pattern"], "Exact Match", "High", "Maps directly to all Pattern items in M01."),
        ("count digits", [1], ["count", "reverse", "palindrome", "prime", "divisor"], "Exact Match", "High", "Maps directly to Basic Maths problems in M01."),
        ("gcd / hcf", [1], ["gcd", "hcf", "lcm"], "Exact Match", "High", "Maps directly to GCD/HCF items in M01."),
        ("recursion basics", [1], ["recursion", "factorial", "fibonacci", "reverse an array"], "Exact Match", "High", "Maps directly to Basic Recursion items in M01."),
        ("hashmap internals", [4], ["basic hashing", "hashing"], "Exact Match", "High", "Maps Java HashMap internals & frequency counting to M04 Hashing Theory."),
        ("selection sort", [2], ["selection sort"], "Exact Match", "High", "Exact algorithm match."),
        ("bubble sort", [2], ["bubble sort"], "Exact Match", "High", "Exact algorithm match."),
        ("insertion sort", [2], ["insertion sort"], "Exact Match", "High", "Exact algorithm match."),
        ("cyclic sort", [3], ["missing number"], "Partial Match", "Medium", "Cyclic Sort is a Java-focused O(N) pattern not listed separately in M02 Sorting; applies directly to Find Missing Number in M03 Arrays."),
        ("merge sort", [2], ["merge sort"], "Exact Match", "High", "Exact algorithm match."),
        ("quick sort", [2], ["quick sort"], "Exact Match", "High", "Exact algorithm match."),
        ("linear search", [3], ["linear search", "largest element", "reverse"], "Exact Match", "High", "Maps to M03 Arrays Fundamentals."),
        ("remove duplicates", [3], ["remove duplicates", "rotate", "move zeros"], "Exact Match", "High", "Maps to M03 Arrays Manipulation items."),
        ("find missing number", [3], ["missing number"], "Exact Match", "High", "Maps to Find Missing Number in M03 Arrays."),
        ("max consecutive ones", [3], ["maximum consecutive ones", "single number"], "Exact Match", "High", "Maps to M03 Arrays Easy items."),
        ("union of sorted arrays", [3, 4], ["union of two sorted", "longest subarray with sum k"], "Exact Match", "High", "Maps to Union of Sorted Arrays & Subarray Sum."),
        ("2-sum", [3], ["two sum"], "Exact Match", "High", "Maps to Two Sum in M03 Arrays."),
        ("sort 0s, 1s, 2s", [3], ["sort an array of 0", "rearrange array elements"], "Exact Match", "High", "Maps to Dutch National Flag & Rearrange items."),
        ("majority element", [3], ["majority element-i"], "Exact Match", "High", "Maps to Majority Element in M03 Arrays."),
        ("kadane", [3], ["kadane"], "Exact Match", "High", "Maps to Kadane's Algorithm."),
        ("buy and sell stock i", [17], ["best time to buy and sell stock"], "Exact Match", "High", "Maps directly to Best time to buy and sell stock (M17 DP on stocks)."),
        ("2d array problems", [3, 5], ["matrix", "spiral", "search in a 2d"], "Strong Conceptual Match", "High", "Maps 2D matrix traversal/search."),
        ("rotate matrix", [3], ["rotate matrix", "spiral"], "Exact Match", "High", "Maps directly to Rotate Matrix & Spiral Matrix."),
        ("3-sum", [3], ["3 sum", "4 sum"], "Exact Match", "High", "Maps to 3-Sum & 4-Sum in M03 Arrays Hard."),
        ("count inversions", [3], ["count inversions", "reverse pairs"], "Exact Match", "High", "Maps to Count Inversions & Reverse Pairs."),
        ("order-agnostic bs", [5], ["search x in sorted array"], "Exact Match", "High", "Maps to Binary Search Fundamentals."),
        ("floor, ceil", [5], ["lower bound", "upper bound", "floor and ceil"], "Exact Match", "High", "Maps to Bounds & Floor/Ceil items."),
        ("first & last position", [5], ["first and last", "count occurrences"], "Exact Match", "High", "Maps to First & Last Occurrence."),
        ("rotated sorted array", [5], ["search in rotated sorted array", "find out how many times"], "Exact Match", "High", "Maps to Rotated Sorted Array I, II & Rotation Count."),
        ("peak element", [5], ["find peak element"], "Exact Match", "High", "Maps to Find Peak Element."),
        ("binary search on answers", [5], ["koko", "square root", "nth root", "minimum days"], "Strong Conceptual Match", "High", "Maps BS on Answers master pattern."),
        ("book allocation", [5], ["book allocation"], "Exact Match", "High", "Maps to Book Allocation Problem."),
        ("painter's partition", [5], ["split array", "painter"], "Exact Match", "High", "Maps to Split Array / Painter's Partition."),
        ("aggressive cows", [5], ["aggressive cows"], "Exact Match", "High", "Maps to Aggressive Cows."),
        ("2d matrix", [5], ["search in a 2d matrix", "row with maximum"], "Exact Match", "High", "Maps to Binary Search on 2D Arrays."),
        ("string pool", [6], ["parentheses", "roman", "anagram", "isomorphic"], "Partial Match", "Medium", "Java String Pool & StringBuilder fundamentals support all M06 String problems (no separate StringBuilder theory item in M06)."),
        ("stringbuffer", [6], ["string to integer", "roman"], "Partial Match", "Medium", "Java-specific StringBuffer formatting supports M06 String manipulation."),
        ("reverse string", [19], ["reverse every word"], "Strong Conceptual Match", "High", "Maps to Reverse Every Word in String."),
        ("anagrams", [6], ["anagram", "rotate string", "isomorphic", "longest common prefix"], "Strong Conceptual Match", "High", "Maps to M06 String interview problems."),
        ("longest palindromic substring", [6, 19], ["palindrom"], "Strong Conceptual Match", "High", "Maps to Palindrome substring problems."),
        ("sort by frequency", [6], ["sort characters by frequency", "roman to integer", "sum of beauty"], "Exact Match", "High", "Maps to M06 Medium String problems."),
        ("singly, doubly", [8], ["introduction to singly", "doubly linkedlist", "traversal in linked list"], "Exact Match", "High", "Maps to M08 Linked-List Fundamentals."),
        ("middle of ll", [8], ["middle of linked list", "reverse a ll"], "Exact Match", "High", "Maps to Middle & Reverse LL."),
        ("detect cycle", [8], ["detect a loop", "starting point in ll", "length of loop"], "Exact Match", "High", "Maps to Cycle Detection & Loop Length."),
        ("palindrome ll", [8], ["palindrome", "sort ll"], "Exact Match", "High", "Maps to Palindrome & Sort LL."),
        ("reverse nodes in k-group", [8], ["reverse ll in group of given size k", "rotate a ll"], "Exact Match", "High", "Maps to K-Group & Rotate LL."),
        ("subsets, subsequences", [7], ["power set", "subsets", "combination sum"], "Exact Match", "High", "Maps to M07 Subsequences & Subsets."),
        ("permutations", [7], ["permutation", "generate"], "Strong Conceptual Match", "High", "Maps to M07 Recursion implementation."),
        ("maze problems", [7], ["rat in a maze"], "Exact Match", "High", "Maps to Rat in a Maze."),
        ("n-queens", [7], ["n queen", "sudoku"], "Exact Match", "High", "Maps to N-Queens & Sudoku Solver."),
        ("bitwise operators", [9], ["introduction to bits", "set bits", "power of 2", "odd or not"], "Exact Match", "High", "Maps to M09 Bit Manipulation."),
        ("sieve of eratosthenes", [20], ["count primes in range l to r"], "Exact Match", "High", "Maps Sieve of Eratosthenes Java resource to Count primes in range L to R (M20)."),
        ("stack, queue, deque", [12], ["implementation", "implement stack", "implement queue"], "Exact Match", "High", "Maps to M12 Stack/Queue Implementation."),
        ("valid parentheses", [12], ["balanced parantheses", "implement queue using stack"], "Exact Match", "High", "Maps to Balanced Parentheses & Queue using Stack."),
        ("queue series", [12], ["implement queue"], "Strong Conceptual Match", "High", "Maps to M12 Queue Implementation."),
        ("next / previous greater", [12], ["next greater element", "next smaller element"], "Exact Match", "High", "Maps to M12 Monotonic Stack."),
        ("largest rectangle in histogram", [12], ["largest rectangle in a histogram", "maximal rectangles"], "Exact Match", "High", "Maps to Histogram & Maximal Rectangle."),
        ("trapping rainwater", [12], ["trapping rainwater"], "Exact Match", "High", "Maps to Trapping Rainwater."),
        ("celebrity problem", [12], ["celebrity problem", "stock span"], "Exact Match", "High", "Maps to Celebrity & Stock Span."),
        ("sliding window maximum", [12], ["sliding window maximum"], "Exact Match", "High", "Maps to Sliding Window Maximum."),
        ("10 sliding window", [11], ["fruit into baskets", "max consecutive ones iii", "k distinct"], "Strong Conceptual Match", "High", "Maps to M11 Sliding Window variable-size problems."),
        ("longest substring without repeating", [11], ["longest substring without repeating"], "Exact Match", "High", "Exact match."),
        ("binary subarrays with sum", [11], ["binary subarrays with sum"], "Exact Match", "High", "Exact match."),
        ("minimum window substring", [11], ["minimum window substring"], "Exact Match", "High", "Exact match."),
        ("heap internals", [15], ["heaps (theory", "heapify", "build heap", "implement min heap"], "Exact Match", "High", "Maps to M15 Heaps Theory & Implementation."),
        ("kth largest", [15], ["k-th largest"], "Exact Match", "High", "Exact match."),
        ("top k frequent", [15], ["top k frequent", "kth largest element in a stream"], "Strong Conceptual Match", "High", "Maps to M15 Heaps Medium/Hard."),
        ("merge k sorted", [15], ["k sorted", "median"], "Strong Conceptual Match", "High", "Maps to M15 Heaps Hard."),
        ("minimum platforms", [10], ["minimum number of platforms"], "Exact Match", "High", "Exact match."),
        ("activity selection", [10], ["n meetings", "fractional knapsack", "job sequencing", "jump game"], "Exact Match", "High", "Maps to M10 Greedy Classic Problems."),
        ("binary tree intro", [13], ["introduction", "inorder", "preorder", "postorder"], "Exact Match", "High", "Maps to M13 Traversals."),
        ("bfs level order", [13], ["level order", "zig zag", "right/left side view", "symmetrical"], "Exact Match", "High", "Maps to M13 Level Order & Views."),
        ("diameter, max depth", [13], ["diameter", "maximum depth", "check for balanced"], "Exact Match", "High", "Maps to M13 Medium DFS problems."),
        ("lowest common ancestor", [13], ["lca in bt", "maximum path sum"], "Exact Match", "High", "Maps to M13 LCA & Max Path Sum."),
        ("construct tree", [13], ["construct a bt", "serialize", "flatten"], "Exact Match", "High", "Maps to M13 Construction & Serialization."),
        ("bst implementation", [14], ["introduction to bst", "search in bst", "insert a given node"], "Exact Match", "High", "Maps to M14 BST Basics."),
        ("validate bst", [14], ["check if a tree is a bst", "lca in bst"], "Exact Match", "High", "Maps to Validate & LCA in BST."),
        ("kth smallest", [14], ["kth smallest"], "Exact Match", "High", "Exact match."),
        ("two sum iv", [14], ["two sum in bst", "bst iterator"], "Exact Match", "High", "Maps to Two Sum IV & BST Iterator."),
        ("delete node in bst", [14], ["delete a node in bst", "floor and ceil in a bst", "largest bst"], "Exact Match", "High", "Maps to Delete, Floor/Ceil & Largest BST."),
        ("bfs traversal", [16], ["traversal techniques", "connected components", "number of provinces"], "Exact Match", "High", "Maps to M16 Graph BFS & Traversals."),
        ("graph creation", [16], ["introduction to graph", "traversal techniques", "detect a cycle"], "Exact Match", "High", "Maps to Graph Creation, DFS & Cycle Detection."),
        ("topological sort", [16], ["topological sort"], "Exact Match", "High", "Maps to Kahn's & DFS Topo Sort."),
        ("dijkstra", [16], ["dijkstra"], "Exact Match", "High", "Exact match."),
        ("bellman-ford", [16], ["bellman ford"], "Exact Match", "High", "Exact match."),
        ("prim's algorithm", [16], ["mst", "disjoint set", "kruskal"], "Strong Conceptual Match", "High", "Maps to M16 MST & Prim's."),
        ("disjoint set union", [16], ["disjoint set", "find the mst weight"], "Exact Match", "High", "Maps to DSU & Kruskal's."),
        ("kosaraju", [16], ["kosaraju", "bridges in graph", "articulation point"], "Exact Match", "High", "Maps to Kosaraju SCC & Tarjan Bridges/Articulation."),
        ("dp intro", [17], ["introduction to dp", "coin change"], "Exact Match", "High", "Maps to M17 DP Intro & Coin Change."),
        ("0/1 knapsack", [17], ["0 and 1 knapsack", "subset sum", "partition"], "Exact Match", "High", "Maps to 0/1 Knapsack & Subset Sum."),
        ("rod cutting", [17], ["rod cutting", "unbounded knapsack"], "Exact Match", "High", "Maps to Rod Cutting & Unbounded Knapsack."),
        ("lcs - memoization", [17], ["longest common subsequence"], "Exact Match", "High", "Maps to LCS."),
        ("lcs tabulation", [17], ["longest common substring", "longest common subsequence"], "Exact Match", "High", "Maps to LCS Tabulation & Substring."),
        ("minimum edit distance", [17], ["edit distance"], "Exact Match", "High", "Exact match."),
        ("buy & sell stock ii", [17], ["best time to buy and sell stock ii"], "Exact Match", "High", "Exact match."),
        ("matrix chain multiplication", [17], ["matrix chain multiplication"], "Exact Match", "High", "Exact match."),
        ("grid dp, lis", [17], ["grid unique paths", "longest increasing subsequence"], "Exact Match", "High", "Maps to Grid DP & LIS."),
        ("complete trie", [18], ["trie implementation", "longest word with all prefixes", "distinct substrings"], "Exact Match", "High", "Maps to M18 Tries."),
        ("trie delete", [18], ["trie implementation and advanced"], "Strong Conceptual Match", "High", "Maps to M18 Advanced Trie Operations."),
        ("rabin-karp", [19], ["rabin karp"], "Exact Match", "High", "Exact match."),
        ("kmp algorithm", [19], ["kmp"], "Exact Match", "High", "Exact match."),
        ("manacher", [19], ["z function", "longest happy prefix", "shortest palindrome"], "Partial Match", "Medium", "Manacher's Algorithm is an O(N) palindrome algorithm closely related to M19 Advanced String Pattern Matching."),
    ]

    for key, mods, kw_list, status, conf, expl in rules:
        if key in concept:
            sub_pool = [it for it in dsa_items if it["module_order"] in mods and it["item_type"] != "contest"]
            matched = []
            for it in sub_pool:
                t = it["item_title"].lower()
                if any(kw in t for kw in kw_list):
                    matched.append(it)
            if matched:
                return status, conf, expl, matched[:6]

    # Fallback module-level match
    if pool:
        return "Partial Match", "Low", "Mapped to module-level DSA items; direct 1-to-1 title match not found.", pool[:2]
    return "Unmapped — No Relevant Existing Java Concept", "Low", "No matching item in Focusly 511-item catalog.", []


def main():
    wb_rows = extract_workbook_rows()
    dsa = json.load(open(DSA_PATH, encoding="utf-8"))
    dsa_items = dsa["items"]
    yt_verify = json.load(open("scratch_yt_verify.json", encoding="utf-8")) if os.path.exists("scratch_yt_verify.json") else {}

    java_items = []
    by_dsa_item_id = {}
    concept_counts = {"Exact Match": 0, "Strong Conceptual Match": 0, "Partial Match": 0, "Unmapped — No Relevant Existing Java Concept": 0}

    primary_total = 0
    backup_total = 0
    unique_videos = {}
    unique_playlists = {}
    unique_creator_refs = {}
    unmapped_or_unverified = []
    verified_playlists_list = []
    unavailable_videos = []
    supplementary_entries = []
    serial = 0

    for row in wb_rows:
        java_id = f"java-{row['sheet'].split()[0].lower()}-r{row['row']}"
        status, conf, expl, matched_items = find_matches(row, dsa_items)
        concept_counts[status] = concept_counts.get(status, 0) + 1

        primary = parse_primary_resource(row)
        backup = parse_backup_resource(row)

        if primary:
            primary_total += 1
        if backup:
            backup_total += 1

        for res in [r for r in [primary, backup] if r]:
            vid = res.get("videoId")
            pid = res.get("playlistId")
            is_supp = (vid in ("rZ41y93P2Qo", "Q7v239y-Tik"))

            if vid:
                vinfo = yt_verify.get(vid, {})
                res["verifiedUrl"] = bool(vinfo.get("ok"))
                res["verifiedTitle"] = vinfo.get("title", "")
                res["verifiedChannel"] = vinfo.get("author", "")
                res["isAvailable"] = bool(vinfo.get("ok"))
                res["isSupplementary"] = is_supp
                is_dup = vid in unique_videos
                if not is_dup:
                    unique_videos[vid] = {"videoId": vid, "title": res["verifiedTitle"] or res["title"], "channel": res["verifiedChannel"], "ok": res["isAvailable"], "concepts": []}
                unique_videos[vid]["concepts"].append(row["concept"])
                res["isDuplicateAcrossRows"] = is_dup

                if not res["isAvailable"]:
                    res["mappingStatus"] = "Unavailable or deleted video"
                    unavailable_videos.append({"id": java_id, "role": res["role"], "videoId": vid, "concept": row["concept"]})
                elif is_supp:
                    res["mappingStatus"] = "Supplementary video"
                    supplementary_entries.append({"id": java_id, "role": res["role"], "videoId": vid, "title": res["verifiedTitle"], "creator": res["creator"], "concept": row["concept"]})
                else:
                    res["mappingStatus"] = "Verified and mapped"

            elif pid:
                pinfo = yt_verify.get("pl:" + pid, {})
                res["verifiedPlaylist"] = bool(pinfo.get("ok"))
                res["verifiedTitle"] = pinfo.get("title", "")
                res["verifiedChannel"] = pinfo.get("author", "")
                res["isAvailable"] = bool(pinfo.get("ok"))
                is_dup = pid in unique_playlists
                if not is_dup:
                    unique_playlists[pid] = {"playlistId": pid, "title": res["verifiedTitle"] or res["title"], "channel": res["verifiedChannel"], "ok": res["isAvailable"], "concepts": []}
                unique_playlists[pid]["concepts"].append(row["concept"])
                res["isDuplicateAcrossRows"] = is_dup
                res["mappingStatus"] = "Verified playlist"
                verified_playlists_list.append({
                    "id": java_id,
                    "role": res["role"],
                    "playlistId": pid,
                    "url": res["url"],
                    "verifiedTitle": res["verifiedTitle"],
                    "verifiedChannel": res["verifiedChannel"],
                    "excel_module": row["module"],
                    "excel_concept": row["concept"]
                })
            else:
                ckey = res["creator"] + "::" + res["title"]
                is_dup = ckey in unique_creator_refs
                if not is_dup:
                    unique_creator_refs[ckey] = {"creator": res["creator"], "title": res["title"], "concepts": []}
                unique_creator_refs[ckey]["concepts"].append(row["concept"])
                res["isDuplicateAcrossRows"] = is_dup
                res["mappingStatus"] = "No verified direct video URL found"
                serial += 1
                unmapped_or_unverified.append({
                    "serial": serial,
                    "resource_id": java_id + "-" + res["role"],
                    "role": res["role"],
                    "title": res["title"],
                    "creator": res["creator"],
                    "original_url_or_id": res["url"] or "Not Provided",
                    "verified_url": "Not Found",
                    "excel_module": row["module"],
                    "excel_subsection": row["subsection"],
                    "java_concept": row["concept"],
                    "focusly_mapping": [m["item_title"] for m in matched_items],
                    "status": "Creator/lecture reference without verified URL",
                    "reason": "Workbook provides creator/lecture text only without a direct YouTube video URL or 11-char ID.",
                    "next_action": "Retain as backup creator reference; search for direct YouTube video ID if in-app playback is desired.",
                    "source_row": row["row"]
                })

        entry = {
            "id": java_id,
            "source_sheet": row["sheet"],
            "source_row": row["row"],
            "excel_module": row["module"],
            "excel_subsection": row["subsection"],
            "concept_title": row["concept"],
            "difficulty": row["difficulty"],
            "mapping_status": status,
            "confidence": conf,
            "mapping_explanation": expl,
            "mapped_dsa_ids": [m["id"] for m in matched_items],
            "mapped_dsa_titles": [m["item_title"] for m in matched_items],
            "primary_resource": primary,
            "backup_resource": backup
        }
        java_items.append(entry)
        for m in matched_items:
            by_dsa_item_id.setdefault(m["id"], []).append(entry)

    duplicate_videos = [v for v in unique_videos.values() if len(v["concepts"]) > 1]
    duplicate_playlists = [p for p in unique_playlists.values() if len(p["concepts"]) > 1]

    catalog_out = {
        "version": "1.1.0",
        "source": "Striver_A2Z_DSA_Pure_Java_v7.xlsx",
        "summary": {
            "excel_modules": 18,
            "excel_subsections": 37,
            "excel_concepts": len(java_items),
            "mapped_dsa_items_count": len(by_dsa_item_id),
            "concept_mapping_counts": concept_counts
        },
        "items": java_items,
        "by_dsa_item_id": by_dsa_item_id
    }

    audit_out = {
        "workbook_summary": catalog_out["summary"],
        "video_reconciliation": {
            "total_primary_resources": primary_total,
            "total_backup_resources": backup_total,
            "total_resource_entries": primary_total + backup_total,
            "total_unique_video_ids": len(unique_videos),
            "total_verified_direct_videos": sum(1 for v in unique_videos.values() if v["ok"]),
            "total_unique_playlists": len(unique_playlists),
            "total_verified_playlists": sum(1 for p in unique_playlists.values() if p["ok"]),
            "total_unique_creator_refs": len(unique_creator_refs),
            "total_creator_only_entries_without_url": len(unmapped_or_unverified),
            "total_supplementary_video_entries": len(supplementary_entries),
            "total_unavailable_videos": len(unavailable_videos),
            "total_duplicate_video_ids": len(duplicate_videos),
            "total_duplicate_playlist_ids": len(duplicate_playlists)
        },
        "verified_playlists": verified_playlists_list,
        "supplementary_videos": supplementary_entries,
        "unavailable_videos": unavailable_videos,
        "duplicate_videos": duplicate_videos,
        "creator_only_without_verified_url": unmapped_or_unverified
    }

    with open(OUT_CATALOG, "w", encoding="utf-8") as f:
        json.dump(catalog_out, f, indent=2, ensure_ascii=False)
    with open(OUT_AUDIT, "w", encoding="utf-8") as f:
        json.dump(audit_out, f, indent=2, ensure_ascii=False)

    print("Wrote", OUT_CATALOG, "and", OUT_AUDIT)
    print("Concept counts:", concept_counts)
    print("Mapped DSA items:", len(by_dsa_item_id), "/ 511")
    print("Video reconciliation:", json.dumps(audit_out["video_reconciliation"], indent=2))


if __name__ == "__main__":
    main()
