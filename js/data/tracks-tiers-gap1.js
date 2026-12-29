// Tier-Balance Expansion (Phases 1 & 2): ensures every track covers Basic -> Intermediate -> Advanced thoroughly.

export const GAP1_TOPICS = {
  java: [
    {
      id: 'java-syntax-basics',
      title: 'Variables, Data Types, Conditions & Loops',
      level: 'Beginner',
      duration: '12 min',
      summary: 'Start from zero in Java: primitive vs reference types, type safety, `if/else`, `switch`, and `for/while` loops with clean examples.',
      animation: {
        mode: 'compare',
        title: 'Primitive Values (Stack) vs Reference Types (Heap)',
        steps: [
          {
            leftTitle: 'Primitives (Fixed Size)',
            leftItems: ['int qty = 5; (32-bit)', 'double price = 19.99;', 'boolean paid = true;'],
            rightTitle: 'References (Objects)',
            rightItems: ['String name = "Book";', 'BigDecimal total = ...;', 'int[] ids = {1, 2, 3};'],
            activeSide: 'both',
            metric: 'Use BigDecimal for money — never float or double',
            caption: 'Step 1 — Java is statically typed: every variable declares its exact type so mistakes fail at compile time instead of runtime.'
          }
        ]
      },
      pillars: {
        importance: 'Every backend service starts with accurate types, branching rules, and loops. Picking `double` for money silently creates rounding bugs (`0.1 + 0.2 != 0.3`).',
        why: 'Explicit types prevent ambiguous conversions and let the compiler catch typos before the program ever runs.',
        where: ['Pricing math (`BigDecimal`), discount eligibility rules, input validation loops'],
        how: {
          intro: 'Calculate an order subtotal safely using `BigDecimal`, loops, and branching:',
          file: 'OrderCalcBasics.java',
          lang: 'java',
          code: `import java.math.BigDecimal;

public class OrderCalcBasics {
  public static void main(String[] args) {
    BigDecimal[] prices = { new BigDecimal("19.99"), new BigDecimal("49.50") };
    BigDecimal total = BigDecimal.ZERO;

    for (BigDecimal price : prices) {
      total = total.add(price);
    }

    String tier = total.compareTo(new BigDecimal("50.00")) >= 0 ? "FREE_SHIPPING" : "STANDARD";
    System.out.println("Total: $" + total + " -> " + tier);
  }
}`
        },
        conditions: {
          useWhen: [
            'int / long for counts and IDs; boolean for flags; BigDecimal for currency',
            'Enhanced `for-each` loop whenever you do not need the array index'
          ],
          avoidWhen: [
            'Never use `float` or `double` for financial amounts or invoice totals',
            'Never compare two Strings with `==` — always use `.equals()`'
          ],
          alternatives: 'Enums for fixed named constants like `OrderStatus.PAID`.'
        }
      },
      practice: {
        task: 'Write a loop summing only prices above `$20.00` using `BigDecimal`, and print `DISCOUNT_ELIGIBLE` if the filtered sum exceeds `$100.00`.',
        solution: 'Check `if (p.compareTo(new BigDecimal("20.00")) > 0) sum = sum.add(p);` and compare final `sum` against `100.00`.'
      },
      projectLink: { stage: 1, text: 'Stage 1 computes order totals accurately from scratch without floating-point drift.' },
      quiz: {
        question: 'Which Java type should you use to store and add currency prices accurately?',
        options: ['BigDecimal (or integer cents with long)', 'float', 'double'],
        correctIndex: 0,
        explanation: 'Binary floating-point types cannot represent base-10 decimals like 0.10 exactly, causing rounding errors.'
      }
    },
    {
      id: 'java-strings-arrays-methods',
      title: 'Strings, StringBuilder, Arrays & Methods',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Learn why Strings are immutable, how `StringBuilder` stops O(n²) loop allocations, and how small pure methods make code readable.',
      animation: {
        mode: 'compare',
        title: 'String Concatenation in a Loop vs StringBuilder',
        steps: [
          {
            leftTitle: 'result += item (Copies Every Time)',
            leftItems: ['Allocates new String each step', 'Copies old chars repeatedly', 'O(n²) time & GC pressure'],
            rightTitle: 'StringBuilder.append(item)',
            rightItems: ['Single resizable char buffer', 'Appends directly in place', 'O(n) time & minimal garbage'],
            activeSide: 'right',
            metric: 'Always use StringBuilder inside loops',
            caption: 'Step 1 — Because Strings are immutable, appending with `+=` inside a large loop creates thousands of throwaway objects.'
          }
        ]
      },
      pillars: {
        importance: 'Strings are the most allocated object type in almost every Java backend (JSON, SQL, logs, HTTP headers).',
        why: 'Immutability makes Strings thread-safe and cacheable, while `StringBuilder` solves fast assembly inside loops.',
        where: ['Building CSV exports, formatting invoice lines, normalizing SKUs & user emails'],
        how: {
          intro: 'Extract clean reusable methods and format multi-line CSV rows with `StringBuilder`:',
          file: 'CsvFormatter.java',
          lang: 'java',
          code: `public class CsvFormatter {
  public static String buildCsv(String[] skus) {
    var sb = new StringBuilder("sku\n");
    for (String raw : skus) {
      sb.append(normalizeSku(raw)).append('\n');
    }
    return sb.toString();
  }

  private static String normalizeSku(String raw) {
    return raw.trim().toUpperCase();
  }
}`
        },
        conditions: {
          useWhen: [
            'StringBuilder inside loops or conditional assembly',
            'Text blocks (`"""..."""`) for clean SQL or JSON templates in Java 17+'
          ],
          avoidWhen: ['Do not use legacy synchronized `StringBuffer` in single-threaded methods — `StringBuilder` is faster'],
          alternatives: '`String.join(",", list)` or `Collectors.joining(",")`.'
        }
      },
      practice: {
        task: 'Write a method `maskEmail(String email)` returning `m***@example.com` safely without throwing on short local parts.',
        solution: 'Find `int at = email.indexOf("@")`; if `at <= 1`, return `"***" + email.substring(at)`; else keep first char + `"***"` + domain.'
      },
      projectLink: { stage: 1, text: 'Stage 1 formats clean receipt summaries and normalizes SKU inputs.' },
      quiz: {
        question: 'Why does `"a" + "b"` repeated inside a 50,000-iteration loop hurt performance?',
        options: [
          'Strings are immutable, so each iteration allocates and copies a brand-new larger String object.',
          'Java pauses for 10ms on every String concatenation.',
          'Arrays cannot store Strings longer than 64 characters.'
        ],
        correctIndex: 0,
        explanation: 'Use `StringBuilder` so characters append into one mutable buffer in O(n) total time.'
      }
    },
    {
      id: 'java-profiling-tuning',
      title: 'JVM Profiling, JFR, Heap Dumps & GC Tuning',
      level: 'Advanced',
      duration: '15 min',
      summary: 'Diagnose slow endpoints and memory leaks like a senior engineer using Java Flight Recorder (JFR), `jcmd`, thread dumps, and GC logs.',
      animation: {
        mode: 'pipeline',
        title: 'Production JVM Diagnosis Workflow (CPU Spike or Memory Leak)',
        steps: [
          {
            nodes: [
              { id: 'd1', label: 'Symptom', sub: 'High p99 / OOM', color: '#e05b5b' },
              { id: 'd2', label: 'JFR Record', sub: '<1% overhead', color: '#e08244' },
              { id: 'd3', label: 'Thread/Heap Dump', sub: 'jcmd PID ...', color: '#a2a7b3' },
              { id: 'd4', label: 'Fix Root Cause', sub: 'Verify p99 drop', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Start JFR 60s' },
            caption: 'Step 1 — Never guess blindly by raising RAM. Capture a low-overhead Java Flight Recorder profile to see exact hot methods, locks, and allocations.'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Inspect Retainers' },
            caption: 'Step 2 — For memory leaks, open the Heap Dump Dominator Tree to find the exact collection retaining gigabytes of objects.'
          }
        ]
      },
      pillars: {
        importance: 'Blindly throwing bigger cloud instances at a memory leak only delays the crash and inflates AWS bills.',
        why: 'Built-in JDK diagnostics (JFR, `jcmd`, GC logs) expose exact lock contention, allocation hotspots, and GC pause causes with minimal overhead.',
        where: ['Production incident triage on ECS/EKS Java pods, performance regression benchmarking'],
        how: {
          intro: 'Capture a safe 60-second JFR profile from a running JVM using `jcmd`:',
          file: 'jvm-diagnostics.sh',
          lang: 'bash',
          code: `# Record CPU, allocations, locks & GC for 60s (<1% overhead)
jcmd 1 JFR.start name=prod-check duration=60s filename=/tmp/app.jfr

# Inspect blocked threads immediately
jcmd 1 Thread.print | grep -A 5 BLOCKED

# Dump heap on OOM automatically (set in JAVA_OPTS)
# -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/`
        },
        conditions: {
          useWhen: [
            'G1GC (default): balanced general-purpose backend throughput + low pause',
            'ZGC (`-XX:+UseZGC`): ultra-low sub-millisecond GC pauses on multi-GB heaps'
          ],
          avoidWhen: ['Do not run full heap dumps on huge live pods without disk space or removing them from load balancer first (brief STW pause)'],
          alternatives: 'Continuous profiling with Pyroscope, Datadog Continuous Profiler, or async-profiler.'
        }
      },
      practice: {
        task: 'Enable GC logging (`-Xlog:gc*:stdout:time,level,tags`) locally and trigger a tiny load test to inspect Minor vs Full GC pause durations.',
        solution: 'Watch pause duration in milliseconds; frequent Full GCs indicate undersized heap or a live object leak.'
      },
      projectLink: { stage: 6, text: 'Apply JFR diagnostics and `HeapDumpOnOutOfMemoryError` to ShopStream containers.' },
      quiz: {
        question: 'Which built-in OpenJDK tool records CPU hotspots, allocations, lock contention, and GC pauses in production with <1% overhead?',
        options: ['Java Flight Recorder (JFR)', 'javac', 'javadoc'],
        correctIndex: 0,
        explanation: 'JFR is built directly into the JVM and designed for safe, low-overhead production profiling.'
      }
    }
  ],
  dsa: [
    {
      id: 'dsa-trie-unionfind-dijkstra',
      title: 'Tries, Union-Find & Dijkstra Shortest Path',
      level: 'Advanced',
      duration: '16 min',
      summary: 'Master three workhorse production structures: Trie autocomplete, Union-Find dynamic connectivity, and Dijkstra weighted shortest paths.',
      animation: {
        mode: 'hub',
        title: 'Dijkstra Relaxing Weighted Delivery Edges via Min-Heap',
        steps: [
          {
            center: { label: 'Hub A (0m)', sub: 'Min-Heap Pop', color: '#e08244' },
            satellites: [
              { label: 'Zone B (4m)', sub: 'Updated', color: '#4cc38a' },
              { label: 'Zone C (12m)', sub: 'Wait...', color: '#a2a7b3' },
              { label: 'Zone D (7m)', sub: 'Via B: 4+3=7', color: '#4cc38a' },
              { label: 'Zone E (10m)', sub: 'Via D: 7+3=10', color: '#4cc38a' }
            ],
            active: [0, 1, 3],
            packetLabel: 'Relax 0+4 < inf',
            caption: 'Step 1 — Dijkstra pops the smallest tentative distance from a Min-Heap and relaxes neighbor edges to guarantee optimal positive-weight routes.'
          }
        ]
      },
      pillars: {
        importance: 'Search autocomplete, road navigation, and network clustering cannot be solved efficiently with plain arrays or BFS.',
        why: 'Tries answer prefix queries in O(word length); Union-Find merges connected components in nearly O(1); Dijkstra solves weighted routing in O(E log V).',
        where: ['Product autocomplete bars (Trie), courier ETA routing (Dijkstra), fraud account clustering (Union-Find)'],
        how: {
          intro: 'Core Dijkstra loop using Java `PriorityQueue` sorted by distance:',
          file: 'DijkstraRouter.java',
          lang: 'java',
          code: `record Edge(String to, int cost) {}
record State(String node, int dist) {}

public Map<String, Integer> shortest(Map<String, List<Edge>> graph, String src) {
  var dist = new HashMap<String, Integer>();
  var pq = new PriorityQueue<State>(Comparator.comparingInt(State::dist));
  dist.put(src, 0);
  pq.offer(new State(src, 0));

  while (!pq.isEmpty()) {
    var cur = pq.poll();
    if (cur.dist() > dist.getOrDefault(cur.node(), Integer.MAX_VALUE)) continue;
    for (var e : graph.getOrDefault(cur.node(), List.of())) {
      int next = cur.dist() + e.cost();
      if (next < dist.getOrDefault(e.to(), Integer.MAX_VALUE)) {
        dist.put(e.to(), next);
        pq.offer(new State(e.to(), next));
      }
    }
  }
  return dist;
}`
        },
        conditions: {
          useWhen: [
            'Trie: autocomplete / prefix matching',
            'Dijkstra: shortest path with NON-NEGATIVE weights',
            'Union-Find: merging groups / checking if two nodes share a component'
          ],
          avoidWhen: ['Never run Dijkstra on negative edge weights — use Bellman-Ford instead'],
          alternatives: 'A* search (adds heuristic to Dijkstra for faster map routing).'
        }
      },
      practice: {
        task: 'Implement a Trie with `insert(word)`, `search(word)`, and `startsWith(prefix)` supporting product SKU prefix autocomplete.',
        solution: 'Each `TrieNode` holds `Map<Character, TrieNode> children` and `boolean isWord`. All three operations run in O(length).'
      },
      projectLink: { stage: 3, text: 'Use Trie prefix matching to power fast SKU autocomplete in product search.' },
      quiz: {
        question: 'When does Dijkstra’s shortest-path algorithm fail to guarantee the optimal answer?',
        options: [
          'When the graph contains negative edge weights.',
          'When the graph has more than 100 nodes.',
          'When using a PriorityQueue.'
        ],
        correctIndex: 0,
        explanation: 'Dijkstra assumes extending a path can only increase cost; negative weights break that greedy invariant.'
      }
    }
  ],
  database: [
    {
      id: 'db-partitioning-sharding',
      title: 'Table Partitioning, Sharding & Query Planning',
      level: 'Advanced',
      duration: '15 min',
      summary: 'Scale tables past hundreds of millions of rows using Postgres declarative range partitioning, partition pruning, and shard-key design.',
      animation: {
        mode: 'hub',
        title: 'PostgreSQL Declarative Range Partitioning by Month',
        steps: [
          {
            center: { label: 'orders (Parent)', sub: 'Partition Pruning', color: '#e08244' },
            satellites: [
              { label: 'orders_2026_10', sub: 'Cold / Archive', color: '#a2a7b3' },
              { label: 'orders_2026_11', sub: '12M rows', color: '#a2a7b3' },
              { label: 'orders_2026_12', sub: 'Active Hot Slice', color: '#4cc38a' },
              { label: 'Drop Old Month', sub: 'Instant DDL', color: '#e08244' }
            ],
            active: [0, 3],
            packetLabel: 'WHERE created_at >= Dec',
            caption: 'Step 1 — Partition pruning skips Oct & Nov completely, scanning only the tiny hot December index that fits in RAM.'
          }
        ]
      },
      pillars: {
        importance: 'When one audit or orders table grows past 500 GB, B-Tree indexes spill out of RAM and `VACUUM` + backups slow sharply.',
        why: 'Partitioning splits one giant table into manageable physical slices inside one DB; sharding distributes slices across multiple DB servers.',
        where: ['High-volume order history, audit logs, payment events, multi-tenant SaaS databases'],
        how: {
          intro: 'Declare monthly range partitions natively in PostgreSQL 16:',
          file: 'partitioned_orders.sql',
          lang: 'sql',
          code: `CREATE TABLE orders_log (
  id         BIGINT NOT NULL,
  user_id    BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE orders_log_2026_12
  PARTITION OF orders_log
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');`
        },
        conditions: {
          useWhen: [
            'Partitioning: tables >50–100 GB with clear time-range queries & retention policies',
            'Sharding: single primary write capacity is truly exhausted (rare before huge scale)'
          ],
          avoidWhen: ['Do not shard early — cross-shard JOINs and transactions become painful. Optimize indexes, caching, and vertical scale first'],
          alternatives: 'Read replicas + Redis caching + TimescaleDB for time-series metrics.'
        }
      },
      practice: {
        task: 'Write an `EXPLAIN ANALYZE` query filtering `created_at >= now() - interval \'7 days\'` and verify only the latest partition appears in the query plan.',
        solution: 'Look for only `orders_log_2026_12` under `Append` in `EXPLAIN` output — confirming partition pruning is active.'
      },
      projectLink: { stage: 6, text: 'Plan monthly partitioning for ShopStream audit and event-log tables as traffic grows.' },
      quiz: {
        question: 'Which approach should you try FIRST before sharding a PostgreSQL database across multiple write servers?',
        options: [
          'Indexes, query tuning, caching, read replicas, and vertical scaling or single-DB partitioning.',
          'Delete all foreign keys immediately.',
          'Store all rows inside a single JSON string.'
        ],
        correctIndex: 0,
        explanation: 'Sharding adds severe operational and query complexity; simpler optimizations carry most apps far.'
      }
    }
  ],
  'spring-boot': [
    {
      id: 'spring-custom-autoconfig-native',
      title: 'Custom Starters, WebFlux vs Virtual Threads & Native',
      level: 'Advanced',
      duration: '15 min',
      summary: 'Build reusable internal Spring Boot auto-configuration libraries, choose sensibly between WebFlux and Virtual Threads, and know when GraalVM Native fits.',
      animation: {
        mode: 'compare',
        title: 'Spring MVC + Virtual Threads vs Spring WebFlux (Reactive)',
        steps: [
          {
            leftTitle: 'MVC + Virtual Threads',
            leftItems: ['Simple synchronous code', 'Works with standard JDBC/JPA', 'Easy stack traces & debugging'],
            rightTitle: 'WebFlux (Reactive)',
            rightItems: ['Non-blocking backpressure', 'Requires R2DBC / async drivers', 'Steep team learning curve'],
            activeSide: 'left',
            metric: 'Default to Virtual Threads unless backpressure streaming is required',
            caption: 'Step 1 — Java 21 Virtual Threads deliver high I/O concurrency while keeping simple, readable Spring MVC + JPA code.'
          }
        ]
      },
      pillars: {
        importance: 'Platform engineering teams share security, tracing, and client defaults across dozens of microservices via custom internal Starters.',
        why: 'Avoids copy-pasting boilerplate config classes into every new microservice repository.',
        where: ['Internal company Spring Boot starters, GraalVM native CLI tools, high-throughput API gateways'],
        how: {
          intro: 'Register conditional auto-configuration via `META-INF/spring/...AutoConfiguration.imports`:',
          file: 'ShopAuditAutoConfiguration.java',
          lang: 'java',
          code: `@AutoConfiguration
@ConditionalOnProperty(prefix = "shop.audit", name = "enabled", havingValue = "true")
public class ShopAuditAutoConfiguration {
  @Bean
  @ConditionalOnMissingBean // Lets individual services override cleanly
  AuditPublisher auditPublisher(KafkaTemplate<String, String> kafka) {
    return new KafkaAuditPublisher(kafka);
  }
}`
        },
        conditions: {
          useWhen: [
            'Custom starters: shared conventions used across 5+ company microservices',
            'GraalVM Native: fast cold-start serverless lambdas or CLI binaries'
          ],
          avoidWhen: ['Do not adopt WebFlux just for "more speed" if you still use blocking JDBC — it stalls the event loop'],
          alternatives: 'Spring Cloud Gateway (reactive) paired with MVC + Virtual Threads downstream services.'
        }
      },
      practice: {
        task: 'Create a shared `RestClient` auto-configuration bean with default connect/read timeouts and `@ConditionalOnMissingBean` so services can override when needed.',
        solution: 'Annotate with `@AutoConfiguration` and list its FQCN inside `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.'
      },
      projectLink: { stage: 3, text: 'Extract shared JWT, logging, and timeout config across ShopStream microservices.' },
      quiz: {
        question: 'Why does `@ConditionalOnMissingBean` appear in almost every Spring Boot auto-configuration?',
        options: [
          'It provides a sensible default while letting applications override the bean cleanly with their own custom implementation.',
          'It deletes unused beans from RAM.',
          'It disables constructor injection.'
        ],
        correctIndex: 0,
        explanation: 'Users only configure what they need to customize; everything else works out of the box.'
      }
    }
  ],
  'rest-api': [
    {
      id: 'rest-http-caching-etag',
      title: 'HTTP Caching, ETags & Conditional Requests',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Save massive bandwidth and database load using `Cache-Control`, strong `ETag` validators, and `304 Not Modified` responses.',
      animation: {
        mode: 'pipeline',
        title: 'Conditional GET with ETag Returning 304 Not Modified',
        steps: [
          {
            nodes: [
              { id: 'c', label: 'Client / CDN', sub: 'If-None-Match', color: '#a2a7b3' },
              { id: 's', label: 'Order API', sub: 'Compare ETag', color: '#e08244' },
              { id: 'r', label: '304 Not Modified', sub: 'Empty Body', color: '#4cc38a' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 1, label: 'ETag: "v14"' },
            caption: 'Step 1 — If the product did not change, the server returns `304 Not Modified` with zero JSON payload — instant response and saved egress.'
          }
        ]
      },
      pillars: {
        importance: 'Reducing redundant JSON transfers lowers AWS data-transfer costs and speeds up mobile apps on weak networks.',
        why: 'Clients can safely cache public resources and check freshness cheaply using `ETag` or prevent lost concurrent edits with `If-Match`.',
        where: ['Public catalog APIs, CDN origin responses, optimistic REST concurrency (`If-Match`)'],
        how: {
          intro: 'Return an `ETag` and `Cache-Control` header directly from Spring MVC `ResponseEntity`:',
          file: 'CatalogEtagController.java',
          lang: 'java',
          code: `@GetMapping("/api/v1/products/{sku}")
public ResponseEntity<ProductDto> getProduct(@PathVariable String sku, WebRequest req) {
  var product = service.getBySku(sku);
  String etag = String.valueOf(product.version());
  if (req.checkNotModified(etag)) {
    return null; // Spring automatically sends 304 Not Modified!
  }
  return ResponseEntity.ok()
    .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic())
    .eTag(etag)
    .body(product);
}`
        },
        conditions: {
          useWhen: [
            'Public read endpoints (product catalog, categories, configs)',
            'Optimistic REST PUT/PATCH updates via `If-Match: "v14"` returning `412 Precondition Failed` on conflict'
          ],
          avoidWhen: ['Never attach `cachePublic()` to private authenticated user endpoints'],
          alternatives: 'Redis server-side cache when computing the response itself is expensive.'
        }
      },
      practice: {
        task: 'Add `If-Match` version checking to `PATCH /api/v1/products/{sku}` returning `412 Precondition Failed` when a client sends a stale ETag.',
        solution: 'Compare incoming `If-Match` header against entity `@Version`; reject mismatch before saving.'
      },
      projectLink: { stage: 2, text: 'Add `ETag` + `304 Not Modified` support to ShopStream’s product catalog endpoint.' },
      quiz: {
        question: 'Which HTTP status code confirms a client’s cached ETag copy is still fresh without re-sending the response body?',
        options: ['304 Not Modified', '201 Created', '429 Too Many Requests'],
        correctIndex: 0,
        explanation: '304 saves bandwidth and parsing while telling the client to reuse its cached representation.'
      }
    },
    {
      id: 'rest-security-owasp',
      title: 'OWASP API Security, BOLA & Zero-Trust Headers',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Stop the #1 real-world REST API vulnerability — Broken Object Level Authorization (IDOR/BOLA) — plus SQL injection, mass assignment, and security headers.',
      animation: {
        mode: 'compare',
        title: 'Vulnerable Endpoint vs Ownership-Checked Endpoint (BOLA)',
        steps: [
          {
            leftTitle: 'Vulnerable (IDOR / BOLA)',
            leftItems: ['GET /orders/902', 'Checks valid JWT only', 'User A reads User B’s order'],
            rightTitle: 'Safe (Scoped Query)',
            rightItems: ['Extracts userId from JWT sub', 'WHERE id = 902 AND user_id = sub', 'Returns 404 to unauthorized user'],
            activeSide: 'right',
            metric: 'Always enforce ownership inside the query, not just login',
            caption: 'Step 1 — Authentication proves WHO you are; Authorization proves WHICH records you may access. Check both on every endpoint.'
          }
        ]
      },
      pillars: {
        importance: 'BOLA/IDOR accounts for a huge share of real API data breaches — even when teams use HTTPS and JWTs correctly.',
        why: 'Attackers simply increment `/orders/101`, `/orders/102`, `/orders/103` with a valid account token to scrape every customer’s data.',
        where: ['Every multi-tenant SaaS, banking, e-commerce, and healthcare REST API'],
        how: {
          intro: 'Scope repository lookups directly by authenticated `principal.getSubject()`:',
          file: 'SecureOrderController.java',
          lang: 'java',
          code: `@GetMapping("/api/v1/orders/{orderId}")
public OrderResponse getMyOrder(@PathVariable Long orderId, @AuthenticationPrincipal Jwt jwt) {
  Long currentUserId = Long.valueOf(jwt.getSubject());
  return orderService.findOwnedOrder(orderId, currentUserId); // Throws 404 if not owned
}`
        },
        conditions: {
          useWhen: ['Every single endpoint referencing a resource ID or tenant ID'],
          avoidWhen: [
            'Never trust `userId` sent inside the JSON request body — derive it strictly from the verified JWT',
            'Never concatenate user input into SQL strings — always use parameterized queries'
          ],
          alternatives: 'Centralized policy engines (OPA / Cedar) for complex multi-role permissions.'
        }
      },
      practice: {
        task: 'Write a MockMvc security test where User A requests User B’s order ID and asserts HTTP 404/403 is returned.',
        solution: 'Pass two distinct JWT subjects in the test and verify zero data leaks when subjects differ.'
      },
      projectLink: { stage: 3, text: 'Protect every ShopStream order endpoint with JWT ownership scoping.' },
      quiz: {
        question: 'What is Broken Object Level Authorization (BOLA / IDOR) in a REST API?',
        options: [
          'An authenticated user accesses another user’s record by changing the ID in the URL because ownership was never checked.',
          'Forgetting to add JSON indentation.',
          'Returning 200 OK on a health endpoint.'
        ],
        correctIndex: 0,
        explanation: 'Always filter or validate ownership against the verified caller identity on every object-level request.'
      }
    }
  ]
};
