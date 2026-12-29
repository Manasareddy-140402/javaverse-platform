export const CORE_TRACKS = [
  {
    id: 'java',
    title: 'Core Java',
    shortTitle: 'Java',
    icon: '☕',
    color: '#fb923c',
    phase: 'Phase 1 · Foundation',
    phaseNum: 1,
    description:
      'Master Java from zero: JVM internals, OOP design, Collections, Streams, Concurrency, and modern Java 21 features powering enterprise backends.',
    topics: [
      {
        id: 'java-jvm',
        title: 'JVM, JDK, JRE & How Java Runs',
        level: 'Beginner',
        duration: '12 min',
        summary: 'Understand Write Once, Run Anywhere by tracing Java source code through javac, bytecode, ClassLoader, JIT compiler, and Garbage Collection.',
        animation: {
          mode: 'pipeline',
          title: 'Java Compilation & JVM Execution Flow',
          steps: [
            {
              nodes: [
                { id: 'src', label: 'Order.java', sub: 'Human Code', color: '#fb923c' },
                { id: 'javac', label: 'javac Compiler', sub: 'JDK Tool', color: '#6366f1' },
                { id: 'byte', label: 'Order.class', sub: 'Bytecode', color: '#22d3ee' },
                { id: 'jvm', label: 'JVM Engine', sub: 'ClassLoader + JIT', color: '#a78bfa' },
                { id: 'cpu', label: 'OS / CPU', sub: 'Machine Code', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 0, label: '.java' },
              caption: 'Step 1 — You write human-readable source code in Order.java using the JDK.'
            },
            {
              activeIndex: 1,
              packet: { from: 0, to: 1, label: 'Compile' },
              caption: 'Step 2 — javac checks types and syntax at compile time, catching bugs before the app ever runs.'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'Bytecode' },
              caption: 'Step 3 — javac emits platform-independent Bytecode (.class). The exact same file runs on Linux, macOS, and Windows.'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Load & JIT' },
              caption: 'Step 4 — JVM loads bytecode, verifies safety, and the JIT compiler compiles hot loops into blazing-fast native machine code.'
            },
            {
              activeIndex: 4,
              packet: { from: 3, to: 4, label: 'Execute' },
              caption: 'Step 5 — Native instructions run on CPU while the Garbage Collector automatically reclaims unused heap objects.'
            }
          ]
        },
        pillars: {
          importance: 'Every performance issue, memory leak (OutOfMemoryError), and deployment choice in Java starts with knowing what the JDK builds and how the JVM executes it at runtime.',
          why: 'C/C++ binaries must be recompiled separately for every OS/CPU and require manual memory freeing. Java solves both with portable bytecode, automatic Garbage Collection, and runtime JIT optimization.',
          where: [
            'High-throughput payment gateways, banking cores, and trading platforms',
            'Enterprise Spring Boot backends running inside Linux Docker containers',
            'Big-data engines like Apache Kafka, Spark, and Elasticsearch'
          ],
          how: {
            intro: 'Create a simple Java 21 record-based entry point, compile with `javac`, and execute on the JVM with `java`:',
            file: 'HelloShop.java',
            lang: 'java',
            code: `public class HelloShop {
  // Java 21 immutable record — replaces boilerplate getters/equals/toString
  record Product(String sku, double price) {}

  public static void main(String[] args) {
    var item = new Product("BOOK-101", 29.99);
    System.out.println("Loaded on JVM: " + item.sku() + " -> $" + item.price());
    System.out.println("Java Version: " + System.getProperty("java.version"));
  }
}

// Terminal:
// javac HelloShop.java   -> produces HelloShop.class (bytecode)
// java HelloShop         -> starts JVM and executes main()`
          },
          conditions: {
            useWhen: [
              'Long-running backend servers where JIT warmup pays off with huge throughput',
              'Cross-platform enterprise software with strict type safety and maintainability',
              'Teams needing mature libraries, profiling tools, and predictable memory safety'
            ],
            avoidWhen: [
              'Tiny ultra-fast-startup CLI scripts or cold-start serverless functions (unless using GraalVM Native Image)',
              'Ultra-low-level kernel drivers or microcontrollers with only a few KB of RAM'
            ],
            alternatives: 'Go (fast startup, smaller containers), Rust (zero GC, max hardware control), GraalVM Native Image (AOT-compiled Java).'
          }
        },
        projectLink: { stage: 1, text: 'Stage 1 of ShopStream compiles your pure Java Order Engine into a runnable JAR on JVM 21.' },
        quiz: {
          question: 'Why can the same compiled .class file run on both macOS and Linux?',
          options: [
            'Each OS installs its own JVM that translates platform-neutral bytecode into native CPU instructions.',
            'javac bundles Windows, macOS, and Linux binaries inside every .class file.',
            'The operating system executes Java source code directly without any compiler.'
          ],
          correctIndex: 0,
          explanation: 'Bytecode is an intermediate format targeted at the JVM specification. Each platform provides a JVM implementation that executes or JIT-compiles that bytecode for the host CPU.'
        }
      },
      {
        id: 'java-oop',
        title: 'OOP Overview: How All 4 Pillars Work Together',
        level: 'Beginner',
        duration: '15 min',
        summary: 'Big-picture view of Encapsulation, Abstraction, Inheritance, and Polymorphism together. Each pillar also has its own dedicated animated deep-dive lesson right below in Basic.',
        deepGuide: {
          steps: [
            'Open **OOP 1 · Encapsulation** for private state, validation gates, and immutable defensive copies.',
            'Open **OOP 2 · Inheritance** for extends, method overriding, super constructors, and when to prefer composition.',
            'Open **OOP 3 · Polymorphism** for compile-time overloading vs runtime dynamic dispatch.',
            'Open **OOP 4 · Abstraction** for hiding S3/DB/HTTP complexity behind minimal testable contracts.',
            'Then continue to Intermediate for **All 5 SOLID Principles** with bad vs good Java examples.'
          ]
        },
        animation: {
          mode: 'hub',
          title: 'Polymorphism: Checkout Service Calling Any Payment Method',
          steps: [
            {
              center: { label: 'CheckoutService', sub: 'Uses PaymentGateway', color: '#6366f1' },
              satellites: [
                { label: 'PaymentGateway', sub: 'interface pay()', color: '#22d3ee' },
                { label: 'CardPayment', sub: 'Stripe API', color: '#34d399' },
                { label: 'UpiPayment', sub: 'UPI Intent', color: '#fbbf24' },
                { label: 'WalletPayment', sub: 'Store Credit', color: '#a78bfa' }
              ],
              active: [0],
              caption: 'Step 1 — CheckoutService depends ONLY on the PaymentGateway interface, never on concrete classes.'
            },
            {
              active: [0, 1],
              packetLabel: 'pay(amount)',
              caption: 'Step 2 — Abstraction hides card tokens, network retries, and signatures behind one clean method: pay(amount).'
            },
            {
              active: [0, 2],
              packetLabel: 'Card flow',
              caption: 'Step 3 — Runtime polymorphism dispatches to CardPayment when the customer chooses Credit Card.'
            },
            {
              active: [0, 3],
              packetLabel: 'UPI flow',
              caption: 'Step 4 — Switch to UpiPayment with zero changes to CheckoutService (Open/Closed Principle).'
            },
            {
              active: [0, 4],
              packetLabel: 'New Provider!',
              caption: 'Step 5 — Adding WalletPayment later requires only a new class implementing PaymentGateway—existing tests stay untouched!'
            }
          ]
        },
        pillars: {
          importance: 'OOP turns messy procedural scripts into clean domain models. Combined with SOLID principles, teams can safely ship features across dozens of developers without cascading regressions.',
          why: 'When business rules are scattered across giant if/else blocks, adding one new payment type or discount rule risks breaking every other flow. Interfaces + encapsulation isolate change.',
          where: [
            'Spring Framework beans and Strategy/Factory design patterns',
            'Domain-driven entities (Order, Customer, InventoryItem) in microservices',
            'Plugin architectures (multiple DB drivers implementing JDBC Connection)'
          ],
          how: {
            intro: 'Program to an interface (`PaymentGateway`) and inject implementations via constructor:',
            file: 'CheckoutService.java',
            lang: 'java',
            code: `public interface PaymentGateway {
  boolean pay(String orderId, double amount);
}

public class CardPayment implements PaymentGateway {
  @Override
  public boolean pay(String orderId, double amount) {
    System.out.println("Charging card $" + amount + " for " + orderId);
    return true;
  }
}

public class CheckoutService {
  private final PaymentGateway gateway; // Encapsulated dependency

  public CheckoutService(PaymentGateway gateway) {
    this.gateway = gateway;
  }

  public String checkout(String orderId, double total) {
    if (total <= 0) throw new IllegalArgumentException("Total must be positive");
    return gateway.pay(orderId, total) ? "PAID" : "FAILED";
  }
}`
          },
          conditions: {
            useWhen: [
              'Multiple interchangeable behaviors exist (payments, shipping calculators, notifications)',
              'Domain rules enforce invariants that must never be bypassed (negative balance, invalid state)',
              'Medium-to-large codebases maintained by multiple engineers over years'
            ],
            avoidWhen: [
              'Deep inheritance hierarchies (3+ levels) — prefer composition over inheritance!',
              'Pure data transformations where simple Java records + static functions are clearer'
            ],
            alternatives: 'Functional style using Java records, sealed interfaces, and pattern matching.'
          }
        },
        projectLink: { stage: 1, text: 'Stage 1 uses PaymentStrategy & Order invariants to swap pricing/payment rules cleanly.' },
        quiz: {
          question: 'Which design choice best follows the Open/Closed Principle when adding Apple Pay?',
          options: [
            'Create ApplePayPayment implementing PaymentGateway without modifying CheckoutService.',
            'Add a new else-if branch inside CheckoutService.checkout() checking paymentType string.',
            'Copy CheckoutService into a new AppleCheckoutService class.'
          ],
          correctIndex: 0,
          explanation: 'Implementing the existing interface lets you extend behavior without editing tested, working code.'
        }
      },
      {
        id: 'java-collections',
        title: 'Collections Framework & HashMap Internals',
        level: 'Intermediate',
        duration: '14 min',
        summary: 'Visualize how HashMap computes hashCode(), places entries into buckets, handles collisions with linked lists/red-black trees, and achieves O(1) lookup.',
        animation: {
          mode: 'buckets',
          title: 'HashMap Bucket Storage & Collision Handling',
          steps: [
            {
              caption: 'Step 1 — HashMap maintains an array of 16 buckets (indices 0..15). Empty buckets wait for keys.',
              buckets: [
                { idx: 0, items: [] },
                { idx: 2, items: [] },
                { idx: 5, items: [] },
                { idx: 9, items: [] },
                { idx: 13, items: [] }
              ],
              incoming: null
            },
            {
              caption: 'Step 2 — put("SKU-1", 49): hash("SKU-1") & 15 = bucket 2. Stored in O(1) time!',
              buckets: [
                { idx: 0, items: [] },
                { idx: 2, items: ['SKU-1: $49'] },
                { idx: 5, items: [] },
                { idx: 9, items: [] },
                { idx: 13, items: [] }
              ],
              incoming: 'hash("SKU-1") → [2]',
              highlightIdx: 2
            },
            {
              caption: 'Step 3 — put("SKU-9", 19): hashes directly to bucket 9. No scanning required.',
              buckets: [
                { idx: 0, items: [] },
                { idx: 2, items: ['SKU-1: $49'] },
                { idx: 5, items: [] },
                { idx: 9, items: ['SKU-9: $19'] },
                { idx: 13, items: [] }
              ],
              incoming: 'hash("SKU-9") → [9]',
              highlightIdx: 9
            },
            {
              caption: 'Step 4 — Collision! put("SKU-17", 99) ALSO hashes to bucket 2. Java chains it in the bucket and uses equals() to distinguish keys.',
              buckets: [
                { idx: 0, items: [] },
                { idx: 2, items: ['SKU-1: $49', 'SKU-17: $99'] },
                { idx: 5, items: [] },
                { idx: 9, items: ['SKU-9: $19'] },
                { idx: 13, items: [] }
              ],
              incoming: 'COLLISION → [2]',
              highlightIdx: 2
            },
            {
              caption: 'Step 5 — Java 8+: If one bucket reaches 8+ entries (table ≥ 64), the list converts to a Red-Black Tree so worst-case lookup stays O(log n).',
              buckets: [
                { idx: 0, items: [] },
                { idx: 2, items: ['Tree: SKU-1 / SKU-17 / ...'], tree: true },
                { idx: 5, items: [] },
                { idx: 9, items: ['SKU-9: $19'] },
                { idx: 13, items: [] }
              ],
              incoming: 'Treeify → O(log n)',
              highlightIdx: 2
            }
          ]
        },
        pillars: {
          importance: 'Picking the wrong collection turns a 5ms API endpoint into a 5-second CPU spike under production traffic. HashMap, ArrayList, ArrayDeque, and TreeMap are daily backend tools.',
          why: 'Arrays have fixed size and O(n) search by key. The Collections Framework provides battle-tested dynamic lists, unique sets, sorted maps, and hash tables with clear Big-O guarantees.',
          where: [
            'In-memory product caches and deduplicating order IDs (HashSet)',
            'Preserving request ordering in JSON responses (LinkedHashMap / ArrayList)',
            'Thread-safe counters and session registries (ConcurrentHashMap)'
          ],
          how: {
            intro: 'Always override both `equals()` and `hashCode()` (Java records do this automatically!) and choose the right interface type:',
            file: 'CatalogIndex.java',
            lang: 'java',
            code: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class CatalogIndex {
  private final Map<String, Double> prices = new ConcurrentHashMap<>();
  private final Set<String> featured = new LinkedHashSet<>(); // Keeps insertion order

  public void addProduct(String sku, double price, boolean isFeatured) {
    prices.put(sku, price);
    if (isFeatured) featured.add(sku);
  }

  public double lookupPrice(String sku) {
    return prices.getOrDefault(sku, 0.0); // O(1) average lookup
  }
}`
          },
          conditions: {
            useWhen: [
              'ArrayList: fast index reads & append-heavy lists (default List choice)',
              'HashMap/HashSet: fast O(1) lookups or deduplication when order doesn’t matter',
              'ConcurrentHashMap: shared maps read/written by multiple threads'
            ],
            avoidWhen: [
              'Never use plain HashMap across multiple threads without synchronization (data corruption!)',
              'Avoid LinkedList unless you specifically need constant-time removals at known iterator nodes'
            ],
            alternatives: 'Guava ImmutableMap / Caffeine Cache for bounded TTL in-memory caching.'
          }
        },
        projectLink: { stage: 1, text: 'Stage 1 uses HashMap for O(1) SKU lookup and LinkedHashSet for cart deduplication.' },
        quiz: {
          question: 'What happens if a custom class overrides equals() but forgets to override hashCode()?',
          options: [
            'Equal objects can land in different HashMap buckets, so get() fails to find them.',
            'Java automatically throws a compile error on every class missing hashCode().',
            'HashMap automatically switches to sorting all keys alphabetically.'
          ],
          correctIndex: 0,
          explanation: 'HashMap locates the bucket using hashCode() FIRST and only calls equals() inside that bucket. Broken hashCode violates the contract.'
        }
      },
      {
        id: 'java-streams',
        title: 'Streams, Lambdas & Optional',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Replace deeply nested for-loops with declarative, lazy data pipelines using filter, map, reduce, and null-safe Optional chaining.',
        animation: {
          mode: 'pipeline',
          title: 'Lazy Java Stream Pipeline Processing Orders',
          steps: [
            {
              nodes: [
                { id: 's1', label: 'orders.stream()', sub: '5 Orders', color: '#fb923c' },
                { id: 's2', label: '.filter(PAID)', sub: 'Keep Paid', color: '#6366f1' },
                { id: 's3', label: '.map(total)', sub: 'Extract $', color: '#22d3ee' },
                { id: 's4', label: '.sorted()', sub: 'Desc', color: '#a78bfa' },
                { id: 's5', label: '.reduce(sum)', sub: 'Terminal Op', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 0, label: '5 items' },
              caption: 'Step 1 — Stream source wraps the list without copying it. Intermediate operations are lazy—nothing runs yet!'
            },
            {
              activeIndex: 1,
              packet: { from: 0, to: 1, label: 'PAID?' },
              caption: 'Step 2 — filter() discards CANCELLED and PENDING orders so only PAID orders flow forward.'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: '$120, $80' },
              caption: 'Step 3 — map() transforms each Order object into its numeric BigDecimal total.'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Sort' },
              caption: 'Step 4 — Stateful operation sorted() buffers matching elements to order them.'
            },
            {
              activeIndex: 4,
              packet: { from: 3, to: 4, label: 'Σ = $200' },
              caption: 'Step 5 — The terminal operation triggers the whole pipeline once and produces the final revenue total.'
            }
          ]
        },
        pillars: {
          importance: 'Modern Java (Spring Boot services, DTO mappers, report aggregators) relies heavily on Streams and Optional for concise, readable, bug-resistant transformations.',
          why: 'Nested loops mix "what" you want with "how" to mutate temporary lists and null-checks. Streams express business intent directly as a chain of pure functions.',
          where: [
            'Grouping analytics data with Collectors.groupingBy()',
            'Mapping database entities to REST API response DTOs',
            'Handling absent repository lookups cleanly via Optional.orElseThrow()'
          ],
          how: {
            intro: 'Aggregate revenue by category with zero mutable accumulators:',
            file: 'OrderAnalytics.java',
            lang: 'java',
            code: `import java.util.*;
import java.util.stream.Collectors;

public class OrderAnalytics {
  record Order(String category, String status, double amount) {}

  public Map<String, Double> paidRevenueByCategory(List<Order> orders) {
    return orders.stream()
      .filter(o -> "PAID".equals(o.status()))
      .collect(Collectors.groupingBy(
        Order::category,
        Collectors.summingDouble(Order::amount)
      ));
  }
}`
          },
          conditions: {
            useWhen: [
              'Transforming, filtering, or grouping in-memory collections in 2–6 readable stages',
              'Avoiding null checks by returning Optional<T> from lookup methods'
            ],
            avoidWhen: [
              'Ultra-hot inner loops executing millions of times per second where allocation matters',
              'Complex multi-variable state machines where a plain for-loop is easier to debug',
              'Never use Optional as a class field or method parameter — use it for return types!'
            ],
            alternatives: 'Simple enhanced for-each loop, SQL aggregation (when filtering millions of DB rows).'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 uses Streams to convert JPA entities into clean OrderDTO responses.' },
        quiz: {
          question: 'When does a Java Stream actually execute its filter() and map() steps?',
          options: [
            'Only when a terminal operation like toList(), count(), or reduce() is invoked.',
            'Immediately when .stream() is called on the collection.',
            'On a background thread automatically after 10 milliseconds.'
          ],
          correctIndex: 0,
          explanation: 'Streams are lazy: intermediate operations build a pipeline description that runs only when a terminal operation triggers evaluation.'
        }
      },
      {
        id: 'java-concurrency',
        title: 'Multithreading, Executors & Virtual Threads',
        level: 'Advanced',
        duration: '16 min',
        summary: 'See why traditional OS platform threads hit memory walls during blocking I/O and how Java 21 Virtual Threads scale to 100,000+ concurrent requests.',
        animation: {
          mode: 'compare',
          title: 'Platform Threads vs Java 21 Virtual Threads (I/O Bound API)',
          steps: [
            {
              leftTitle: 'Platform Threads (1:1 OS)',
              leftItems: ['~1 MB Stack / Thread', 'Blocked waiting on DB', 'Pool caps at ~200'],
              rightTitle: 'Virtual Threads (M:N JVM)',
              rightItems: ['~Few KB Heap Frame', 'Unmounts during I/O', 'Scales to 100,000+'],
              activeSide: 'both',
              metric: 'Memory: 1 GB vs ~50 MB for 1000+ waiting requests',
              caption: 'Step 1 — Each classic platform thread maps 1:1 to a heavy OS thread (~1 MB stack), limiting Tomcat to ~200 concurrent blocking calls.'
            },
            {
              leftItems: ['Thread-1 waits on SQL (IDLE)', 'Thread-2 waits on REST (IDLE)', 'New requests QUEUED ⏳'],
              rightItems: ['VThread-1 yields carrier', 'Carrier picks VThread-2', 'Throughput stays MAX'],
              activeSide: 'right',
              metric: 'Wait Time: Queued → Immediate Mount',
              caption: 'Step 2 — When a Virtual Thread hits blocking I/O (DB query or HTTP call), the JVM parks it on the heap and frees the carrier OS thread!'
            },
            {
              leftItems: ['CPU: 8% used (wasted)', 'Latency spikes 400ms → 4s'],
              rightItems: ['CPU stays efficient', 'Simple blocking code style'],
              activeSide: 'right',
              metric: 'Best of both worlds: synchronous readability + async scale',
              caption: 'Step 3 — Once the DB replies, the Virtual Thread remounts onto any available carrier thread and finishes the response cleanly.'
            }
          ]
        },
        pillars: {
          importance: 'Real web servers handle thousands of simultaneous users calling databases, Redis, and payment APIs. Concurrency determines whether your service stays responsive or falls over under load.',
          why: 'Single-threaded code blocks everything during a 100ms network call. Platform thread pools fix this up to a limit, while Virtual Threads remove the I/O scalability bottleneck without callback hell.',
          where: [
            'Spring Boot 3.2+ (`spring.threads.virtual.enabled=true`)',
            'Parallel downstream calls (fetch inventory + shipping + coupons simultaneously)',
            'Background Kafka consumers and scheduled batch processors'
          ],
          how: {
            intro: 'Run I/O-bound tasks concurrently with Java 21 `Executors.newVirtualThreadPerTaskExecutor()`:',
            file: 'ParallelCheckout.java',
            lang: 'java',
            code: `import java.util.concurrent.*;

public class ParallelCheckout {
  public String loadDashboard(String userId) throws Exception {
    try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
      Future<String> orders = executor.submit(() -> fetchOrders(userId));
      Future<String> points = executor.submit(() -> fetchLoyaltyPoints(userId));
      return orders.get() + " | " + points.get(); // Runs both I/O calls in parallel
    }
  }

  private String fetchOrders(String u) throws InterruptedException {
    Thread.sleep(100); // Simulates DB query
    return "3 orders";
  }
  private String fetchLoyaltyPoints(String u) throws InterruptedException {
    Thread.sleep(100); // Simulates HTTP call
    return "450 pts";
  }
}`
          },
          conditions: {
            useWhen: [
              'I/O-bound workloads (REST calls, JDBC DB queries, file reads) — ideal for Virtual Threads',
              'Fan-out aggregation calls where latency matters'
            ],
            avoidWhen: [
              'CPU-bound heavy math/video encoding — use a fixed pool sized to CPU cores or ForkJoinPool',
              'Never share mutable state without thread-safe classes (AtomicInteger, ConcurrentHashMap, Locks)'
            ],
            alternatives: 'Spring WebFlux / Project Reactor for fully reactive backpressure streams.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 enables Virtual Threads in Spring Boot 3 so product/order endpoints scale effortlessly.' },
        quiz: {
          question: 'When do Java 21 Virtual Threads give the BIGGEST win over traditional platform threads?',
          options: [
            'High-concurrency I/O-bound apps spending most time waiting on databases or network calls.',
            'Single-core CPU-bound prime number factorization.',
            'Eliminating the need for thread safety on shared mutable HashMaps.'
          ],
          correctIndex: 0,
          explanation: 'Virtual threads shine on blocking I/O because they unmount from OS carrier threads while waiting, letting a few OS threads serve tens of thousands of tasks.'
        }
      }
    ]
  },
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    icon: '🧩',
    color: '#22d3ee',
    phase: 'Phase 1 · Foundation',
    phaseNum: 1,
    description:
      'Build intuition for Big-O performance, sliding windows, hash tables, trees, graphs, and dynamic programming — used in both coding interviews and real backend optimization.',
    topics: [
      {
        id: 'dsa-arrays-window',
        title: 'Big-O & Sliding Window Pattern',
        level: 'Beginner',
        duration: '14 min',
        summary: 'Stop using O(n²) nested loops! Watch a two-pointer sliding window compute sub-array metrics in a single O(n) pass.',
        animation: {
          mode: 'array',
          title: 'Sliding Window: Max Revenue in Any 3 Consecutive Days',
          steps: [
            {
              values: [4, 2, 7, 1, 9, 3],
              window: [0, 2],
              label: 'Window [0..2] Sum = 13',
              best: 'Best = 13',
              caption: 'Step 1 — Instead of recalculating every subarray from scratch (O(n·k)), compute the first window sum: 4 + 2 + 7 = 13.'
            },
            {
              values: [4, 2, 7, 1, 9, 3],
              window: [1, 3],
              label: '13 - 4 + 1 = 10',
              best: 'Best = 13',
              caption: 'Step 2 — Slide right by 1: subtract left element (4) and add new right element (1) in O(1) time!'
            },
            {
              values: [4, 2, 7, 1, 9, 3],
              window: [2, 4],
              label: '10 - 2 + 9 = 17 ⭐',
              best: 'Best = 17',
              caption: 'Step 3 — Slide right: 10 - 2 + 9 = 17. New maximum found!'
            },
            {
              values: [4, 2, 7, 1, 9, 3],
              window: [3, 5],
              label: '17 - 7 + 3 = 13',
              best: 'Best = 17',
              caption: 'Step 4 — Final window gives 13. Whole array scanned once in O(n) time and O(1) extra space.'
            }
          ]
        },
        pillars: {
          importance: 'Understanding Big-O lets you predict how code behaves when 100 items grow to 10,000,000 items — the difference between a 2ms response and a total outage.',
          why: 'Naive nested loops re-do overlapping work over and over. Sliding Window reuses the previous window state so each element enters and leaves the window exactly once.',
          where: [
            'Rate limiters (counting requests in the last 60 seconds)',
            'Fraud detection (detecting spike in card attempts within 5 minutes)',
            'TCP flow control and real-time Kafka stream analytics windows'
          ],
          how: {
            intro: 'Keep a running window sum and slide both pointers cleanly across the array:',
            file: 'SlidingWindow.java',
            lang: 'java',
            code: `public class SlidingWindow {
  public static int maxSumOfSizeK(int[] nums, int k) {
    int windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += nums[i];

    int maxSum = windowSum;
    for (int right = k; right < nums.length; right++) {
      windowSum += nums[right] - nums[right - k]; // Slide in O(1)
      maxSum = Math.max(maxSum, windowSum);
    }
    return maxSum;
  }
}`
          },
          conditions: {
            useWhen: [
              'Subarray or substring problems with contiguous elements',
              'Fixed window size k OR variable window satisfying a monotonic condition'
            ],
            avoidWhen: [
              'Negative numbers in a variable-sum target window (breaks shrinking monotonicity — use Prefix Sum + HashMap instead)',
              'Non-contiguous subsequences'
            ],
            alternatives: 'Prefix Sum + HashMap, Two Pointers on sorted arrays.'
          }
        },
        projectLink: { stage: 1, text: 'Stage 1 uses Sliding Window to compute 7-day rolling revenue trends in ShopStream CLI.' },
        quiz: {
          question: 'What is the time complexity of finding the max sum of any k consecutive items using Sliding Window?',
          options: ['O(n)', 'O(n * k)', 'O(n log n)'],
          correctIndex: 0,
          explanation: 'Each element is added once and removed once, so total operations scale linearly with n.'
        }
      },
      {
        id: 'dsa-trees-bst',
        title: 'Trees, Binary Search Trees & Heaps',
        level: 'Intermediate',
        duration: '15 min',
        summary: 'Visualize how hierarchical BSTs cut search space in half at every hop for O(log n) lookups, just like database indexes.',
        animation: {
          mode: 'tree',
          title: 'Binary Search Tree Search for Value 65',
          steps: [
            {
              active: ['50'],
              visited: [],
              caption: 'Step 1 — Start at root (50). Target is 65 > 50, so discard the ENTIRE left subtree instantly!'
            },
            {
              active: ['70'],
              visited: ['50'],
              caption: 'Step 2 — Move right to 70. Target is 65 < 70, so go left.'
            },
            {
              active: ['60'],
              visited: ['50', '70'],
              caption: 'Step 3 — At 60. Target is 65 > 60, so branch right.'
            },
            {
              active: ['65'],
              visited: ['50', '70', '60'],
              found: true,
              caption: 'Step 4 — Found 65 in just 4 steps! A balanced tree of 1,000,000 items takes at most ~20 comparisons.'
            }
          ]
        },
        pillars: {
          importance: 'Trees are the backbone of databases (B+ Trees), file systems, compilers (ASTs), and priority queues (Min/Max Heaps).',
          why: 'Arrays force a choice: fast binary search (sorted, slow inserts) or fast append (unsorted, slow search). Balanced trees keep both inserts and searches at O(log n).',
          where: [
            'Database B-Tree & B+ Tree indexes for range queries',
            'Java TreeMap / TreeSet (Red-Black Tree)',
            'Top-K trending products & job schedulers (PriorityQueue / Binary Heap)'
          ],
          how: {
            intro: 'Find top-K expensive orders efficiently with a Min-Heap (`PriorityQueue`) in O(n log k):',
            file: 'TopKOrders.java',
            lang: 'java',
            code: `import java.util.*;

public class TopKOrders {
  public static List<Integer> topK(int[] amounts, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>(); // Smallest at root
    for (int amount : amounts) {
      minHeap.offer(amount);
      if (minHeap.size() > k) {
        minHeap.poll(); // Evict smallest so only Top K survive
      }
    }
    return new ArrayList<>(minHeap);
  }
}`
          },
          conditions: {
            useWhen: [
              'Ordered iteration, range queries ("all prices between $20 and $50"), or floor/ceiling lookups',
              'Dynamic Top-K or earliest-deadline scheduling using a Heap'
            ],
            avoidWhen: [
              'Pure exact-key lookups where ordering is irrelevant — HashMap O(1) beats TreeMap O(log n)',
              'Unbalanced plain BSTs (sorted inserts degrade to O(n) linked list!)'
            ],
            alternatives: 'HashMap for O(1) equality lookup, Trie for prefix autocomplete.'
          }
        },
        projectLink: { stage: 1, text: 'Stage 1 uses PriorityQueue to display the Top 5 highest-value pending orders first.' },
        quiz: {
          question: 'Why does inserting already-sorted numbers into an unbalanced BST perform poorly?',
          options: [
            'Every node goes to the right child, skewing the tree into an O(n) linked list.',
            'BSTs reject duplicate or sorted integers with an exception.',
            'Memory usage doubles on every comparison.'
          ],
          correctIndex: 0,
          explanation: 'Without self-balancing rotations (like AVL or Red-Black trees), sorted input creates height n instead of log n.'
        }
      },
      {
        id: 'dsa-graphs',
        title: 'Graphs, BFS vs DFS & Shortest Path',
        level: 'Intermediate',
        duration: '16 min',
        summary: 'Compare Breadth-First Search (level-by-level shortest hops) and Depth-First Search (deep path exploration) on real networks.',
        animation: {
          mode: 'hub',
          title: 'BFS Wavefront Expanding Level by Level from Warehouse',
          steps: [
            {
              center: { label: 'Hub A', sub: 'Level 0', color: '#34d399' },
              satellites: [
                { label: 'City B', sub: 'Level 1', color: '#22d3ee' },
                { label: 'City C', sub: 'Level 1', color: '#22d3ee' },
                { label: 'City D', sub: 'Level 2', color: '#a78bfa' },
                { label: 'City E', sub: 'Level 2', color: '#a78bfa' }
              ],
              active: [0],
              caption: 'Step 1 — Enqueue start node Hub A into a FIFO Queue and mark it visited so cycles never loop forever.'
            },
            {
              active: [0, 1, 2],
              packetLabel: 'Hop 1',
              caption: 'Step 2 — Pop Hub A and visit all direct neighbors (City B & City C). Guaranteed 1-hop distance!'
            },
            {
              active: [0, 1, 2, 3, 4],
              packetLabel: 'Hop 2',
              caption: 'Step 3 — Process queue order to discover Level 2 cities (D & E). BFS guarantees shortest unweighted path!'
            }
          ]
        },
        pillars: {
          importance: 'Microservice dependencies, delivery routing, social networks, and CI/CD DAG pipelines are ALL graphs underneath.',
          why: 'Trees cannot represent cycles or many-to-many connections. Graphs model arbitrary relationships and let you solve shortest path, reachability, and cycle detection.',
          where: [
            'Logistics delivery routing & Uber/Maps ETA calculation (Dijkstra / A*)',
            'Detecting circular dependencies in Spring beans or Maven builds (DFS / Topological Sort)',
            'Social network "friends of friends" recommendations (BFS)'
          ],
          how: {
            intro: 'Shortest unweighted hops using a Queue + visited Set:',
            file: 'DeliveryGraphBfs.java',
            lang: 'java',
            code: `import java.util.*;

public class DeliveryGraphBfs {
  public int minHops(Map<String, List<String>> graph, String start, String target) {
    Queue<String> queue = new ArrayDeque<>();
    Set<String> visited = new HashSet<>();
    queue.offer(start);
    visited.add(start);

    int hops = 0;
    while (!queue.isEmpty()) {
      for (int i = queue.size(); i > 0; i--) {
        String curr = queue.poll();
        if (curr.equals(target)) return hops;
        for (String next : graph.getOrDefault(curr, List.of())) {
          if (visited.add(next)) queue.offer(next);
        }
      }
      hops++;
    }
    return -1; // Unreachable
  }
}`
          },
          conditions: {
            useWhen: [
              'BFS: shortest path in unweighted graphs, level-order traversal',
              'DFS: cycle detection, backtracking, topological ordering of tasks'
            ],
            avoidWhen: [
              'Never use plain BFS for weighted roads (different distances/costs) — use Dijkstra with a PriorityQueue!'
            ],
            alternatives: 'Dijkstra (positive weights), Bellman-Ford (negative weights), Union-Find (dynamic connectivity).'
          }
        },
        projectLink: { stage: 3, text: 'Microservice dependency checks and delivery hop estimation both rely on graph traversal.' },
        quiz: {
          question: 'Which data structure powers Breadth-First Search (BFS) so it finds shortest hop count?',
          options: ['FIFO Queue (ArrayDeque)', 'LIFO Stack', 'Unordered HashSet only'],
          correctIndex: 0,
          explanation: 'A FIFO queue explores every node at distance d before exploring any node at distance d + 1.'
        }
      },
      {
        id: 'dsa-dp',
        title: 'Dynamic Programming (Memoization & Tabulation)',
        level: 'Advanced',
        duration: '18 min',
        summary: 'See how caching overlapping subproblems collapses exponential O(2ⁿ) recursion into linear O(n) speed.',
        animation: {
          mode: 'array',
          title: 'DP Table Building Bottom-Up (Minimum Ways / Fibonacci)',
          steps: [
            {
              values: [0, 1, 0, 0, 0, 0],
              window: [0, 1],
              label: 'Base Cases: dp[0]=0, dp[1]=1',
              best: 'Cache Ready',
              caption: 'Step 1 — Store the simplest known base cases so we never recompute them.'
            },
            {
              values: [0, 1, 1, 0, 0, 0],
              window: [0, 2],
              label: 'dp[2] = dp[1] + dp[0] = 1',
              best: 'O(1) reuse',
              caption: 'Step 2 — Each new state reads previously solved cells directly in O(1) time.'
            },
            {
              values: [0, 1, 1, 2, 3, 5],
              window: [3, 5],
              label: 'dp[5] = dp[4] + dp[3] = 5',
              best: 'O(n) total!',
              caption: 'Step 3 — Instead of 2ⁿ redundant recursive calls, bottom-up tabulation computes dp[n] in a single clean loop!'
            }
          ]
        },
        pillars: {
          importance: 'DP solves real optimization problems—minimizing shipping costs, packing cargo containers (Knapsack), and diffing text files (Longest Common Subsequence).',
          why: 'Brute-force recursion solves the exact same subproblem millions of times. DP stores each answer once ("Optimal Substructure + Overlapping Subproblems").',
          where: [
            'Git diff algorithms (LCS), spell-checkers (Edit Distance)',
            'Warehouse packing & cloud bin-packing (Knapsack)',
            'Promotional coupon stacking optimization'
          ],
          how: {
            intro: 'Bottom-up tabulation uses clean arrays and avoids stack overflow:',
            file: 'CouponOptimizer.java',
            lang: 'java',
            code: `import java.util.Arrays;

public class CouponOptimizer {
  // Coin Change: minimum vouchers needed to match exact discount amount
  public int minVouchers(int[] vouchers, int target) {
    int[] dp = new int[target + 1];
    Arrays.fill(dp, target + 1);
    dp[0] = 0;

    for (int amt = 1; amt <= target; amt++) {
      for (int v : vouchers) {
        if (v <= amt) {
          dp[amt] = Math.min(dp[amt], dp[amt - v] + 1);
        }
      }
    }
    return dp[target] > target ? -1 : dp[target];
  }
}`
          },
          conditions: {
            useWhen: [
              'Problem asks for min/max/count of ways and recursive tree repeats identical states',
              'Optimal answer can be built from optimal answers to smaller subproblems'
            ],
            avoidWhen: [
              'Subproblems do not overlap (just use Divide & Conquer like Merge Sort)',
              'A proven Greedy rule already guarantees the global optimum'
            ],
            alternatives: 'Greedy algorithms (faster when valid), Backtracking (when listing every valid combination).'
          }
        },
        projectLink: { stage: 2, text: 'Apply Coin-Change DP in ShopStream to suggest the best combo of gift vouchers at checkout.' },
        quiz: {
          question: 'Which two properties signal that a problem is a strong candidate for Dynamic Programming?',
          options: [
            'Overlapping subproblems and optimal substructure.',
            'Sorted input and unique keys.',
            'Multiple network calls and thread locking.'
          ],
          correctIndex: 0,
          explanation: 'If subproblems repeat and the global optimum combines optimal subproblem solutions, DP avoids redundant computation.'
        }
      }
    ]
  },
  {
    id: 'database',
    title: 'Databases & SQL',
    shortTitle: 'Database',
    icon: '🗄️',
    color: '#34d399',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Design normalized schemas, speed up slow queries with B-Tree indexes, prevent double-spending with ACID transactions, and choose wisely between SQL and NoSQL.',
    topics: [
      {
        id: 'db-indexing',
        title: 'Indexing & B-Tree Query Speedup',
        level: 'Intermediate',
        duration: '14 min',
        summary: 'Watch how a missing index forces a slow full-table scan across millions of rows while a B-Tree index jumps straight to the target in ~3 disk reads.',
        animation: {
          mode: 'compare',
          title: 'Full Table Scan vs B-Tree Index (10M Orders)',
          steps: [
            {
              leftTitle: 'No Index (Seq Scan)',
              leftItems: ['Reads Row 1... Row 2...', 'Reads Row 5,000,000...', 'Disk I/O: ~1200 ms'],
              rightTitle: 'B-Tree Index on user_id',
              rightItems: ['Root → Branch → Leaf', 'Direct row pointer', 'Disk I/O: ~2 ms'],
              activeSide: 'both',
              metric: '600× faster read lookup',
              caption: 'Step 1 — Query: SELECT * FROM orders WHERE user_id = 48291. Without an index, PostgreSQL inspects every page in the table.'
            },
            {
              leftItems: ['CPU & RAM cache polluted', 'Locks hurt concurrent users'],
              rightItems: ['3 tree hops locate exact page', 'Returns rows immediately'],
              activeSide: 'right',
              metric: 'Trade-off: Slightly slower INSERT/UPDATE',
              caption: 'Step 2 — An index speeds up reads dramatically, but every INSERT/UPDATE must also update the B-Tree—so index only high-value filter/join columns!'
            }
          ]
        },
        pillars: {
          importance: 'A single unindexed foreign key or WHERE column is the #1 cause of sudden database outages when tables cross 1 million rows.',
          why: 'Tables store rows as an unsorted heap on disk. B-Tree indexes keep sorted pointers in a shallow balanced tree so the DB finds rows in O(log n) instead of O(n).',
          where: [
            'PostgreSQL / MySQL primary keys, foreign keys, email & SKU lookups',
            'Composite indexes for dashboards (`(status, created_at DESC)`)',
            'Time-range queries and ORDER BY pagination'
          ],
          how: {
            intro: 'Always verify index usage with `EXPLAIN ANALYZE` in PostgreSQL:',
            file: 'order_indexes.sql',
            lang: 'sql',
            code: `-- Create table with clean constraints
CREATE TABLE orders (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  status      VARCHAR(24) NOT NULL,
  total_cents INT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Composite index matches WHERE user_id = ? AND status = ? ORDER BY created_at DESC
CREATE INDEX idx_orders_user_status_date
  ON orders (user_id, status, created_at DESC);

-- Always measure instead of guessing!
EXPLAIN ANALYZE
SELECT id, total_cents FROM orders
WHERE user_id = 42 AND status = 'PAID'
ORDER BY created_at DESC LIMIT 20;`
          },
          conditions: {
            useWhen: [
              'Columns frequently used in WHERE, JOIN ON, or ORDER BY clauses',
              'High-cardinality columns (email, order_id, user_id)'
            ],
            avoidWhen: [
              'Low-cardinality boolean columns alone (use partial index instead)',
              'Write-heavy log tables where you rarely query by that column'
            ],
            alternatives: 'GIN indexes for JSONB/full-text search, Elasticsearch for fuzzy multi-field search.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 adds Flyway SQL migrations and composite indexes to ShopStream’s PostgreSQL orders table.' },
        quiz: {
          question: 'What is the main downside of putting an index on EVERY column of a table?',
          options: [
            'Writes (INSERT/UPDATE/DELETE) slow down and disk usage grows because every index must be updated.',
            'SELECT queries stop working accurately.',
            'Primary keys can no longer be auto-incremented.'
          ],
          correctIndex: 0,
          explanation: 'Indexes speed up reads at the cost of extra storage and write amplification whenever rows change.'
        }
      },
      {
        id: 'db-acid',
        title: 'ACID Transactions & Concurrency Safety',
        level: 'Intermediate',
        duration: '15 min',
        summary: 'Prevent race conditions and double-deducted inventory with Atomicity, Consistency, Isolation, Durability, and row-level locking.',
        animation: {
          mode: 'pipeline',
          title: 'Atomic Checkout Transaction (All or Nothing)',
          steps: [
            {
              nodes: [
                { id: 't1', label: 'BEGIN TX', sub: 'Start', color: '#6366f1' },
                { id: 't2', label: 'Lock Stock', sub: 'FOR UPDATE', color: '#fbbf24' },
                { id: 't3', label: 'Deduct -1', sub: 'Inventory', color: '#22d3ee' },
                { id: 't4', label: 'Insert Order', sub: 'Orders Table', color: '#a78bfa' },
                { id: 't5', label: 'COMMIT', sub: 'Durable WAL', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 0, label: 'TX #88' },
              caption: 'Step 1 — BEGIN starts an atomic boundary. Other sessions cannot see half-finished writes.'
            },
            {
              activeIndex: 1,
              packet: { from: 0, to: 1, label: 'Lock' },
              caption: 'Step 2 — SELECT ... FOR UPDATE locks the last laptop row so two concurrent buyers cannot both buy it!'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'qty: 1 → 0' },
              caption: 'Step 3 — Stock decreases inside the transaction. If payment fails next, ROLLBACK restores qty back to 1!'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Save Order' },
              caption: 'Step 4 — Insert the new order row linked to the same transaction.'
            },
            {
              activeIndex: 4,
              packet: { from: 3, to: 4, label: 'fsync WAL' },
              caption: 'Step 5 — COMMIT flushes the Write-Ahead Log to disk. Even if power dies 1ms later, the order survives (Durability).'
            }
          ]
        },
        pillars: {
          importance: 'Without ACID transactions, a crash between debiting a wallet and creating an order permanently loses customer money.',
          why: 'Real apps face concurrent requests and sudden crashes. ACID guarantees invariants hold across failures and parallel updates.',
          where: [
            'Banking ledger transfers and e-commerce inventory reservation',
            'Seat booking systems (flights, concert tickets)',
            'Spring Boot `@Transactional` service methods'
          ],
          how: {
            intro: 'Use optimistic locking (`@Version`) or atomic conditional UPDATEs to prevent overselling:',
            file: 'atomic_stock.sql',
            lang: 'sql',
            code: `-- Safe single-statement atomic reservation (no race condition!)
UPDATE products
SET stock = stock - 1
WHERE sku = 'LAPTOP-X1' AND stock >= 1;

-- If affected_rows == 0 -> Out of stock! Return HTTP 409 Conflict.
-- Always keep transactions SHORT: never call external HTTP APIs while holding DB locks.`
          },
          conditions: {
            useWhen: [
              'Financial ledgers, inventory counters, bookings, and relational data integrity',
              'Whenever two writes MUST succeed or fail together'
            ],
            avoidWhen: [
              'Never hold a database transaction open across a slow external REST/payment call!',
              'Cross-microservice flows (use the Saga pattern instead of 2-phase DB locks)'
            ],
            alternatives: 'Optimistic locking (@Version), Outbox pattern + Kafka for cross-service consistency.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 wraps order creation and inventory decrement in a safe atomic transaction.' },
        quiz: {
          question: 'Why should you avoid calling an external Stripe HTTP API inside a @Transactional DB block?',
          options: [
            'A slow HTTP call holds DB connections and row locks open, quickly exhausting the connection pool.',
            'Spring Boot forbids importing RestClient inside @Transactional methods.',
            'PostgreSQL automatically deletes uncommitted tables during HTTP calls.'
          ],
          correctIndex: 0,
          explanation: 'Database connections are scarce. Long network waits inside transactions stall other users and cause timeouts.'
        }
      },
      {
        id: 'db-sql-vs-nosql',
        title: 'SQL vs NoSQL (Choosing the Right Store)',
        level: 'Beginner',
        duration: '12 min',
        summary: 'Compare relational PostgreSQL against Document (MongoDB), Key-Value (Redis), and Wide-Column (DynamoDB/Cassandra) databases.',
        animation: {
          mode: 'compare',
          title: 'Relational SQL vs Document / Key-Value NoSQL',
          steps: [
            {
              leftTitle: 'SQL (PostgreSQL / MySQL)',
              leftItems: ['Strict tables & JOINs', 'Full ACID multi-row TX', 'Best for Orders & Billing'],
              rightTitle: 'NoSQL (Redis / Mongo / Dynamo)',
              rightItems: ['Flexible JSON / KV docs', 'Horizontal sharding built-in', 'Best for Cache / Catalog / Logs'],
              activeSide: 'both',
              metric: 'Polyglot Persistence: Modern apps use BOTH!',
              caption: 'Step 1 — Don’t pick one forever. Use PostgreSQL for transactional truth and Redis/DynamoDB where massive read speed or flexible attributes shine.'
            },
            {
              leftItems: ['Complex reporting JOINs', 'Schema prevents corrupt data', 'Scales vertically easily'],
              rightItems: ['Redis: <1ms hot-key cache', 'Mongo: variable product specs', 'DynamoDB: serverless scale'],
              activeSide: 'both',
              metric: 'Rule of thumb: Start with Postgres, add NoSQL for specific bottlenecks',
              caption: 'Step 2 — Starting with PostgreSQL handles 80% of apps; introduce Redis for caching/sessions or MongoDB/DynamoDB for unstructured scale.'
            }
          ]
        },
        pillars: {
          importance: 'Picking the wrong database creates years of painful migrations, missing joins, or runaway cloud bills.',
          why: 'Different access patterns have different trade-offs between consistency, flexible schema, and horizontal write throughput.',
          where: [
            'PostgreSQL: Users, Orders, Invoices, Payments',
            'Redis: API rate-limiting counters, shopping cart cache, JWT blocklist',
            'MongoDB / DynamoDB: Product catalogs with wildly varying attributes, IoT sensor logs'
          ],
          how: {
            intro: 'Classic Cache-Aside pattern combining Redis + PostgreSQL in Java:',
            file: 'ProductCacheService.java',
            lang: 'java',
            code: `public ProductDto getProduct(String sku) {
  // 1. Check ultra-fast Redis cache first (<1ms)
  ProductDto cached = redis.get("product:" + sku);
  if (cached != null) return cached;

  // 2. Fallback to PostgreSQL source of truth
  ProductDto fromDb = productRepo.findBySku(sku)
      .orElseThrow(() -> new NotFoundException(sku));

  // 3. Populate cache with TTL so stale data expires automatically
  redis.set("product:" + sku, fromDb, Duration.ofMinutes(10));
  return fromDb;
}`
          },
          conditions: {
            useWhen: [
              'SQL: complex relations, strong ACID consistency, ad-hoc reporting',
              'NoSQL: massive key-value scale, ultra-low latency cache, evolving document shapes'
            ],
            avoidWhen: [
              'Don’t pick MongoDB purely "to avoid migrations" for strictly relational financial data'
            ],
            alternatives: 'PostgreSQL JSONB gives flexible document columns inside an ACID SQL database!'
          }
        },
        projectLink: { stage: 3, text: 'Stage 3 pairs PostgreSQL (orders) with Redis (product cache + rate limits) in ShopStream.' },
        quiz: {
          question: 'Which database choice fits a sub-millisecond API rate limiter counting requests per user IP?',
          options: [
            'Redis (in-memory Key-Value store with atomic INCR + TTL)',
            'CSV flat file on disk',
            'Data warehouse meant for nightly analytics'
          ],
          correctIndex: 0,
          explanation: 'Redis executes atomic counters in RAM with automatic expiration (TTL) at sub-millisecond latency.'
        }
      },
      {
        id: 'db-jpa',
        title: 'JPA, Hibernate & the N+1 Query Trap',
        level: 'Intermediate',
        duration: '14 min',
        summary: 'See how Hibernate maps Java objects to SQL rows — and visually catch the infamous N+1 query bug before it kills production latency.',
        animation: {
          mode: 'compare',
          title: 'Fixing Hibernate’s Infamous N+1 Query Problem',
          steps: [
            {
              leftTitle: 'LAZY Loop (N+1 Bug!)',
              leftItems: ['1 query: SELECT * FROM orders', 'Query #2: items for order 1', 'Query #3..101: orders 2..100'],
              rightTitle: 'JOIN FETCH (1 Query!)',
              rightItems: ['Single LEFT JOIN query', 'Loads orders + items together', '1 network round-trip'],
              activeSide: 'left',
              metric: '101 DB queries vs 1 DB query!',
              caption: 'Step 1 — Fetching 100 orders and reading order.getItems() in a loop fires 101 separate SQL round-trips!'
            },
            {
              leftItems: ['Latency explodes linearly', 'DB pool saturated under load'],
              rightItems: ['Flat ~4ms response time', 'Predictable SQL visible in logs'],
              activeSide: 'right',
              metric: 'Always enable spring.jpa.show-sql in dev',
              caption: 'Step 2 — Use JOIN FETCH or @EntityGraph so Hibernate retrieves orders and their line items in ONE optimized SQL query.'
            }
          ]
        },
        pillars: {
          importance: 'ORMs save tons of boilerplate CRUD code, but developers who never inspect generated SQL routinely ship severe N+1 performance bugs.',
          why: 'JPA/Hibernate bridges object graphs in Java and relational tables in SQL, managing entity states, dirty checking, and caching automatically.',
          where: [
            'Most Spring Boot microservices via Spring Data JPA repositories',
            'Rapid domain CRUD APIs with Flyway/Liquibase schema migrations'
          ],
          how: {
            intro: 'Solve N+1 cleanly with `@Query("... JOIN FETCH ...")` in Spring Data JPA:',
            file: 'OrderRepository.java',
            lang: 'java',
            code: `import org.springframework.data.jpa.repository.*;
import java.util.List;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
  // Single SQL JOIN eliminates 100 extra round-trips!
  @Query("SELECT DISTINCT o FROM OrderEntity o LEFT JOIN FETCH o.items WHERE o.userId = :userId")
  List<OrderEntity> findOrdersWithItems(Long userId);
}`
          },
          conditions: {
            useWhen: [
              'Domain-rich CRUD applications where productivity and mapping safety matter'
            ],
            avoidWhen: [
              'Bulk updates of 500k rows or ultra-tuned analytics SQL — prefer JDBC / jOOQ / native SQL',
              'Never rely on `ddl-auto=update` in production! Use Flyway or Liquibase migrations.'
            ],
            alternatives: 'Spring JdbcClient, jOOQ (type-safe SQL), MyBatis.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 uses Spring Data JPA + JOIN FETCH for ShopStream order history endpoints.' },
        quiz: {
          question: 'How do you fix the N+1 query problem when loading Orders with their OrderItems?',
          options: [
            'Use JOIN FETCH or @EntityGraph to load parent and children in a single query.',
            'Call repository.findById() inside a synchronized loop.',
            'Disable database indexes so scans are consistent.'
          ],
          correctIndex: 0,
          explanation: 'JOIN FETCH instructs Hibernate to fetch associated items eagerly in that specific query with a single round-trip.'
        }
      }
    ]
  }
];
