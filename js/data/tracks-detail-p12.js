// Deep-Detail Expansion: Phases 1 & 2 (+17 essential topics)
// Core Java (+4), DSA (+4), Database (+3), Spring Boot (+3), REST API (+3)

export const DETAIL_P12_TOPICS = {
  java: [
    {
      id: 'java-datetime-api',
      title: 'Date & Time API (java.time, Instant & Timezones)',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Store timestamps accurately across global users using UTC `Instant`, `LocalDate`, `Duration`, and `ZonedDateTime` instead of broken legacy `Date` / `SimpleDateFormat`.',
      animation: {
        mode: 'pipeline',
        title: 'Store UTC in DB -> Convert to User Timezone on Display',
        steps: [
          {
            nodes: [
              { id: 'd1', label: 'Browser (IST)', sub: '+05:30 Local' },
              { id: 'd2', label: 'Instant (UTC)', sub: '2026-12-29T09:00Z' },
              { id: 'd3', label: 'TIMESTAMPTZ', sub: 'Postgres UTC' },
              { id: 'd4', label: 'Browser (EST)', sub: '-05:00 Display' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Always UTC' },
            caption: 'Step 1 — Store every event timestamp as UTC `Instant` in Java and `TIMESTAMPTZ` in PostgreSQL so DST and timezone shifts never corrupt orders.'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'Convert at Edge' },
            caption: 'Step 2 — Convert UTC to the user’s `ZoneId` only when formatting UI emails, receipts, or PDFs.'
          }
        ]
      },
      pillars: {
        importance: 'Timezone and Daylight Saving bugs quietly mis-bill subscriptions, break flash-sale timers, and corrupt audit logs across regions.',
        why: 'Legacy `java.util.Date` and `SimpleDateFormat` are mutable and NOT thread-safe. `java.time` classes are immutable, clear, and ISO-8601 native.',
        where: ['Order timestamps (`Instant`), invoice due dates (`LocalDate`), token expiry (`Duration`), cron schedules (`ZonedDateTime`)'],
        how: {
          intro: 'Always inject a `Clock` into services so date-dependent logic is deterministic in JUnit tests:',
          file: 'OrderExpiryCheck.java',
          lang: 'java',
          code: `import java.time.*;

public class OrderExpiryCheck {
  private final Clock clock;
  public OrderExpiryCheck(Clock clock) { this.clock = clock; }

  public boolean isExpired(Instant createdAt) {
    return Instant.now(clock).isAfter(createdAt.plus(Duration.ofMinutes(30)));
  }

  public String formatForZone(Instant utc, String zoneId) {
    return utc.atZone(ZoneId.of(zoneId)).toLocalDateTime().toString();
  }
}`
        },
        conditions: {
          useWhen: [
            '`Instant` for exact moments in time (orders, logs, JWT exp)',
            '`LocalDate` for calendar dates without time (birthdays, billing dates)'
          ],
          avoidWhen: ['Never use `java.util.Date`, `Calendar`, or `SimpleDateFormat` in new Java code'],
          alternatives: 'Postgres `TIMESTAMPTZ` for UTC storage and `DATE` for calendar dates.'
        }
      },
      practice: {
        task: 'Write a unit test for `isExpired()` using `Clock.fixed(...)` verifying 29 minutes is valid and 31 minutes is expired without calling `Thread.sleep()`.',
        solution: 'Pass `Clock.fixed(base.plus(Duration.ofMinutes(31)), ZoneOffset.UTC)` directly into `OrderExpiryCheck`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 uses `Instant` and Postgres `TIMESTAMPTZ` on every ShopStream order.' },
      quiz: {
        question: 'Which Java class best represents an exact order-creation timestamp independent of local timezones?',
        options: ['java.time.Instant (UTC)', 'java.util.Date', 'SimpleDateFormat'],
        correctIndex: 0,
        explanation: '`Instant` is immutable, thread-safe, and always marks an unambiguous point on the UTC timeline.'
      }
    },
    {
      id: 'java-io-nio-jackson',
      title: 'Java I/O, NIO.2 Files & JSON Mapping (Jackson)',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Read and stream large files safely without loading gigabytes into RAM using NIO.2 `Files`, plus clean JSON serialization with Jackson `ObjectMapper`.',
      animation: {
        mode: 'compare',
        title: 'Loading Full File Into Heap vs Streaming Line by Line',
        steps: [
          {
            leftTitle: 'Files.readAllLines (Risky)',
            leftItems: ['Loads entire 2 GB CSV into RAM', 'Triggers OutOfMemoryError', 'Blocks GC heavily'],
            rightTitle: 'Files.lines() Stream (Safe)',
            rightItems: ['Reads one line at a time', 'Tiny constant ~MB memory', 'Closed via try-with-resources'],
            activeSide: 'right',
            metric: 'Constant heap usage regardless of file size',
            caption: 'Step 1 — Streaming files line by line processes multi-gigabyte imports safely inside a 512 MB Docker container.'
          }
        ]
      },
      pillars: {
        importance: 'Every backend reads CSV imports, config files, and JSON request/response payloads constantly.',
        why: 'Buffering entire files in RAM crashes containers under large uploads; misconfigured Jackson throws errors on new fields added by clients.',
        where: ['Spring Boot HTTP JSON conversion, bulk CSV product imports, writing S3 temp exports'],
        how: {
          intro: 'Stream CSV rows lazily and parse JSON cleanly with Jackson:',
          file: 'ImportService.java',
          lang: 'java',
          code: `import com.fasterxml.jackson.databind.*;
import java.nio.file.*;

public class ImportService {
  private final ObjectMapper mapper = new ObjectMapper()
    .findAndRegisterModules() // Enables java.time Instant support!
    .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

  public long countValidSkus(Path csvFile) throws Exception {
    try (var lines = Files.lines(csvFile)) {
      return lines.skip(1).filter(line -> line.startsWith("SKU-")).count();
    }
  }
}`
        },
        conditions: {
          useWhen: [
            '`Files.newBufferedReader` / `Files.lines` for large files',
            'Shared thread-safe singleton `ObjectMapper` bean (never `new ObjectMapper()` per request!)'
          ],
          avoidWhen: ['Never forget `try-with-resources` on `Files.lines()` — it holds an open OS file descriptor'],
          alternatives: 'OpenCSV / Apache Commons CSV for quoted multi-line CSV cells.'
        }
      },
      practice: {
        task: 'Parse a JSON string containing an extra unknown field `"betaFlag": true` into a `Product(String sku, int priceCents)` record without failing.',
        solution: 'Configure `FAIL_ON_UNKNOWN_PROPERTIES = false` (or annotate `@JsonIgnoreProperties(ignoreUnknown = true)`).'
      },
      projectLink: { stage: 2, text: 'Spring Boot uses Jackson `ObjectMapper` on every REST DTO automatically.' },
      quiz: {
        question: 'Why must `ObjectMapper` be reused as a shared bean rather than created with `new ObjectMapper()` inside every request?',
        options: [
          'Creating it repeatedly is expensive (class introspection/cache rebuilding); once configured, it is thread-safe.',
          'Jackson limits apps to 10 instances per JVM.',
          'It cannot serialize Java records when recreated.'
        ],
        correctIndex: 0,
        explanation: 'Reusing one configured `ObjectMapper` preserves its serializer cache and cuts CPU/GC overhead.'
      }
    },
    {
      id: 'java-enums-annotations-reflection',
      title: 'Enums, Custom Annotations & Reflection Internals',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'See how Spring Boot, JUnit, and Hibernate actually discover `@RestController`, `@Test`, and `@Entity` at runtime using annotations and reflection.',
      animation: {
        mode: 'pipeline',
        title: 'How Frameworks Read Annotations via Reflection',
        steps: [
          {
            nodes: [
              { id: 'a1', label: '@AuditLog', sub: 'RUNTIME Retention' },
              { id: 'a2', label: 'Class<?> Scan', sub: 'getDeclaredMethods' },
              { id: 'a3', label: 'Proxy / Hook', sub: 'Intercept Call' },
              { id: 'a4', label: 'Run Logic', sub: 'Audit + Business' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Inspect Metadata' },
            caption: 'Step 1 — `@Retention(RetentionPolicy.RUNTIME)` keeps annotation metadata inside `.class` bytecode so frameworks inspect it at startup.'
          }
        ]
      },
      pillars: {
        importance: 'Without understanding Enums, Annotations, and Reflection, Spring Boot feels like magic instead of straightforward Java.',
        why: 'Rich Enums bind behavior directly to constants; Reflection lets frameworks inspect classes generically without hardcoding every controller.',
        where: ['Spring DI, JUnit test discovery, Jackson field mapping, state-machine Enums'],
        how: {
          intro: 'Model allowed order state transitions safely inside a rich Java `enum`:',
          file: 'OrderStatus.java',
          lang: 'java',
          code: `import java.util.Set;

public enum OrderStatus {
  PENDING, PAID, SHIPPED, CANCELLED;

  public boolean canTransitionTo(OrderStatus next) {
    return switch (this) {
      case PENDING -> Set.of(PAID, CANCELLED).contains(next);
      case PAID -> Set.of(SHIPPED, CANCELLED).contains(next);
      case SHIPPED, CANCELLED -> false;
    };
  }
}`
        },
        conditions: {
          useWhen: [
            'Rich Enums for finite workflows (`OrderStatus.canTransitionTo`)',
            'Custom annotations processed once at startup or via AOP'
          ],
          avoidWhen: ['Avoid calling raw Reflection inside tight hot loops (slow and bypasses type safety)'],
          alternatives: 'Annotation processors (MapStruct) generate zero-reflection fast code at compile time.'
        }
      },
      practice: {
        task: 'Write a tiny `@Retention(RUNTIME)` annotation `@CheckRole(String value)` and scan methods of a class with `getDeclaredMethods()` printing protected ones.',
        solution: 'Use `if (m.isAnnotationPresent(CheckRole.class))` and read `m.getAnnotation(CheckRole.class).value()`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 guards order status changes using `OrderStatus.canTransitionTo(...)`.' },
      quiz: {
        question: 'Which `@Retention` policy is required for Spring or JUnit to inspect an annotation at runtime via reflection?',
        options: ['RetentionPolicy.RUNTIME', 'RetentionPolicy.SOURCE', 'RetentionPolicy.CLASS'],
        correctIndex: 0,
        explanation: 'SOURCE is discarded by javac; CLASS is stored but invisible to reflection; only RUNTIME stays accessible at execution time.'
      }
    },
    {
      id: 'java-concurrency-advanced',
      title: 'CompletableFuture, Locks, volatile & Atomics',
      level: 'Advanced',
      duration: '16 min',
      summary: 'Prevent subtle race conditions and CPU-cache visibility bugs by mastering `volatile`, `AtomicLong`, `ReentrantLock`, and composing async calls with `CompletableFuture`.',
      animation: {
        mode: 'compare',
        title: 'Lost Update (count++) vs AtomicLong / Lock',
        steps: [
          {
            leftTitle: 'count++ (3 Non-Atomic Steps)',
            leftItems: ['T1 reads 10, T2 reads 10', 'Both compute 11', 'Writes 11 (1 update LOST)'],
            rightTitle: 'AtomicLong.incrementAndGet()',
            rightItems: ['Hardware CAS instruction', 'T1: 10 -> 11', 'T2 retries: 11 -> 12'],
            activeSide: 'right',
            metric: 'Exact count even with 100 concurrent threads',
            caption: 'Step 1 — `volatile` guarantees visibility across CPU cores, NOT atomicity. Counters need `AtomicLong`, `LongAdder`, or a lock.'
          }
        ]
      },
      pillars: {
        importance: 'Race conditions pass 99% of local tests and randomly corrupt balances, counters, or caches under real concurrent load.',
        why: 'CPU cores cache variables locally; without memory barriers (`volatile`, locks, atomics), Thread B may never see Thread A’s write.',
        where: ['In-memory metrics (`LongAdder`), parallel API fan-out (`CompletableFuture.allOf`), thread-safe singletons'],
        how: {
          intro: 'Fan out 2 independent calls in parallel with timeouts and fallback using `CompletableFuture`:',
          file: 'ProductPageAggregator.java',
          lang: 'java',
          code: `import java.util.concurrent.*;

public class ProductPageAggregator {
  public String load(String sku, Executor ioPool) {
    var priceF = CompletableFuture.supplyAsync(() -> fetchPrice(sku), ioPool)
      .orTimeout(2, TimeUnit.SECONDS).exceptionally(ex -> 0);
    var stockF = CompletableFuture.supplyAsync(() -> fetchStock(sku), ioPool)
      .orTimeout(2, TimeUnit.SECONDS).exceptionally(ex -> -1);
    return priceF.thenCombine(stockF, (p, s) -> sku + ": $" + p + " stock=" + s).join();
  }
}`
        },
        conditions: {
          useWhen: [
            '`AtomicLong` / `LongAdder` for lock-free counters',
            '`CompletableFuture` with explicit custom executor + `.orTimeout()`'
          ],
          avoidWhen: ['Never use `ForkJoinPool.commonPool()` for slow blocking HTTP/DB calls — it starves the entire JVM'],
          alternatives: 'Java 21 Virtual Threads + Structured Concurrency for simpler blocking fan-out.'
        }
      },
      practice: {
        task: 'Combine 3 `CompletableFuture` calls (price, inventory, reviews) with `.orTimeout(1, SECONDS)` and return fallback values instead of failing the whole product page.',
        solution: 'Chain `.exceptionally(...)` on each branch before `thenCombine` / `allOf` so one slow branch degrades gracefully.'
      },
      projectLink: { stage: 3, text: 'Fan out concurrent product/inventory/review fetches with explicit timeouts.' },
      quiz: {
        question: 'Does declaring `private volatile int count = 0;` make `count++` thread-safe across multiple threads?',
        options: [
          'No — `count++` is read-modify-write (3 steps). Use `AtomicInteger` or synchronization for atomicity.',
          'Yes — `volatile` automatically locks the CPU for 3 instructions.',
          'Yes, as long as count stays under 1,000.'
        ],
        correctIndex: 0,
        explanation: '`volatile` guarantees visibility of reads/writes, not compound read-modify-write atomicity.'
      }
    }
  ],
  dsa: [
    {
      id: 'dsa-twopointers-prefix',
      title: 'Two Pointers & Prefix Sums',
      level: 'Beginner',
      duration: '12 min',
      summary: 'Answer arbitrary subarray sum queries in O(1) using Prefix Sums, and solve pair-sum / palindrome checks cleanly with converging Two Pointers.',
      animation: {
        mode: 'array',
        title: 'Prefix Sum Answering Range Sum [1..3] in O(1)',
        steps: [
          {
            values: [3, 5, 2, 8, 1],
            window: [1, 3],
            label: 'prefix = [0, 3, 8, 10, 18, 19]',
            best: 'sum[1..3] = 18 - 3 = 15',
            caption: 'Step 1 — Precompute running totals once in O(n); any range sum query [L..R] becomes one subtraction: `prefix[R+1] - prefix[L]`.'
          }
        ]
      },
      pillars: {
        importance: 'Prefix sums unlock subarray-sum problems even with negative numbers (where Sliding Window fails!).',
        why: 'Recalculating range sums repeatedly takes O(n) per query; Prefix Sums drop query time to O(1).',
        where: ['Analytics date-range totals, financial cumulative balances, sorted pair matching (Two Pointers)'],
        how: {
          intro: 'Count subarrays summing exactly to `k` (works with negatives!) using Prefix Sum + HashMap:',
          file: 'SubarraySumK.java',
          lang: 'java',
          code: `public static int countSubarrays(int[] nums, int k) {
  var freq = new HashMap<Integer, Integer>();
  freq.put(0, 1); // Empty prefix before index 0
  int sum = 0, count = 0;
  for (int x : nums) {
    sum += x;
    count += freq.getOrDefault(sum - k, 0);
    freq.merge(sum, 1, Integer::sum);
  }
  return count;
}`
        },
        conditions: {
          useWhen: [
            'Prefix Sum + HashMap: subarray sum targets with negative numbers',
            'Two Pointers: sorted pair search, deduplicating in-place, palindrome checks'
          ],
          avoidWhen: ['If the array updates constantly between queries, use a Fenwick Tree / Segment Tree instead'],
          alternatives: 'Sliding Window when all numbers are positive.'
        }
      },
      practice: {
        task: 'Using Two Pointers on a sorted array `prices`, find if any two items sum exactly to a gift-card value `target` in O(n) time and O(1) space.',
        solution: 'Start `l=0, r=n-1`: if sum < target `l++`; if sum > target `r--`; else found.'
      },
      projectLink: { stage: 1, text: 'Compute instant multi-day revenue range totals in Stage 1 analytics.' },
      quiz: {
        question: 'When should you prefer Prefix Sum + HashMap over a variable-size Sliding Window?',
        options: [
          'When the input array contains negative numbers (breaking window shrinking monotonicity).',
          'Only when array length is under 5.',
          'When searching inside a Binary Tree.'
        ],
        correctIndex: 0,
        explanation: 'With negative numbers, shrinking or expanding a window no longer predictably decreases or increases the sum.'
      }
    },
    {
      id: 'dsa-recursion-backtracking',
      title: 'Recursion & Backtracking (Choose, Explore, Undo)',
      level: 'Intermediate',
      duration: '14 min',
      summary: 'Generate combinations, subsets, and valid schedules cleanly by tracing the recursion call stack and undoing choices after exploring.',
      animation: {
        mode: 'pipeline',
        title: 'Backtracking Pattern: Choose -> Recurse -> Undo',
        steps: [
          {
            nodes: [
              { id: 'r1', label: 'Choose', sub: 'path.add(item)' },
              { id: 'r2', label: 'Explore', sub: 'dfs(nextIdx)' },
              { id: 'r3', label: 'Base Case', sub: 'Save Copy!' },
              { id: 'r4', label: 'Undo', sub: 'path.removeLast()' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'Reuse Single List' },
            caption: 'Step 1 — Mutating one path list and undoing on return explores all branches while copying only at valid leaf answers.'
          }
        ]
      },
      pillars: {
        importance: 'Backtracking solves constraint puzzles, coupon combinations, scheduling, and tree/graph DFS naturally.',
        why: 'Nested loops only work when depth is fixed (e.g., 3 loops). Recursion handles arbitrary depth `n`.',
        where: ['Config/permission solvers, regex engines, bundle discount generators, graph cycle finding'],
        how: {
          intro: 'Generate all subsets of a list cleanly using Choose / Explore / Undo:',
          file: 'SubsetsGenerator.java',
          lang: 'java',
          code: `public void backtrack(int[] nums, int idx, List<Integer> path, List<List<Integer>> out) {
  out.add(new ArrayList<>(path)); // Save a COPY, never the live list!
  for (int i = idx; i < nums.length; i++) {
    path.add(nums[i]);
    backtrack(nums, i + 1, path, out);
    path.removeLast(); // Undo choice for next branch (Java 21)
  }
}`
        },
        conditions: {
          useWhen: ['Must list ALL valid combinations/permutations/paths with pruning constraints'],
          avoidWhen: ['If only counting or finding min/max with overlapping states, switch to Dynamic Programming'],
          alternatives: 'Iterative explicit stack if recursion depth could exceed ~10,000 frames (StackOverflowError).'
        }
      },
      practice: {
        task: 'Prune early in Combination Sum: stop recursing immediately when `remaining < 0` and verify total explored branches drop sharply.',
        solution: 'Sort candidates ascending and `break` the loop as soon as `candidates[i] > remaining`.'
      },
      projectLink: { stage: 2, text: 'Enumerate valid multi-item bundle discount combos with early pruning.' },
      quiz: {
        question: 'Why must we call `out.add(new ArrayList<>(path))` instead of `out.add(path)` in backtracking?',
        options: [
          'Because `path` is mutated and emptied as recursion unwinds — storing the reference leaves every saved result empty.',
          'Java forbids Lists inside Lists.',
          'Copying prevents integer overflow.'
        ],
        correctIndex: 0,
        explanation: 'Always snapshot the mutable working path when recording a solution.'
      }
    },
    {
      id: 'dsa-greedy-intervals',
      title: 'Greedy Algorithms & Merging Intervals',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Sort intervals by start/end time to collapse overlapping promo windows, booking calendars, and delivery slots in O(n log n).',
      animation: {
        mode: 'array',
        title: 'Merging Overlapping Booking Slots After Sorting',
        steps: [
          {
            values: ['[1,3]', '[2,6]', '[8,10]', '[9,12]'],
            window: [0, 1],
            label: 'Overlap: 2 <= 3',
            best: 'Merge -> [1,6]',
            caption: 'Step 1 — Once sorted by start time, any overlap is immediately adjacent: check `cur.start <= last.end`.'
          },
          {
            values: ['[1,6]', '[8,12]'],
            window: [0, 1],
            label: '2 Merged Ranges',
            best: 'O(n log n) total',
            caption: 'Step 2 — Result collapses cleanly from 4 overlapping windows to 2 disjoint intervals.'
          }
        ]
      },
      pillars: {
        importance: 'Calendar availability, rate-limit windows, cloud maintenance windows, and promo overlaps all reduce to interval merging.',
        why: 'Sorting turns messy all-pairs overlap checks (O(n²)) into a single adjacent pass (O(n)).',
        where: ['Meeting schedulers, delivery slot pickers, hospital/hotel booking conflicts'],
        how: {
          intro: 'Merge overlapping `[start, end]` intervals cleanly in Java:',
          file: 'IntervalMerger.java',
          lang: 'java',
          code: `public int[][] merge(int[][] intervals) {
  Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
  var merged = new ArrayList<int[]>();
  for (int[] cur : intervals) {
    if (merged.isEmpty() || cur[0] > merged.getLast()[1]) {
      merged.add(new int[]{ cur[0], cur[1] });
    } else {
      merged.getLast()[1] = Math.max(merged.getLast()[1], cur[1]);
    }
  }
  return merged.toArray(new int[0][]);
}`
        },
        conditions: {
          useWhen: ['Local optimal choice is provably safe (interval scheduling, merging ranges, Huffman coding)'],
          avoidWhen: ['Greedy fails on arbitrary Coin Change denominations (e.g., coins `[1, 3, 4]`, target `6` -> greedy picks `4+1+1`, DP picks `3+3`)'],
          alternatives: 'Dynamic Programming whenever greedy choice can miss a better global combination.'
        }
      },
      practice: {
        task: 'Return the minimum number of delivery drivers needed simultaneously given `[pickup, dropoff]` intervals (Meeting Rooms II).',
        solution: 'Sort by start time and track active end times in a Min-Heap: pop if `heap.peek() <= start`, push `end`; max heap size = drivers.'
      },
      projectLink: { stage: 2, text: 'Detect overlapping flash-sale promotional windows before publishing discounts.' },
      quiz: {
        question: 'Which counter-example shows Greedy fails on general Coin Change?',
        options: [
          'Coins [1, 3, 4] for target 6: greedy picks 4+1+1 (3 coins), while optimal is 3+3 (2 coins).',
          'Coins [1, 5, 10] for target 15.',
          'Coins [2] for target 4.'
        ],
        correctIndex: 0,
        explanation: 'Greedy does not revisit earlier choices, so non-canonical coin systems require DP.'
      }
    },
    {
      id: 'dsa-two-heaps-bits',
      title: 'Two Heaps (Streaming Median) & Bit Manipulation',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Track live p50 latency medians across unbounded streams in O(log n) using a Max-Heap + Min-Heap pair, plus practical bitmask flags.',
      animation: {
        mode: 'compare',
        title: 'Two Heaps Balancing Around the Running Median',
        steps: [
          {
            leftTitle: 'Max-Heap (Lower Half)',
            leftItems: ['Largest sits at top', 'e.g. [12ms, 18ms, 22ms]', 'Size == upper or +1'],
            rightTitle: 'Min-Heap (Upper Half)',
            rightItems: ['Smallest sits at top', 'e.g. [25ms, 31ms, 48ms]', 'Median = (22+25)/2'],
            activeSide: 'both',
            metric: 'insert O(log n) · getMedian O(1)',
            caption: 'Step 1 — Splitting the stream cleanly down the middle lets you read the median latency in O(1) without sorting every sample.'
          }
        ]
      },
      pillars: {
        importance: 'Monitoring dashboards compute rolling latency percentiles continuously; re-sorting millions of samples on every write is impossible.',
        why: 'Two balanced heaps maintain instant access to the middle boundary while inserting in logarithmic time.',
        where: ['Live latency metrics, streaming fraud scoring, compact permission bitmasks'],
        how: {
          intro: 'Compact permission flags using bitmasks (fast, zero allocations):',
          file: 'PermissionMask.java',
          lang: 'java',
          code: `public final class PermissionMask {
  public static final int READ   = 1 << 0; // 001
  public static final int WRITE  = 1 << 1; // 010
  public static final int DELETE = 1 << 2; // 100

  public static int grant(int mask, int perm) { return mask | perm; }
  public static boolean has(int mask, int perm) { return (mask & perm) != 0; }
}`
        },
        conditions: {
          useWhen: [
            'Two Heaps: exact running median over modest streams',
            'Bitmasks: compact flags (`EnumSet` in Java gives type-safe bitmask readability!)'
          ],
          avoidWhen: ['For massive distributed p99 telemetry across 100 pods, use approximate histograms (HdrHistogram / T-Digest)'],
          alternatives: '`EnumSet` for readable Java flag sets.'
        }
      },
      practice: {
        task: 'Check if integer `n` is a power of two using a single bitwise expression (and exclude `n <= 0`).',
        solution: '`return n > 0 && (n & (n - 1)) == 0;` — powers of two contain exactly one set bit.'
      },
      projectLink: { stage: 6, text: 'Understand how Micrometer / HdrHistogram computes live p50 & p99 latency histograms.' },
      quiz: {
        question: 'In the Two-Heaps Median Finder, which heap holds the smaller half of numbers so its maximum is immediately accessible?',
        options: ['A Max-Heap', 'A Min-Heap', 'An unsorted ArrayList'],
        correctIndex: 0,
        explanation: 'The top of the lower Max-Heap and the top of the upper Min-Heap sit right at the median boundary.'
      }
    }
  ],
  database: [
    {
      id: 'db-constraints-types',
      title: 'Keys, Constraints & Choosing SQL Data Types',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Stop corrupt data at the database gate using `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`, and picking `BIGSERIAL` vs `UUIDv7` and `TIMESTAMPTZ`.',
      animation: {
        mode: 'pipeline',
        title: 'Database Constraints Blocking Bad Writes Even Across Multiple Services',
        steps: [
          {
            nodes: [
              { id: 'w1', label: 'Any App / Script', sub: 'Buggy price=-50' },
              { id: 'w2', label: 'CHECK / FK Gate', sub: 'Postgres Engine' },
              { id: 'w3', label: 'Rejected!', sub: 'Zero Corrupt Rows' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Validate Row' },
            caption: 'Step 1 — App validation catches user mistakes; DB constraints guarantee invariants hold even during manual SQL patches or race conditions.'
          }
        ]
      },
      pillars: {
        importance: 'Once invalid rows enter production (negative prices, duplicate emails, orphan order items), cleanup scripts take weeks.',
        why: 'Database constraints are atomic and cannot be bypassed by concurrent requests or forgot-to-validate batch scripts.',
        where: ['Every PostgreSQL schema (`NOT NULL`, `UNIQUE`, `CHECK (stock >= 0)`, `JSONB`, `UUID`)'],
        how: {
          intro: 'Choose precise, self-defending PostgreSQL column types:',
          file: 'safe_types.sql',
          lang: 'sql',
          code: `CREATE TABLE customers (
  id         BIGSERIAL PRIMARY KEY,
  public_id  UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(), -- Hide internal seq IDs!
  email      TEXT NOT NULL UNIQUE,
  metadata   JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`
        },
        conditions: {
          useWhen: [
            '`BIGSERIAL` internal PK + `UUID` public API ID (fast B-Tree inserts + unguessable URLs)',
            '`INT` cents or `NUMERIC(12,2)` for money'
          ],
          avoidWhen: ['Never use random `UUIDv4` as a clustered PK on massive tables — random inserts fragment B-Tree pages (prefer `UUIDv7` or `BIGSERIAL`)'],
          alternatives: 'Application-level Bean Validation + DB constraints together.'
        }
      },
      practice: {
        task: 'Add a `CHECK (discount_cents >= 0 AND discount_cents <= subtotal_cents)` constraint to prevent negative net order totals.',
        solution: '`ALTER TABLE orders ADD CONSTRAINT chk_valid_discount CHECK (discount_cents >= 0 AND discount_cents <= subtotal_cents);`'
      },
      projectLink: { stage: 2, text: 'Stage 2 enforces `CHECK`, `UNIQUE`, and `FOREIGN KEY` constraints in Flyway `V1__init.sql`.' },
      quiz: {
        question: 'Why do engineers often avoid using random UUIDv4 directly as a massive table’s primary key?',
        options: [
          'Random UUIDs scatter inserts across B-Tree pages, increasing index fragmentation and disk I/O.',
          'PostgreSQL cannot store UUID strings.',
          'UUIDv4 allows duplicate values by default.'
        ],
        correctIndex: 0,
        explanation: 'Time-ordered keys (`BIGSERIAL` or `UUIDv7`) append cleanly at the right edge of B-Tree indexes.'
      }
    },
    {
      id: 'db-aggregations-cte',
      title: 'GROUP BY, HAVING, Subqueries, CTEs & Views',
      level: 'Beginner',
      duration: '12 min',
      summary: 'Write readable multi-step reporting SQL using Common Table Expressions (`WITH`), aggregate correctly with `GROUP BY` vs `HAVING`, and understand Views.',
      animation: {
        mode: 'pipeline',
        title: 'SQL Execution Order (Why WHERE Runs Before GROUP BY)',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'FROM / JOIN', sub: 'Gather rows' },
              { id: 's2', label: 'WHERE', sub: 'Filter raw rows' },
              { id: 's3', label: 'GROUP BY', sub: 'Bucket rows' },
              { id: 's4', label: 'HAVING', sub: 'Filter buckets' },
              { id: 's5', label: 'ORDER / LIMIT', sub: 'Return slice' }
            ],
            activeIndex: 3,
            packet: { from: 1, to: 3, label: 'SUM > 1000' },
            caption: 'Step 1 — Filter individual rows in `WHERE` first (uses indexes), then filter aggregated totals in `HAVING`.'
          }
        ]
      },
      pillars: {
        importance: 'Pushing aggregation to SQL is 100× faster than pulling 500,000 rows into Java RAM just to sum them with a Stream.',
        why: 'Deeply nested subqueries become unreadable; CTEs break complex analytics into clear named top-to-bottom steps.',
        where: ['Daily revenue dashboards, fraud threshold queries, customer cohort reports'],
        how: {
          intro: 'Find high-value customers cleanly with a readable CTE + `HAVING`:',
          file: 'vip_customers.sql',
          lang: 'sql',
          code: `WITH paid_orders AS (
  SELECT user_id, total_cents
  FROM orders
  WHERE status = 'PAID' AND created_at >= now() - interval '30 days'
)
SELECT user_id, COUNT(*) AS order_count, SUM(total_cents) AS spent_cents
FROM paid_orders
GROUP BY user_id
HAVING SUM(total_cents) >= 50000
ORDER BY spent_cents DESC;`
        },
        conditions: {
          useWhen: ['CTEs for readability; `MATERIALIZED VIEW` for expensive dashboards refreshed periodically'],
          avoidWhen: ['Never filter raw columns like `status = \'PAID\'` in `HAVING` — put row filters in `WHERE` so indexes are used'],
          alternatives: 'OLAP warehouses (BigQuery, ClickHouse, Redshift) for billion-row analytics.'
        }
      },
      practice: {
        task: 'Write a SQL query showing daily order count and revenue for the last 7 days, returning only days with more than 10 paid orders.',
        solution: 'Group by `DATE_TRUNC(\'day\', created_at)` with `WHERE status = \'PAID\'` and `HAVING COUNT(*) > 10`.'
      },
      projectLink: { stage: 2, text: 'Power ShopStream’s admin revenue summary endpoint with a single grouped SQL query.' },
      quiz: {
        question: 'What is the difference between `WHERE` and `HAVING` in SQL?',
        options: [
          '`WHERE` filters individual rows before grouping; `HAVING` filters grouped aggregate results after `GROUP BY`.',
          '`HAVING` can only be used without `GROUP BY`.',
          'Both run identically after `LIMIT`.'
        ],
        correctIndex: 0,
        explanation: 'Filtering rows early with `WHERE` shrinks the dataset before aggregation and allows index lookups.'
      }
    },
    {
      id: 'db-explain-vacuum',
      title: 'EXPLAIN ANALYZE, VACUUM & Postgres Internals',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Read real PostgreSQL query plans, spot row-estimate mismatches and slow disk sorts, and understand why `VACUUM` keeps MVCC tables fast.',
      animation: {
        mode: 'compare',
        title: 'Postgres Dead Tuples (MVCC) Before & After Autovacuum',
        steps: [
          {
            leftTitle: 'Before VACUUM (Bloated)',
            leftItems: ['UPDATE marks old row dead', 'Dead tuples stay on disk pages', 'Scans read wasted empty space'],
            rightTitle: 'After Autovacuum',
            rightItems: ['Dead slots marked reusable', 'Statistics updated for planner', 'Fast lean index scans'],
            activeSide: 'right',
            metric: 'Keep autovacuum tuned on update-heavy tables',
            caption: 'Step 1 — PostgreSQL never overwrites rows in place (MVCC); `AUTOVACUUM` reclaims dead versions and keeps planner statistics accurate.'
          }
        ]
      },
      pillars: {
        importance: 'Knowing how to read `EXPLAIN (ANALYZE, BUFFERS)` turns mysterious "DB hit 100% CPU" incidents into a 2-minute root-cause fix.',
        why: 'Indexes do nothing if queries wrap columns in functions (`WHERE LOWER(email) = ?` without a functional index) or return huge sorts spilling to disk.',
        where: ['Slow query reviews, RDS Performance Insights investigations, table bloat prevention'],
        how: {
          intro: 'Measure actual buffer reads and create a matching functional index:',
          file: 'tuning.sql',
          lang: 'sql',
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM customers WHERE LOWER(email) = 'alice@example.com';

-- Fix: index matches the exact expression!
CREATE INDEX idx_customers_lower_email ON customers (LOWER(email));`
        },
        conditions: {
          useWhen: ['Run `EXPLAIN (ANALYZE, BUFFERS)` before shipping any heavy query or new index'],
          avoidWhen: ['Remember `EXPLAIN ANALYZE` ACTUALLY EXECUTES the query — wrap destructive `DELETE`/`UPDATE` inside `BEGIN; ... ROLLBACK;`'],
          alternatives: '`pg_stat_statements` extension to automatically rank the top slowest queries in prod.'
        }
      },
      practice: {
        task: 'Spot why `WHERE DATE(created_at) = \'2026-12-29\'` ignores a B-Tree index on `created_at` and rewrite it sargably.',
        solution: 'Rewrite as range: `WHERE created_at >= \'2026-12-29\' AND created_at < \'2026-12-30\'` so the B-Tree index engages directly.'
      },
      projectLink: { stage: 6, text: 'Monitor `pg_stat_statements` and top slow queries inside RDS Performance Insights.' },
      quiz: {
        question: 'Why does wrapping an indexed column in a function like `WHERE LOWER(email) = ?` often cause a full sequential scan?',
        options: [
          'A standard B-Tree index stores raw `email` values, not precomputed `LOWER(email)` results — add a functional index to fix it.',
          'PostgreSQL disables indexes on text columns.',
          'Functions can only run after `ORDER BY`.'
        ],
        correctIndex: 0,
        explanation: 'Keep indexed columns "sargable" (unwrapped) or create an expression index matching the query.'
      }
    }
  ],
  'spring-boot': [
    {
      id: 'spring-mvc-filters-interceptors',
      title: 'Request Flow: Servlet Filters vs Interceptors',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Trace every hop of an incoming HTTP request through Tomcat -> Servlet Filter -> DispatcherServlet -> HandlerInterceptor -> Controller.',
      animation: {
        mode: 'pipeline',
        title: 'Spring MVC Request Pipeline',
        steps: [
          {
            nodes: [
              { id: 'm1', label: 'Filter', sub: 'CORS / Security' },
              { id: 'm2', label: 'DispatcherServlet', sub: 'Route Match' },
              { id: 'm3', label: 'Interceptor', sub: 'Pre/Post Handle' },
              { id: 'm4', label: 'Controller', sub: 'DTO + @Valid' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 3, label: 'HTTP Request' },
            caption: 'Step 1 — Servlet Filters wrap the raw HTTP request/response (used by Spring Security & tracing); Interceptors run after routing with access to the handler method.'
          }
        ]
      },
      pillars: {
        importance: 'Knowing the difference explains why Spring Security runs before your Controller and where to put correlation IDs vs authz checks.',
        why: 'Separates cross-cutting HTTP plumbing cleanly from controller business endpoints.',
        where: ['Spring Security filter chain, MDC correlation ID filters, rate-limiting & request logging'],
        how: {
          intro: 'Add a clean `OncePerRequestFilter` injecting a unique `X-Request-Id` into every log line and response:',
          file: 'RequestIdFilter.java',
          lang: 'java',
          code: `@Component
public class RequestIdFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {
    String id = Optional.ofNullable(req.getHeader("X-Request-Id"))
      .orElse(UUID.randomUUID().toString());
    MDC.put("requestId", id);
    res.setHeader("X-Request-Id", id);
    try { chain.doFilter(req, res); }
    finally { MDC.remove("requestId"); }
  }
}`
        },
        conditions: {
          useWhen: [
            '`OncePerRequestFilter`: security, CORS, raw body signing, MDC tracing',
            '`HandlerInterceptor`: controller-level auditing or metrics tied to `@RestController` handlers'
          ],
          avoidWhen: ['Remember: throwing a custom exception inside a Servlet Filter bypasses `@RestControllerAdvice` unless handled explicitly'],
          alternatives: 'Spring AOP for method-level service interception.'
        }
      },
      practice: {
        task: 'Verify `RequestIdFilter` echoes the caller’s `X-Request-Id` if provided, or generates a UUID otherwise, and clears MDC in `finally`.',
        solution: 'Test with `curl -H "X-Request-Id: demo-123" -i http://localhost:8080/actuator/health` and inspect the response header.'
      },
      projectLink: { stage: 2, text: 'Stage 2 attaches `X-Request-Id` to every response and log line.' },
      quiz: {
        question: 'Which executes earlier when an HTTP request enters a Spring Boot MVC app?',
        options: ['Servlet Filter (e.g., OncePerRequestFilter / Spring Security)', 'HandlerInterceptor', '@RestController method'],
        correctIndex: 0,
        explanation: 'Filters run outside `DispatcherServlet` before Spring matches the request to a controller handler.'
      }
    },
    {
      id: 'spring-config-properties',
      title: 'Type-Safe @ConfigurationProperties & Validation',
      level: 'Intermediate',
      duration: '10 min',
      summary: 'Replace scattered `@Value` strings with validated immutable Java record `@ConfigurationProperties` that fail fast on startup if a required env var is missing.',
      animation: {
        mode: 'pipeline',
        title: 'Fail-Fast Config Binding at Application Startup',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'Env / YAML', sub: 'APP_STRIPE_KEY' },
              { id: 'c2', label: 'Record Bind', sub: 'Immutable Fields' },
              { id: 'c3', label: '@Validated', sub: '@NotBlank / @Min' },
              { id: 'c4', label: 'Boot or Fail', sub: 'Zero Silent Nulls' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 3, label: 'Validate Early' },
            caption: 'Step 1 — If a prod secret or timeout is missing/invalid, the app refuses to boot immediately instead of crashing mid-checkout hours later.'
          }
        ]
      },
      pillars: {
        importance: 'Misspelled env vars (`STRIPE_KYE`) are a classic cause of silent production failures.',
        why: 'Grouping related settings into one validated record improves IDE autocomplete, refactoring safety, and fail-fast reliability.',
        where: ['External API URLs, timeouts, retry limits, Kafka topic names, S3 bucket names'],
        how: {
          intro: 'Bind and validate configuration into a clean Java record:',
          file: 'PaymentProperties.java',
          lang: 'java',
          code: `@Validated
@ConfigurationProperties(prefix = "shop.payment")
public record PaymentProperties(
  @NotBlank String baseUrl,
  @NotNull Duration timeout,
  @Min(1) @Max(5) int maxRetries
) {}`
        },
        conditions: {
          useWhen: ['Any group of 2+ related settings shared in a service'],
          avoidWhen: ['Single trivial flag — a single `@Value` is fine, but still avoid raw magic strings in code'],
          alternatives: 'Spring Boot `@ConfigurationPropertiesScan` registers all records automatically.'
        }
      },
      practice: {
        task: 'Create a `StorageProperties(String bucket, String region)` record with `@NotBlank` and confirm Spring fails startup when `bucket` is empty.',
        solution: 'Add `@ConfigurationPropertiesScan` on `@SpringBootApplication` and inspect the startup `BindValidationException` message.'
      },
      projectLink: { stage: 3, text: 'Bind client URLs, timeouts, and bucket names cleanly across all microservices.' },
      quiz: {
        question: 'What happens when `@Validated` `@ConfigurationProperties` encounters a missing `@NotBlank` property at startup?',
        options: [
          'Spring Boot fails fast during startup with a clear validation error instead of running with a broken null value.',
          'Spring fills it with `"TODO"` automatically.',
          'It silently ignores the error until midnight.'
        ],
        correctIndex: 0,
        explanation: 'Fail-fast startup catches bad deployments before Kubernetes shifts live traffic to the pod.'
      }
    },
    {
      id: 'spring-events-batch',
      title: 'Application Events, @TransactionalEventListener & Retry',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Fire in-process domain events ONLY after the DB transaction commits using `@TransactionalEventListener(phase = AFTER_COMMIT)` so emails never go out for rolled-back orders.',
      animation: {
        mode: 'pipeline',
        title: 'Why AFTER_COMMIT Prevents Ghost Notification Emails',
        steps: [
          {
            nodes: [
              { id: 'e1', label: 'Save Order', sub: 'Inside @Transactional' },
              { id: 'e2', label: 'DB COMMIT', sub: 'Persisted Safely' },
              { id: 'e3', label: 'AFTER_COMMIT', sub: 'Send Event / Email' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Guaranteed Committed' },
            caption: 'Step 1 — If the DB rolls back, the listener NEVER fires — zero "Your order succeeded!" emails for failed transactions.'
          }
        ]
      },
      pillars: {
        importance: 'Calling side effects (Kafka send, email, webhook) BEFORE DB commit creates phantom notifications when transactions roll back.',
        why: 'Separates core transactional logic cleanly from secondary side effects inside a modular monolith.',
        where: ['Spring Modulith event listeners, cache invalidation after commit, Spring Batch nightly jobs'],
        how: {
          intro: 'Listen strictly after the order transaction succeeds:',
          file: 'OrderCommittedListener.java',
          lang: 'java',
          code: `@Component
public class OrderCommittedListener {
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void onOrderPlaced(OrderPlacedEvent event) {
    // Runs ONLY if Postgres COMMIT succeeded!
    kafkaPublisher.publish(event);
  }
}`
        },
        conditions: {
          useWhen: ['Triggering emails, webhooks, or cache clears after a local DB write commits'],
          avoidWhen: ['If the JVM crashes in the tiny window between COMMIT and publish, you need the **Transactional Outbox Pattern** for guaranteed delivery'],
          alternatives: 'Spring Batch for resumable chunked processing of millions of nightly records.'
        }
      },
      practice: {
        task: 'Throw a `RuntimeException` after `eventPublisher.publishEvent(...)` inside `@Transactional` and confirm `@TransactionalEventListener(AFTER_COMMIT)` does NOT execute.',
        solution: 'Verify your listener log never prints when the transaction rolls back.'
      },
      projectLink: { stage: 2, text: 'Trigger cache eviction and notifications safely after commit in Stage 2.' },
      quiz: {
        question: 'Why is `@TransactionalEventListener(phase = AFTER_COMMIT)` safer than `@EventListener` for sending an order-confirmation email?',
        options: [
          'It prevents sending a confirmation email if the database transaction later rolls back.',
          'It disables PostgreSQL transactions completely.',
          'It skips SMTP authentication.'
        ],
        correctIndex: 0,
        explanation: 'Side effects should only fire once the primary database state change is durably committed.'
      }
    }
  ],
  'rest-api': [
    {
      id: 'rest-http-fundamentals',
      title: 'HTTP Deep Dive: DNS, TLS, Headers & Cookies',
      level: 'Basic' === 'Basic' ? 'Beginner' : 'Beginner',
      duration: '12 min',
      summary: 'Trace what actually happens in the 120ms after typing a URL: DNS lookup -> TCP handshake -> TLS 1.3 -> HTTP headers/cookies -> JSON response.',
      animation: {
        mode: 'pipeline',
        title: 'Complete Journey of an HTTPS Request',
        steps: [
          {
            nodes: [
              { id: 'h1', label: 'DNS', sub: 'Name -> IP' },
              { id: 'h2', label: 'TCP + TLS 1.3', sub: 'Encrypted Pipe' },
              { id: 'h3', label: 'HTTP Request', sub: 'Method + Headers' },
              { id: 'h4', label: 'Response', sub: 'Status + Body' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'HTTPS :443' },
            caption: 'Step 1 — DNS resolves domain to Load Balancer IP, TLS 1.3 encrypts the pipe, and HTTP carries method, headers, and JSON body.'
          }
        ]
      },
      pillars: {
        importance: 'Debugging CORS errors, cookie auth, timeouts, and SSL certificate expiry becomes effortless once you understand HTTP itself.',
        why: 'Every REST, GraphQL, and Webhook bug lives inside headers (`Content-Type`, `Authorization`, `Set-Cookie`, `Cache-Control`).',
        where: ['Every web browser, mobile app, curl check, and Load Balancer health probe'],
        how: {
          intro: 'Set secure cookie attributes for browser-based session/refresh tokens:',
          file: 'SecureCookie.java',
          lang: 'java',
          code: `ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", token)
  .httpOnly(true)   // JS cannot read it (blocks XSS theft!)
  .secure(true)     // HTTPS only
  .sameSite("Lax")  // Mitigates CSRF
  .path("/api/v1/auth/refresh")
  .maxAge(Duration.ofDays(7))
  .build();`
        },
        conditions: {
          useWhen: ['Path params (`/orders/42`) for identifying a resource; Query params (`?status=PAID&page=0`) for filtering/sorting'],
          avoidWhen: ['Never put passwords, tokens, or PII in URL query strings — URLs are logged everywhere in proxies and browser history'],
          alternatives: 'Always pass tokens in `Authorization` header or `HttpOnly` Secure cookies.'
        }
      },
      practice: {
        task: 'Run `curl -v https://manasareddy-140402.github.io/javaverse-platform/` and inspect TLS version, status code, and `Cache-Control` response headers.',
        solution: 'Notice HTTP/2, status `200`, `content-type: text/html`, and caching headers from GitHub Pages CDN.'
      },
      projectLink: { stage: 2, text: 'Stage 2 follows strict HTTP verb, path/query, and header conventions.' },
      quiz: {
        question: 'Which cookie flag prevents client-side JavaScript (`document.cookie`) from stealing a token during an XSS attack?',
        options: ['HttpOnly', 'Path=/', 'Max-Age=60'],
        correctIndex: 0,
        explanation: '`HttpOnly` cookies are sent automatically by browsers on matching requests but stay invisible to JS.'
      }
    },
    {
      id: 'rest-file-uploads-s3',
      title: 'File Uploads, Pre-Signed S3 URLs & Streaming',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Stop uploading 50 MB videos/PDFs through your Spring Boot pods! Let clients upload directly to Amazon S3 via short-lived Pre-Signed URLs.',
      animation: {
        mode: 'pipeline',
        title: 'Direct-to-S3 Pre-Signed Upload Pattern',
        steps: [
          {
            nodes: [
              { id: 'u1', label: 'Browser / App', sub: '1. Ask for URL' },
              { id: 'u2', label: 'Spring API', sub: 'Sign 5-min URL' },
              { id: 'u3', label: 'Amazon S3', sub: 'Direct PUT File' },
              { id: 'u4', label: 'Postgres', sub: 'Save Key Only' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 2, label: 'Bypass App RAM!' },
            caption: 'Step 1 — Spring Boot validates auth/size and signs a 5-minute S3 PUT URL. The heavy file streams straight to S3 — zero JVM memory wasted.'
          }
        ]
      },
      pillars: {
        importance: 'Streaming big uploads through API pods saturates Tomcat threads, network egress, and heap RAM simultaneously.',
        why: 'Pre-signed URLs keep your S3 bucket 100% private while offloading 100% of file bandwidth directly to AWS S3.',
        where: ['Product images, user avatars, PDF invoices, KYC document uploads'],
        how: {
          intro: 'Generate a 5-minute private S3 upload URL with AWS SDK v2 `S3Presigner`:',
          file: 'UploadUrlService.java',
          lang: 'java',
          code: `public String createUploadUrl(String bucket, String key, String contentType) {
  var req = PutObjectRequest.builder().bucket(bucket).key(key).contentType(contentType).build();
  var presign = PutObjectPresignRequest.builder()
    .signatureDuration(Duration.ofMinutes(5)).putObjectRequest(req).build();
  return presigner.presignPutObject(presign).url().toString();
}`
        },
        conditions: {
          useWhen: ['Files larger than ~1 MB, high-traffic avatars/images, private downloadable invoices'],
          avoidWhen: ['Always validate file extension/MIME type, max size, and virus-scan user uploads asynchronously'],
          alternatives: 'Small files (<1 MB) can stream cleanly via Spring `MultipartFile` directly into S3.'
        }
      },
      practice: {
        task: 'Return a JSON `{ uploadUrl, objectKey }` from `POST /api/v1/products/{sku}/image-url` scoped to `products/{sku}/{uuid}.jpg` so users cannot overwrite others’ files.',
        solution: 'Generate the S3 key strictly on the server (never trust raw client filenames containing `../`!).'
      },
      projectLink: { stage: 6, text: 'Serve ShopStream product photos and PDF invoices via private S3 pre-signed URLs.' },
      quiz: {
        question: 'Why are Pre-Signed S3 URLs preferred over proxying large file uploads directly through Spring Boot pods?',
        options: [
          'Clients transfer bytes straight to S3, saving JVM memory, threads, and API bandwidth while keeping the bucket private.',
          'Pre-Signed URLs make files publicly searchable on Google.',
          'Spring Boot cannot handle HTTPS uploads.'
        ],
        correctIndex: 0,
        explanation: 'Your API stays fast and stateless while S3 absorbs heavy file transfer natively.'
      }
    },
    {
      id: 'rest-contract-testing',
      title: 'API Testing: curl, Postman & Contract Testing',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Prevent microservice integration surprises by automating REST assertions and consumer-driven contract tests (Pact / Spring Cloud Contract).',
      animation: {
        mode: 'pipeline',
        title: 'Consumer-Driven Contract Testing Between Two Services',
        steps: [
          {
            nodes: [
              { id: 'p1', label: 'Order Svc', sub: 'Defines Contract' },
              { id: 'p2', label: 'Contract JSON', sub: 'Expected Fields' },
              { id: 'p3', label: 'Payment Svc CI', sub: 'Verifies Contract' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 2, label: 'Blocks Breaking Rename' },
            caption: 'Step 1 — If Payment Service renames `status` to `paymentState`, its OWN CI pipeline fails immediately before deploying.'
          }
        ]
      },
      pillars: {
        importance: 'Mocks pass even when the real partner service changed a JSON field name last week. Contract tests catch schema drift automatically.',
        why: 'Avoids spinning up 12 microservices simultaneously just to verify two APIs agree on JSON shape.',
        where: ['Multi-team REST microservices, public partner SDK verification'],
        how: {
          intro: 'Quick reproducible `curl` smoke-test snippet safe for Jenkins/GitHub Actions:',
          file: 'smoke-test.sh',
          lang: 'bash',
          code: `# Verify readiness + JSON field with -f (fail exit code on 4xx/5xx)
curl -sf http://localhost:8080/actuator/health | grep -q '"status":"UP"'
curl -sf http://localhost:8080/api/v1/products?size=1 | grep -q '"sku"'`
        },
        conditions: {
          useWhen: ['Cross-team microservice APIs evolving independently'],
          avoidWhen: ['Single-team monolith — simple `MockMvc` / `@SpringBootTest` covers it faster'],
          alternatives: 'OpenAPI diff tools (`oasdiff`) running directly in PR checks.'
        }
      },
      practice: {
        task: 'Add an OpenAPI breaking-change check (`oasdiff`) conceptually to PR review blocking removed fields or changed response types.',
        solution: 'Export `openapi.json` from `springdoc-openapi` in CI and diff against `main` branch’s spec.'
      },
      projectLink: { stage: 6, text: 'Run `curl` smoke tests right after every Stage 6 EKS deployment.' },
      quiz: {
        question: 'What problem does Contract Testing (or OpenAPI diffing) solve between two microservices?',
        options: [
          'It catches breaking JSON field renames or type changes in CI before services deploy out of sync.',
          'It eliminates the need for HTTPS.',
          'It speeds up SQL queries.'
        ],
        correctIndex: 0,
        explanation: 'Verifying shared API contracts stops silent integration failures between independent teams.'
      }
    }
  ]
};
