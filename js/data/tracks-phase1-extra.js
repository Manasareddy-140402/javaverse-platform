// Phase 1 Real-Time Production Extensions: Core Java (+3) & DSA (+3)

export const PHASE1_EXTRA_TOPICS = {
  java: [
    {
      id: 'java-memory-gc',
      title: 'Memory Model (Stack vs Heap), Exceptions & GC',
      level: 'Intermediate',
      duration: '15 min',
      summary: 'Trace Stack frames vs Heap objects, try-with-resources cleanup, and how G1GC/ZGC prevents memory leaks and OutOfMemoryErrors in production.',
      animation: {
        mode: 'compare',
        title: 'JVM Stack Frames vs Heap Memory & Garbage Collection',
        steps: [
          {
            leftTitle: 'Thread Stack (Fast, Private)',
            leftItems: ['Method frames & local primitives', 'References pointing to Heap', 'Auto-freed when method returns'],
            rightTitle: 'Shared Heap (GC Managed)',
            rightItems: ['Young Gen (Eden / Survivor)', 'Old Gen (Long-lived objects)', 'GC clears unreachable objects'],
            activeSide: 'both',
            metric: 'StackOverflowError vs OutOfMemoryError',
            caption: 'Step 1 — Every thread gets its own Stack for call frames. Objects (`new Order()`) live on the shared Heap until no live reference points to them.'
          },
          {
            leftItems: ['Unclosed DB Connection?', 'Causes pool exhaustion!'],
            rightItems: ['Minor GC sweeps dead Eden objs', 'Unreachable Order -> freed', 'try-with-resources closes I/O'],
            activeSide: 'right',
            metric: 'Use -XX:+UseZGC or G1GC in Java 21',
            caption: 'Step 2 — Garbage Collection ONLY reclaims unreachable objects. A static HashMap growing forever still causes OutOfMemoryError (memory leak)!'
          }
        ]
      },
      pillars: {
        importance: 'Production JVM crashes are most often caused by unclosed streams/connections, swallowed exceptions, or unbounded caches triggering OutOfMemoryError.',
        why: 'Separating short-lived young objects from long-lived objects lets modern generational collectors (G1GC / ZGC) pause for only milliseconds.',
        where: [
          'Diagnosing `java.lang.OutOfMemoryError: Java heap space` with heap dumps (`jcmd`, Eclipse MAT)',
          'Safe file, socket, and JDBC resource cleanup using `try-with-resources`'
        ],
        how: {
          intro: 'Throw meaningful domain exceptions and always close resources cleanly with `try-with-resources`:',
          file: 'SafeResourceLoader.java',
          lang: 'java',
          code: `import java.io.*;
import java.nio.file.*;

public class SafeResourceLoader {
  public String readConfig(Path path) {
    // Automatically calls close() even if an exception is thrown!
    try (var reader = Files.newBufferedReader(path)) {
      return reader.readLine();
    } catch (IOException ex) {
      throw new UncheckedIOException("Failed reading config: " + path, ex);
    }
  }
}`
        },
        conditions: {
          useWhen: [
            'Custom domain exceptions (`OrderNotFoundException`) with HTTP mapping in REST APIs',
            'Always log exception WITH stack trace and correlation ID — never printStackTrace()'
          ],
          avoidWhen: [
            'Never swallow exceptions in an empty `catch (Exception e) {}` block',
            'Never use exceptions for normal control flow (like ending a loop) — costly stack trace capture!'
          ],
          alternatives: 'Caffeine bounded caches (`maximumSize` + `expireAfterWrite`) to stop Heap leaks.'
        }
      },
      practice: {
        task: 'Spot & fix a memory leak: A service adds every request ID into a `static List<String>` for debugging. Refactor it to a bounded ring/cache keeping only the latest 1,000 IDs.',
        solution: 'Use `Caffeine.newBuilder().maximumSize(1000).expireAfterWrite(Duration.ofMinutes(15)).build()` or a synchronized `LinkedHashMap` overriding `removeEldestEntry(size() > 1000)`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 wraps file/DB access in try-with-resources and tunes JVM container memory.' },
      quiz: {
        question: 'Can a Java application with Garbage Collection still suffer a memory leak?',
        options: [
          'Yes — if live references (like an unbounded static Map or cache) keep unused objects reachable forever.',
          'No — Garbage Collection deletes every object older than 5 minutes automatically.',
          'Only if you disable the Stack.'
        ],
        correctIndex: 0,
        explanation: 'GC only frees unreachable objects. Unbounded collections holding references prevent reclamation and eventually trigger OutOfMemoryError.'
      }
    },
    {
      id: 'java-generics-patterns',
      title: 'Generics, Sealed Classes & Pattern Matching',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Write type-safe reusable APIs with Generics and model strict finite domain states with Java 21 Sealed Interfaces + exhaustive switch expressions.',
      animation: {
        mode: 'pipeline',
        title: 'Exhaustive Java 21 Pattern Matching Over Payment States',
        steps: [
          {
            nodes: [
              { id: 'p1', label: 'sealed interface', sub: 'PaymentResult', color: '#fb923c' },
              { id: 'p2', label: 'case Paid', sub: 'txnId, amount', color: '#34d399' },
              { id: 'p3', label: 'case Declined', sub: 'reason code', color: '#fb7185' },
              { id: 'p4', label: 'case Pending', sub: 'retryAfter', color: '#fbbf24' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 1, label: 'Compile Check' },
            caption: 'Step 1 — A `sealed interface` explicitly lists every legal subtype. No unknown class can sneak in!'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Deconstruct' },
            caption: 'Step 2 — Pattern matching `switch` extracts record fields cleanly without ugly `instanceof` casts.'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'Zero Missed Cases' },
            caption: 'Step 3 — If someone adds `case Refunded` later, the COMPILER flags every `switch` missing it immediately!'
          }
        ]
      },
      pillars: {
        importance: 'Eliminates `ClassCastException` at runtime and catches missing business-state branches right at compile time.',
        why: 'Raw `Object` lists or loose string statuses (`"PAID"`, `"PAIED"`) hide bugs until customers hit that branch in production.',
        where: [
          'API wrapper types (`ApiResponse<T>`, `PageResult<T>`)',
          'Domain events, order state machines, and Kafka message envelopes'
        ],
        how: {
          intro: 'Combine a `sealed interface`, Java records, and exhaustive `switch` expressions:',
          file: 'PaymentOutcome.java',
          lang: 'java',
          code: `public sealed interface PaymentOutcome permits Paid, Declined, Pending {}
public record Paid(String txnId, long cents) implements PaymentOutcome {}
public record Declined(String reason) implements PaymentOutcome {}
public record Pending(int retrySeconds) implements PaymentOutcome {}

public String formatStatus(PaymentOutcome outcome) {
  return switch (outcome) {
    case Paid(var txn, var cents)   -> "Success " + txn + " ($" + cents / 100.0 + ")";
    case Declined(var reason)       -> "Rejected: " + reason;
    case Pending(var secs)          -> "Retry in " + secs + "s";
  }; // No default needed — compiler guarantees ALL cases handled!
}`
        },
        conditions: {
          useWhen: [
            'Fixed finite set of outcomes/states (PaymentResult, OrderEvent, ApiError)',
            'Reusable containers/repositories (`Repository<T, ID>`)'
          ],
          avoidWhen: [
            'Open plugin ecosystems where external teams add arbitrary new subtypes (use normal open interface)'
          ],
          alternatives: 'Enums for simple constants without per-state payloads.'
        }
      },
      practice: {
        task: 'Add a `Refunded(String refundId, long cents)` record to `PaymentOutcome` and observe how the compiler forces every `switch` to handle it explicitly.',
        solution: 'Add `Refunded` to `permits Paid, Declined, Pending, Refunded` and add `case Refunded(var id, var cents) -> ...` inside `formatStatus`.'
      },
      projectLink: { stage: 4, text: 'Model ShopStream Kafka events (`OrderCreated`, `PaymentFailed`, `StockReleased`) with sealed records.' },
      quiz: {
        question: 'What is the biggest advantage of omitting `default:` when switching on a `sealed interface`?',
        options: [
          'The compiler throws an error whenever a new subtype is added and left unhandled in a switch.',
          'It makes the JVM skip bytecode verification.',
          'It automatically serializes records into JSON.'
        ],
        correctIndex: 0,
        explanation: 'Exhaustive switches prevent silent bugs when domain models evolve.'
      }
    },
    {
      id: 'java-testing-junit',
      title: 'Testing in Java (JUnit 5, Mockito & TDD)',
      level: 'Beginner',
      duration: '13 min',
      summary: 'Build confidence to refactor safely using fast Arrange-Act-Assert unit tests, Mockito stubs, and parameterized edge-case checks.',
      animation: {
        mode: 'pipeline',
        title: 'Arrange → Act → Assert Test Pyramid Flow',
        steps: [
          {
            nodes: [
              { id: 'u', label: 'Unit Tests', sub: 'JUnit + Mockito (ms)', color: '#34d399' },
              { id: 'i', label: 'Integration', sub: 'Testcontainers (s)', color: '#22d3ee' },
              { id: 'e', label: 'E2E Smoke', sub: 'API Flows (min)', color: '#fbbf24' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 0, label: '70% Fast Base' },
            caption: 'Step 1 — Write many fast unit tests mocking external HTTP/DB calls to verify business math & edge cases in milliseconds.'
          },
          {
            activeIndex: 1,
            packet: { from: 0, to: 1, label: '20% Real DB/Kafka' },
            caption: 'Step 2 — Integration tests verify real SQL queries, migrations, and Spring wiring using Testcontainers.'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: '10% Critical Path' },
            caption: 'Step 3 — A few E2E smoke tests prove login → checkout → payment works after CI deploys.'
          }
        ]
      },
      pillars: {
        importance: 'Without automated tests, every deploy feels like gambling. Good tests let you upgrade Spring Boot, refactor services, and ship daily with confidence.',
        why: 'Manual Postman clicking breaks the moment someone forgets to re-test an old edge case after changing shared code.',
        where: ['Every CI/CD gate (`mvn verify`) before merging pull requests'],
        how: {
          intro: 'Clean Arrange-Act-Assert unit test mocking `PaymentGateway` with Mockito:',
          file: 'OrderServiceTest.java',
          lang: 'java',
          code: `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
  @Mock PaymentGateway gateway;
  @InjectMocks OrderService orderService;

  @Test
  void shouldRejectNonPositiveOrderTotal() {
    assertThrows(IllegalArgumentException.class,
      () -> orderService.checkout("ORD-1", 0.0));
    verifyNoInteractions(gateway); // Must NEVER charge card on invalid total!
  }

  @Test
  void shouldReturnPaidWhenGatewayApproves() {
    when(gateway.pay("ORD-2", 99.0)).thenReturn(true);
    assertEquals("PAID", orderService.checkout("ORD-2", 99.0));
  }
}`
        },
        conditions: {
          useWhen: ['Every business rule, pricing calculation, boundary check, and bug regression fix'],
          avoidWhen: ['Do not test trivial getters/setters or mock the class under test itself!'],
          alternatives: 'AssertJ for fluent readable assertions, WireMock for stubbing external REST APIs.'
        }
      },
      practice: {
        task: 'Write a `@ParameterizedTest` with `@ValueSource(doubles = {-10, 0, -0.01})` confirming `checkout()` always throws and never calls the payment gateway.',
        solution: 'Annotate with `@ParameterizedTest`, `@ValueSource`, call `assertThrows(IllegalArgumentException.class, ...)`, and verify `verifyNoInteractions(gateway)`.'
      },
      projectLink: { stage: 1, text: 'Stage 1 runs JUnit 5 tests on every checkout rule before moving to Spring Boot.' },
      quiz: {
        question: 'In a healthy Test Pyramid, which type of automated test should make up the LARGEST share?',
        options: [
          'Fast, isolated Unit Tests covering core business logic.',
          'Slow browser-based End-to-End tests for every tiny edge case.',
          'Manual production checks after deploying.'
        ],
        correctIndex: 0,
        explanation: 'Unit tests run in milliseconds, pinpoint exact bugs, and give instant feedback on every code change.'
      }
    }
  ],
  dsa: [
    {
      id: 'dsa-stack-queue',
      title: 'Stacks, Queues & Monotonic Stack',
      level: 'Beginner',
      duration: '12 min',
      summary: 'See LIFO Stacks solve nested expression validation and next-greater-element problems in O(n), while FIFO Queues drive schedulers and BFS.',
      animation: {
        mode: 'array',
        title: 'LIFO Stack Validating Balanced Brackets "{[()]}"',
        steps: [
          {
            values: ['{', '[', '(', ')', ']', '}'],
            window: [0, 2],
            label: 'Push Openers: { [ (',
            best: 'Stack Size: 3',
            caption: 'Step 1 — Push every opening bracket onto the Stack. The most recent opener sits on TOP (LIFO).'
          },
          {
            values: ['{', '[', '(', ')', ']', '}'],
            window: [2, 3],
            label: 'Pop "(" == ")" ✓',
            best: 'Stack Size: 2',
            caption: 'Step 2 — Closing `)` matches TOP `(`. Pop it cleanly!'
          },
          {
            values: ['{', '[', '(', ')', ']', '}'],
            window: [0, 5],
            label: 'All Matched → Empty!',
            best: 'Valid = true ✓',
            caption: 'Step 3 — Remaining closers pop `[` and `{`. Empty stack at end proves balanced syntax in O(n)!'
          }
        ]
      },
      pillars: {
        importance: 'Stacks power compilers, undo/redo history, and recursion call frames; Queues power thread pools, Kafka buffering, and BFS.',
        why: 'Restricting access to TOP/FRONT enforces ordering guarantees and keeps push/pop/poll strictly O(1).',
        where: [
          'JSON/XML parser validation & IDE bracket matching',
          'Job schedulers, Tomcat request queues, and stock-span / next-warmer-day analytics'
        ],
        how: {
          intro: 'Always use `ArrayDeque` in Java (faster than legacy synchronized `Stack` class!):',
          file: 'BracketValidator.java',
          lang: 'java',
          code: `import java.util.*;

public class BracketValidator {
  public static boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
      if (c == '(' || c == '[' || c == '{') stack.push(c);
      else if (stack.isEmpty()) return false;
      else {
        char open = stack.pop();
        if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
          return false;
      }
    }
    return stack.isEmpty();
  }
}`
        },
        conditions: {
          useWhen: [
            'Stack (LIFO): backtracking, undo history, matching nested structures, monotonic next-greater',
            'Queue (FIFO): task scheduling, level-order BFS, rate-limit sliding timestamps'
          ],
          avoidWhen: ['Avoid legacy `java.util.Stack` (inherits synchronized Vector overhead) — use `ArrayDeque`!'],
          alternatives: 'PriorityQueue when items must leave by urgency rather than arrival order.'
        }
      },
      practice: {
        task: 'Implement "Daily Temperatures": given daily temps `[73,74,75,71,69,72,76,73]`, return how many days until a warmer day using a monotonic decreasing Stack of indices.',
        solution: 'Iterate indices `i`: while stack non-empty and `temps[i] > temps[stack.peek()]`, pop `prev` and set `ans[prev] = i - prev`, then push `i`. O(n) total!'
      },
      projectLink: { stage: 1, text: 'Queue buffers pending CLI orders FIFO before payment processing.' },
      quiz: {
        question: 'Which Java class is recommended for implementing a non-thread-safe Stack or Queue?',
        options: ['ArrayDeque', 'Legacy java.util.Stack', 'TreeSet'],
        correctIndex: 0,
        explanation: 'ArrayDeque is a fast, resizable circular array with O(1) operations at both ends and no unnecessary synchronization.'
      }
    },
    {
      id: 'dsa-linkedlist-lru',
      title: 'Linked Lists & O(1) LRU Cache Design',
      level: 'Intermediate',
      duration: '15 min',
      summary: 'Combine a HashMap with a Doubly Linked List to build a real O(1) Least Recently Used (LRU) Cache — the classic backend interview & systems question.',
      animation: {
        mode: 'pipeline',
        title: 'LRU Cache (Capacity = 3): HashMap + Doubly Linked List',
        steps: [
          {
            nodes: [
              { id: 'h', label: 'HashMap', sub: 'key → Node*', color: '#fbbf24' },
              { id: 'n1', label: 'MRU: SKU-A', sub: 'Head', color: '#34d399' },
              { id: 'n2', label: 'SKU-B', sub: 'Middle', color: '#22d3ee' },
              { id: 'n3', label: 'LRU: SKU-C', sub: 'Evict First!', color: '#fb7185' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'get(SKU-B)' },
            caption: 'Step 1 — HashMap finds Node `SKU-B` in O(1), then Doubly Linked List unlinks and moves it to HEAD (most recently used) in O(1)!'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'put(SKU-D)' },
            caption: 'Step 2 — Cache is full! Insert `SKU-D` at Head and instantly evict `SKU-C` from Tail — zero array shifting!'
          }
        ]
      },
      pillars: {
        importance: 'LRU eviction powers Redis, CPU caches, browser caches, and database buffer pools so RAM stays strictly bounded.',
        why: 'A HashMap alone cannot track recency order; a Linked List alone takes O(n) to find a key. Combining both achieves O(1) `get` and `put`!',
        where: ['Redis `allkeys-lru`, Caffeine cache, DNS resolvers, CDN edge nodes'],
        how: {
          intro: 'Java’s `LinkedHashMap` already supports access-order LRU in just 10 lines!',
          file: 'SimpleLruCache.java',
          lang: 'java',
          code: `import java.util.*;

public class SimpleLruCache<K, V> extends LinkedHashMap<K, V> {
  private final int capacity;

  public SimpleLruCache(int capacity) {
    super(capacity, 0.75f, true); // accessOrder = true moves accessed keys to tail!
    this.capacity = capacity;
  }

  @Override
  protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
    return size() > capacity; // Automatically evicts least recently used!
  }
}`
        },
        conditions: {
          useWhen: ['Bounded hot-key caching where recent items are likely to be requested again soon'],
          avoidWhen: ['Not thread-safe by itself; for concurrent Spring Boot apps use Caffeine (W-TinyLFU)!'],
          alternatives: 'LFU (Least Frequently Used), Redis with TTL + eviction policy.'
        }
      },
      practice: {
        task: 'Write a custom `LRUCache` class WITHOUT `LinkedHashMap` using dummy `head`/`tail` doubly-linked nodes + `HashMap<Integer, Node>`.',
        solution: 'Dummy sentinel nodes eliminate null checks when unlinking or inserting at Head/Tail. Implement helper methods `remove(node)` and `insertFront(node)`.'
      },
      projectLink: { stage: 3, text: 'Understand how Redis evicts stale product entries before hitting PostgreSQL in Stage 3.' },
      quiz: {
        question: 'Why does a Doubly Linked List pair better with HashMap than an ArrayList for an O(1) LRU cache?',
        options: [
          'Unlinking a middle node and moving it to the front takes O(1) pointer updates instead of O(n) shifting.',
          'ArrayList cannot store custom objects.',
          'Linked Lists use zero extra memory for pointers.'
        ],
        correctIndex: 0,
        explanation: 'With direct node pointers from the HashMap, doubly-linked list removal and re-insertion require only 4 pointer assignments.'
      }
    },
    {
      id: 'dsa-sorting-bsearch',
      title: 'Binary Search, Sorting & Search-on-Answer',
      level: 'Beginner',
      duration: '13 min',
      summary: 'Halve sorted search spaces in O(log n) — and learn the hidden real-world superpower: Binary Search on the Answer space!',
      animation: {
        mode: 'array',
        title: 'Binary Search Locating Target 42 in Sorted Array',
        steps: [
          {
            values: [8, 15, 24, 31, 42, 67],
            window: [0, 5],
            label: 'mid = idx 2 (val 24) < 42',
            best: 'Discard Left Half',
            caption: 'Step 1 — Compare target 42 with midpoint 24. Because array is sorted, 0..2 can never contain 42!'
          },
          {
            values: [8, 15, 24, 31, 42, 67],
            window: [3, 5],
            label: 'mid = idx 4 (val 42) == 42 ⭐',
            best: 'Found in 2 steps!',
            caption: 'Step 2 — Found instantly! Searching 1 billion sorted records takes only ~30 comparisons.'
          }
        ]
      },
      pillars: {
        importance: 'Binary search and TimSort (`Collections.sort` / `Arrays.sort`) underlie database lookups, log timestamp scans, and capacity tuning.',
        why: 'Linear scan checks every element (1,000,000 steps). Binary search cuts remaining candidates in half every step (20 steps!).',
        where: ['`git bisect` finding the exact bad commit, time-range log search, shipping capacity optimization'],
        how: {
          intro: 'Overflow-safe binary search midpoint formula `left + (right - left) / 2`:',
          file: 'BinarySearch.java',
          lang: 'java',
          code: `public class BinarySearch {
  public static int search(int[] sorted, int target) {
    int left = 0, right = sorted.length - 1;
    while (left <= right) {
      int mid = left + (right - left) / 2; // Prevents int overflow!
      if (sorted[mid] == target) return mid;
      if (sorted[mid] < target) left = mid + 1;
      else right = mid - 1;
    }
    return -1;
  }
}`
        },
        conditions: {
          useWhen: [
            'Sorted arrays or monotonic yes/no feasibility functions ("minimum servers needed to finish in H hours")',
            'TimSort (used by Java for objects) is stable and O(n log n) worst-case'
          ],
          avoidWhen: ['Unsorted data queried only once — sorting costs O(n log n), which is slower than one O(n) scan!'],
          alternatives: 'HashMap for unsorted exact lookups; TreeSet for dynamic sorted inserts + search.'
        }
      },
      practice: {
        task: 'Solve "Ship Packages Within D Days": binary search minimum ship capacity between `max(weights)` and `sum(weights)` using a greedy feasibility check.',
        solution: 'For each `mid` capacity, count days needed greedily. If `days <= D`, try smaller (`right = mid`); else increase (`left = mid + 1`).'
      },
      projectLink: { stage: 2, text: 'Apply sorted range reasoning when designing PostgreSQL ORDER BY / cursor queries.' },
      quiz: {
        question: 'Why do engineers write `mid = left + (right - left) / 2` instead of `(left + right) / 2`?',
        options: [
          'To prevent signed 32-bit integer overflow when left + right exceeds Integer.MAX_VALUE.',
          'Because Java forbids adding two indices inside a while loop.',
          'It runs in O(1) instead of O(log n).'
        ],
        correctIndex: 0,
        explanation: 'For very large arrays, `left + right` can overflow into a negative number causing ArrayIndexOutOfBoundsException.'
      }
    }
  ]
};
