// Phase 2 Real-Time Production Extensions: Database (+3), Spring Boot (+3), REST API (+3)

export const PHASE2_EXTRA_TOPICS = {
  database: [
    {
      id: 'db-schema-joins',
      title: 'Schema Design, Normalization (3NF) & Window SQL',
      level: 'Beginner',
      duration: '14 min',
      summary: 'Model clean relational tables without duplicated update bugs, pick INNER vs LEFT JOIN confidently, and compute rankings with SQL Window Functions.',
      animation: {
        mode: 'hub',
        title: 'Normalized ShopStream ER Model (No Data Duplication)',
        steps: [
          {
            center: { label: 'orders', sub: 'id, user_id, status', color: '#34d399' },
            satellites: [
              { label: 'users', sub: '1 : N Orders', color: '#38bdf8' },
              { label: 'order_items', sub: '1 : N Line Items', color: '#fbbf24' },
              { label: 'products', sub: 'FK sku, price_cents', color: '#a78bfa' },
              { label: 'payments', sub: '1 : 1 / 1 : N txns', color: '#fb7185' }
            ],
            active: [0, 1, 2, 3, 4],
            packetLabel: 'Foreign Keys',
            caption: 'Step 1 — Store user email ONLY in `users` (3NF). Snapshot `unit_price_cents` on `order_items` so future price changes never rewrite historical receipts!'
          }
        ]
      },
      pillars: {
        importance: 'Good schemas make queries simple and protect historical truth (like past invoice prices). Bad schemas leak duplicate, contradicting rows.',
        why: 'Storing customer address/email in every order row causes update anomalies. Normalization separates entities cleanly while intentional snapshots preserve immutable facts.',
        where: ['Every PostgreSQL / MySQL backend schema, analytics reports, and dashboards'],
        how: {
          intro: 'Rank each user’s latest 2 orders cleanly using SQL `ROW_NUMBER()` Window Function (zero slow self-joins!):',
          file: 'latest_orders.sql',
          lang: 'sql',
          code: `WITH ranked AS (
  SELECT
    id, user_id, total_cents, created_at,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM orders
  WHERE status = 'PAID'
)
SELECT id, user_id, total_cents, created_at
FROM ranked
WHERE rn <= 2;`
        },
        conditions: {
          useWhen: [
            '3NF normalization for OLTP write tables (users, orders, inventory)',
            'Window functions (`ROW_NUMBER`, `RANK`, `SUM() OVER`) for leaderboards & running totals'
          ],
          avoidWhen: [
            'Snapshot immutable business values (`unit_price_cents` at purchase time) intentionally — do NOT join live product price for old receipts!'
          ],
          alternatives: 'Denormalized read tables / Materialized Views for heavy BI dashboards.'
        }
      },
      practice: {
        task: 'Design a many-to-many schema for `products` ↔ `categories` with a join table `product_categories` and write a query returning products even if they have ZERO categories.',
        solution: 'Create `product_categories(product_sku, category_id, PRIMARY KEY(product_sku, category_id))` and use `LEFT JOIN` from `products`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 models `orders`, `order_items` (with unit price snapshot), and `products` cleanly.' },
      quiz: {
        question: 'Why should `order_items` store `unit_price_cents` even though `products` already has a `price_cents` column?',
        options: [
          'Because product prices change over time, and past orders must preserve the exact price the customer paid.',
          'Because PostgreSQL forbids joining two tables in one query.',
          'To disable foreign key constraints.'
        ],
        correctIndex: 0,
        explanation: 'Historical receipts are immutable business facts and must not change when a product goes on sale later.'
      }
    },
    {
      id: 'db-isolation-deadlocks',
      title: 'Isolation Levels, MVCC & Preventing Deadlocks',
      level: 'Advanced',
      duration: '15 min',
      summary: 'Stop lost updates and phantom reads by understanding PostgreSQL MVCC, Read Committed vs Repeatable Read vs Serializable, and lock ordering.',
      animation: {
        mode: 'compare',
        title: 'Consistent Lock Ordering Prevents Deadlocks',
        steps: [
          {
            leftTitle: 'Deadlock Risk (Random Order)',
            leftItems: ['TX1 locks Row A → waits Row B', 'TX2 locks Row B → waits Row A', 'Both freeze until killed!'],
            rightTitle: 'Safe (Sorted Lock Order)',
            rightItems: ['TX1 locks Row A → then Row B', 'TX2 locks Row A → then Row B', 'Zero circular wait!'],
            activeSide: 'right',
            metric: 'Always lock IDs in ascending order (ORDER BY id)',
            caption: 'Step 1 — Sorting row lock order breaks the circular wait condition so deadlocks mathematically cannot occur between those transactions!'
          }
        ]
      },
      pillars: {
        importance: 'Concurrency bugs like double-spending a wallet or losing concurrent inventory edits pass every single-user test and explode on launch day.',
        why: 'MVCC lets readers never block writers, while isolation levels + locking govern what two simultaneous writers see.',
        where: ['Wallet transfers, coupon redemption limits, ticket/seat reservations'],
        how: {
          intro: 'Use optimistic locking (`@Version`) in JPA so concurrent edits fail safely instead of silently overwriting each other:',
          file: 'WalletEntity.java',
          lang: 'java',
          code: `@Entity
public class WalletEntity {
  @Id Long id;
  long balanceCents;

  @Version // Hibernate adds: WHERE id = ? AND version = ?
  long version;
}`
        },
        conditions: {
          useWhen: [
            'Optimistic locking (`@Version`): low-to-medium contention (user profile edits, carts)',
            'Pessimistic lock (`SELECT FOR UPDATE`) or atomic `UPDATE ... WHERE stock >= 1`: high contention (flash sales!)'
          ],
          avoidWhen: ['Default `SERIALIZABLE` everywhere hurts throughput and requires retry loops on serialization errors!'],
          alternatives: 'Atomic conditional SQL `UPDATE` statements or Redis distributed locks for cross-service gates.'
        }
      },
      practice: {
        task: 'Two users concurrently transfer money: User 1 → User 2 and User 2 → User 1. Write SQL lock ordering so they never deadlock.',
        solution: 'Lock `LEAST(from_id, to_id)` first, then `GREATEST(from_id, to_id)` using `SELECT ... WHERE id IN (?, ?) ORDER BY id FOR UPDATE`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 prevents concurrent overselling on ShopStream checkout using atomic conditional UPDATE.' },
      quiz: {
        question: 'How does JPA `@Version` (optimistic locking) stop two concurrent updates from silently overwriting each other?',
        options: [
          'It includes `AND version = ?` in the UPDATE; if another transaction incremented version first, 0 rows match and an exception is thrown.',
          'It pauses all SELECT queries across the entire database.',
          'It converts PostgreSQL into a single-threaded script.'
        ],
        correctIndex: 0,
        explanation: 'Optimistic locking detects conflicting writes at commit time without holding heavy row locks during user think-time.'
      }
    },
    {
      id: 'db-flyway-hikari-replicas',
      title: 'Flyway Migrations, HikariCP Pool & Read Replicas',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Safely evolve production schemas, right-size JDBC connection pools (why smaller is often FASTER!), and offload heavy reads to Postgres replicas.',
      animation: {
        mode: 'pipeline',
        title: 'Write Primary + Read Replicas + HikariCP Pool',
        steps: [
          {
            nodes: [
              { id: 'app', label: 'Spring Boot ×5', sub: 'HikariPool (10)', color: '#4ade80' },
              { id: 'pri', label: 'Primary DB', sub: 'Writes + Strict Reads', color: '#fb923c' },
              { id: 'rep1', label: 'Read Replica 1', sub: 'Search / Catalog', color: '#22d3ee' },
              { id: 'rep2', label: 'Read Replica 2', sub: 'Reports / BI', color: '#34d399' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'INSERT Order' },
            caption: 'Step 1 — All writes go to Primary. Right-sized HikariCP (e.g., 10 connections/pod × 5 pods = 50 total) avoids thrashing DB CPU!'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'WAL Stream' },
            caption: 'Step 2 — PostgreSQL streams WAL asynchronously to Read Replicas. Note: brief replication lag (~10–200ms) means never read-your-own-checkout from a replica!'
          }
        ]
      },
      pillars: {
        importance: 'Setting `maximum-pool-size: 200` on 10 pods sends 2,000 connections to Postgres and slows everything to a crawl. Right-sized pools + Flyway prevent self-inflicted outages.',
        why: 'Manual SQL edits on production drift across dev/stage/prod. Flyway versions every schema change in Git and runs safely on startup.',
        where: ['AWS RDS Multi-AZ + Read Replicas, every Spring Boot production service'],
        how: {
          intro: 'Keep HikariCP tight and predictable with explicit timeouts in `application.yml`:',
          file: 'application-prod.yml',
          lang: 'yaml',
          code: `spring:
  flyway:
    enabled: true
    baseline-on-migrate: false
  datasource:
    hikari:
      maximum-pool-size: 10        # Start small! Formula: (CPU cores * 2) + spindles
      connection-timeout: 3000     # Fail fast in 3s instead of hanging threads!
      max-lifetime: 1800000        # Rotate safely before firewall drops idle TCP`
        },
        conditions: {
          useWhen: [
            'Flyway/Liquibase: EVERY project (disable `hibernate.ddl-auto=update` in prod!)',
            'Read Replicas: heavy analytics, catalog browsing, exports tolerating slight lag'
          ],
          avoidWhen: ['Never read immediate post-checkout order confirmation from an async replica (replication lag may return 404!).'],
          alternatives: 'PgBouncer connection pooler in front of PostgreSQL when scaling to 50+ pods.'
        }
      },
      practice: {
        task: 'Write two sequential Flyway files (`V1__init.sql`, `V2__add_discount_column.sql`) following zero-downtime nullable expansion.',
        solution: 'Never edit an already-applied `V1` file! Create `V2__add_discount_column.sql` with `ALTER TABLE orders ADD COLUMN discount_cents INT;` (nullable first).'
      },
      projectLink: { stage: 6, text: 'Stage 6 connects ShopStream EKS pods to RDS Multi-AZ with tuned HikariCP pools.' },
      quiz: {
        question: 'Why should you NEVER edit a Flyway migration file (`V1__init.sql`) after it has already run in staging/prod?',
        options: [
          'Flyway verifies file checksums; editing an applied migration causes startup failure due to checksum mismatch.',
          'Flyway deletes the database if V1 changes.',
          'SQL files become read-only on Linux forever.'
        ],
        correctIndex: 0,
        explanation: 'Always add a new versioned file (`V2__...`, `V3__...`) so every environment transitions identically.'
      }
    }
  ],
  'spring-boot': [
    {
      id: 'spring-aop-proxies',
      title: 'Bean Lifecycle, Scopes & AOP Proxy Traps',
      level: 'Advanced',
      duration: '13 min',
      summary: 'See why calling `@Transactional` or `@Cacheable` on `this.myMethod()` inside the same class silently DOES NOTHING — because of Spring AOP dynamic proxies!',
      animation: {
        mode: 'compare',
        title: 'How Spring AOP Proxies Intercept @Transactional & @Async',
        steps: [
          {
            leftTitle: 'External Call (WORKS ✓)',
            leftItems: ['Controller → Spring Proxy', 'Proxy runs BEGIN TX', 'Calls real OrderService', 'Proxy commits / rolls back'],
            rightTitle: 'this.inner() Call (BUG! ✕)',
            rightItems: ['Bypasses Spring Proxy!', 'NO transaction started!', 'NO @Cacheable lookup!', 'NO @Async background run!'],
            activeSide: 'both',
            metric: 'Extract inner method to a separate @Service bean!',
            caption: 'Step 1 — Spring wraps beans in a proxy object. Only calls entering through the proxy trigger @Transactional, @Cacheable, @Async, or @Aspect advice!'
          }
        ]
      },
      pillars: {
        importance: 'The `@Transactional` self-invocation bug silently breaks atomicity in real production Java codebases every single day.',
        why: 'Spring uses runtime AOP proxies to add cross-cutting concerns (logging, timing, transactions, security) cleanly without cluttering business logic.',
        where: ['Timing slow APIs (`@Aspect`), audit logging, `@Transactional`, `@Cacheable`, `@Retryable`'],
        how: {
          intro: 'Build a reusable execution-time logger with Spring AOP:',
          file: 'TimingAspect.java',
          lang: 'java',
          code: `@Aspect
@Component
public class TimingAspect {
  private static final Logger log = LoggerFactory.getLogger(TimingAspect.class);

  @Around("within(com.shopstream.service..*)")
  public Object measure(ProceedingJoinPoint pjp) throws Throwable {
    long start = System.nanoTime();
    try {
      return pjp.proceed();
    } finally {
      long ms = (System.nanoTime() - start) / 1_000_000;
      log.info("{} took {} ms", pjp.getSignature().toShortString(), ms);
    }
  }
}`
        },
        conditions: {
          useWhen: ['Cross-cutting concerns applied uniformly (metrics, audit logs, auth checks, transactions)'],
          avoidWhen: [
            'Never put mutable per-user state in default singleton `@Service` fields (shared across ALL threads!)',
            'Never self-invoke `@Transactional` / `@Async` / `@Cacheable` methods via `this.`'
          ],
          alternatives: 'Move the annotated method into its own dedicated `@Service` class.'
        }
      },
      practice: {
        task: 'A developer writes `placeOrder()` calling `this.chargeCardAsync()` annotated with `@Async`, but it runs synchronously. Explain & fix it.',
        solution: 'Extract `chargeCardAsync()` into a separate `AsyncPaymentDispatcher` `@Service` bean and inject it into `OrderService` so the call passes through Spring’s proxy.'
      },
      projectLink: { stage: 2, text: 'Apply `@Aspect` timing logs to ShopStream’s service layer cleanly.' },
      quiz: {
        question: 'Why are Spring `@Service` beans unsafe for storing user-specific fields like `private String currentUserEmail;`?',
        options: [
          'Beans are Singleton by default — one shared instance serves all concurrent HTTP requests, mixing up user data!',
          'Spring deletes private String fields at midnight.',
          'Singleton beans cannot run on Linux.'
        ],
        correctIndex: 0,
        explanation: 'Keep Spring beans stateless; pass per-request data via method parameters or read-only context.'
      }
    },
    {
      id: 'spring-caching-profiles',
      title: 'Redis Caching (@Cacheable), Scheduling & Profiles',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Speed up hot reads 50× with `@Cacheable` + Redis, evict stale entries safely, and isolate `dev` / `staging` / `prod` settings with Spring Profiles.',
      animation: {
        mode: 'pipeline',
        title: 'Spring @Cacheable + Redis Cache Hit vs Miss Flow',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'GET /products/1', sub: 'Incoming Read', color: '#38bdf8' },
              { id: 'c2', label: 'Redis Cache', sub: 'TTL 10 min', color: '#fb7185' },
              { id: 'c3', label: 'PostgreSQL', sub: 'On Miss Only', color: '#34d399' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'HIT < 1ms!' },
            caption: 'Step 1 — Cache HIT: Redis returns JSON immediately without touching PostgreSQL — slashing DB load by 90%!'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'MISS → Load & Set' },
            caption: 'Step 2 — Cache MISS: Query runs once, saves result in Redis with TTL, and updates evict via `@CacheEvict`.'
          }
        ]
      },
      pillars: {
        importance: 'Product catalogs and config lookups are read 100× more than written. Smart caching cuts cloud DB costs massively.',
        why: 'Every environment (laptop vs staging vs prod) needs different DB URLs, log levels, and timeouts — Spring Profiles prevent accidental prod mistakes.',
        where: ['Catalog endpoints, feature flags, reference data, nightly `@Scheduled` cleanup jobs'],
        how: {
          intro: 'Cache reads and ALWAYS evict on updates:',
          file: 'ProductService.java',
          lang: 'java',
          code: `@Cacheable(value = "products", key = "#sku")
public ProductDto getBySku(String sku) {
  return productRepo.findBySku(sku).map(ProductDto::from).orElseThrow();
}

@CacheEvict(value = "products", key = "#sku")
public ProductDto updatePrice(String sku, int newPriceCents) {
  return saveAndReturn(sku, newPriceCents); // Stale cache removed immediately!
}`
        },
        conditions: {
          useWhen: ['Read-heavy, slowly changing data with clear invalidation/TTL rules'],
          avoidWhen: [
            'Never cache rapidly changing stock/wallet balances without strict invalidation!',
            'Always set a TTL so forgotten keys never leak Redis RAM.'
          ],
          alternatives: 'Caffeine local L1 cache for zero-network reads on tiny immutable lookup tables.'
        }
      },
      practice: {
        task: 'Create `application-dev.yml` (show-sql: true) and `application-prod.yml` (env vars `${DB_URL}`, show-sql: false) and activate via `SPRING_PROFILES_ACTIVE=prod`.',
        solution: 'Put shared defaults in `application.yml` and environment overrides in `application-{profile}.yml`. Never commit prod secrets!'
      },
      projectLink: { stage: 3, text: 'Stage 3 accelerates `product-service` reads with Redis `@Cacheable` + TTL.' },
      quiz: {
        question: 'What happens if you cache `updatePrice()` without `@CacheEvict` or a short TTL?',
        options: [
          'Users keep seeing the stale old price until the cache entry expires or restarts.',
          'PostgreSQL refuses to update the row.',
          'Redis automatically parses SQL UPDATE statements.'
        ],
        correctIndex: 0,
        explanation: 'Always pair `@Cacheable` with `@CacheEvict` (or `@CachePut`) and a sensible TTL.'
      }
    },
    {
      id: 'spring-testcontainers',
      title: 'Spring Boot Testing & Testcontainers (Real DB)',
      level: 'Intermediate',
      duration: '14 min',
      summary: 'Stop trusting fake H2 in-memory tests! Use Testcontainers to boot REAL PostgreSQL & Kafka Docker containers inside JUnit automatically.',
      animation: {
        mode: 'pipeline',
        title: 'Testcontainers Integration Test Lifecycle',
        steps: [
          {
            nodes: [
              { id: 't1', label: 'mvn verify', sub: 'JUnit Starts', color: '#6366f1' },
              { id: 't2', label: 'Docker PG 16', sub: 'Ephemeral Port', color: '#0ea5e9' },
              { id: 't3', label: 'Flyway + SQL', sub: 'Real Postgres', color: '#34d399' },
              { id: 't4', label: 'Auto Cleanup', sub: 'Ryuk Deletes', color: '#fbbf24' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Boot PG 16' },
            caption: 'Step 1 — `@ServiceConnection` spins up a real PostgreSQL 16 container on a random free port in ~2 seconds.'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Run Tests' },
            caption: 'Step 2 — Flyway migrations, Postgres JSONB, indexes, and native SQL run identically to production!'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'Tear Down ✓' },
            caption: 'Step 3 — Container shuts down automatically after tests finish — zero leftover state on your machine or CI!'
          }
        ]
      },
      pillars: {
        importance: 'H2 passes broken PostgreSQL queries (JSONB, `ILIKE`, partial indexes, `FOR UPDATE SKIP LOCKED`). Testcontainers eliminates "passed locally, crashed in prod SQL".',
        why: 'Mocks hide real SQL, serialization, and Kafka broker bugs. Ephemeral containers give real confidence on every PR.',
        where: ['Every modern Spring Boot CI pipeline testing Postgres, Redis, and Kafka'],
        how: {
          intro: 'Spring Boot 3.1+ wires datasource properties automatically with `@ServiceConnection`:',
          file: 'OrderRepoIT.java',
          lang: 'java',
          code: `@SpringBootTest
@Testcontainers
class OrderRepoIT {
  @Container
  @ServiceConnection // Auto-injects JDBC URL, user & pass!
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

  @Autowired OrderRepository orderRepo;

  @Test
  void shouldPersistAndFetchOrderWithItems() {
    var saved = orderRepo.save(OrderEntity.sample());
    assertTrue(orderRepo.findOrdersWithItems(saved.getUserId()).size() == 1);
  }
}`
        },
        conditions: {
          useWhen: ['Repository queries, Flyway migrations, Kafka consumers, Redis TTL logic'],
          avoidWhen: ['Use plain Mockito unit tests for pure math/business rules so suites stay blazing fast!'],
          alternatives: 'WireMock for external third-party payment APIs (Stripe/Twilio).'
        }
      },
      practice: {
        task: 'Add a `MockMvc` web-layer test verifying `POST /api/v1/orders` returns HTTP 400 ProblemDetail JSON when `quantity` is `-1`.',
        solution: 'Use `@WebMvcTest(OrderController.class)` with `@MockitoBean OrderService` and `mockMvc.perform(post("/api/v1/orders")...).andExpect(status().isBadRequest())`.'
      },
      projectLink: { stage: 6, text: 'Jenkins CI runs real Testcontainers integration tests before building production Docker images.' },
      quiz: {
        question: 'Why do teams prefer Testcontainers with PostgreSQL over an H2 in-memory DB for integration tests?',
        options: [
          'H2 diverges from Postgres SQL dialects, locking, and Flyway syntax — Testcontainers tests against the exact production DB engine.',
          'H2 cannot be used inside Maven.',
          'Testcontainers skips running Flyway migrations.'
        ],
        correctIndex: 0,
        explanation: 'Testing against the real database version catches SQL compatibility bugs before deployment.'
      }
    }
  ],
  'rest-api': [
    {
      id: 'rest-versioning-ratelimit',
      title: 'API Versioning, Rate Limiting & OpenAPI Contracts',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Evolve APIs without breaking older mobile apps, stop abusive traffic spikes with Token Bucket rate limiting, and auto-publish live OpenAPI docs.',
      animation: {
        mode: 'pipeline',
        title: 'Token Bucket Rate Limiter Protecting APIs',
        steps: [
          {
            nodes: [
              { id: 'r1', label: 'Client IP / User', sub: '120 req/min', color: '#38bdf8' },
              { id: 'r2', label: 'Token Bucket', sub: 'Redis Lua Atomic', color: '#fbbf24' },
              { id: 'r3', label: 'API Service', sub: '200 OK', color: '#34d399' },
              { id: 'r4', label: '429 Too Many', sub: 'Retry-After: 12s', color: '#fb7185' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Take 1 Token' },
            caption: 'Step 1 — Bucket refills steadily (e.g., 10 tokens/sec) while allowing short legitimate bursts.'
          },
          {
            activeIndex: 3,
            packet: { from: 1, to: 3, label: '0 Tokens!' },
            caption: 'Step 2 — Bot spike drains the bucket! Gateway immediately returns `429 Too Many Requests` + `Retry-After` header before your JVM feels any pain.'
          }
        ]
      },
      pillars: {
        importance: 'Public APIs live for years. One unversioned breaking rename crashes thousands of mobile apps, and one missing rate limit lets bots exhaust your DB.',
        why: 'Adding optional fields is backwards-compatible; renaming or removing fields requires versioning (`/v1` → `/v2`). Rate limits enforce fair usage and cost protection.',
        where: ['Spring Cloud Gateway + Redis rate limiter, `springdoc-openapi` Swagger UI'],
        how: {
          intro: 'Document endpoints clearly with OpenAPI annotations so frontend/mobile teams generate clients automatically:',
          file: 'OrderApiDoc.java',
          lang: 'java',
          code: `@Operation(summary = "Create a new order idempotently")
@ApiResponse(responseCode = "201", description = "Order created")
@ApiResponse(responseCode = "409", description = "Out of stock")
@ApiResponse(responseCode = "429", description = "Rate limit exceeded")
@PostMapping("/api/v2/orders")
public ResponseEntity<OrderResponseV2> createV2(@Valid @RequestBody CreateOrderV2 req) {
  return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
}`
        },
        conditions: {
          useWhen: [
            'URL versioning (`/api/v1/...`) for clear caching & debugging',
            'Token Bucket rate limits on login, OTP, checkout, and public endpoints'
          ],
          avoidWhen: ['Prefer additive changes (new optional fields) before bumping to `/v2` — avoid maintaining 5 versions!'],
          alternatives: 'Header versioning (`Accept-Version`), Sliding Window counter rate limiter.'
        }
      },
      practice: {
        task: 'Add a `Bucket4j` or Spring Cloud Gateway RedisRateLimiter rule allowing 20 req/sec per authenticated user with burst capacity 40.',
        solution: 'Configure `RequestRateLimiter` filter keyed by JWT `sub` claim so one noisy user never blocks other customers.'
      },
      projectLink: { stage: 3, text: 'Stage 3 enforces per-user rate limiting right at the ShopStream API Gateway.' },
      quiz: {
        question: 'Which HTTP status code should a rate limiter return when a client exceeds its quota?',
        options: ['429 Too Many Requests (with Retry-After header)', '500 Internal Server Error', '302 Found'],
        correctIndex: 0,
        explanation: '429 tells well-behaved clients to slow down and respect the Retry-After window.'
      }
    },
    {
      id: 'rest-webhooks-async',
      title: 'CORS, Webhooks (HMAC) & Async 202 Jobs',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Handle slow report exports without HTTP timeouts using `202 Accepted`, verify Stripe/Razorpay webhooks with HMAC signatures, and lock down CORS safely.',
      animation: {
        mode: 'pipeline',
        title: 'Async Long-Running API Pattern (HTTP 202 Accepted)',
        steps: [
          {
            nodes: [
              { id: 'a1', label: 'POST /exports', sub: 'Heavy CSV Job', color: '#38bdf8' },
              { id: 'a2', label: '202 Accepted', sub: 'jobId + Status URL', color: '#fbbf24' },
              { id: 'a3', label: 'Worker Thread', sub: 'Build → Upload S3', color: '#6366f1' },
              { id: 'a4', label: 'Webhook / Poll', sub: 'Signed Download', color: '#34d399' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Return in 15ms!' },
            caption: 'Step 1 — Never hold HTTP connections open for 90 seconds generating a PDF/CSV! Enqueue the job and immediately return `202 Accepted`.'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'DONE + S3 URL' },
            caption: 'Step 2 — Background worker uploads result to S3 and updates job status to COMPLETED with a pre-signed expiring URL!'
          }
        ]
      },
      pillars: {
        importance: 'Load balancers kill HTTP requests after 30–60s. Unverified webhooks let attackers fake `"PAYMENT_PAID"` events for free!',
        why: 'Async 202 decouples request latency from heavy work; HMAC signatures prove webhooks genuinely came from Stripe/GitHub and were not forged.',
        where: ['Payment webhooks, CSV/PDF report exports, video transcoding, bulk imports'],
        how: {
          intro: 'Verify webhook authenticity with constant-time HMAC-SHA256 comparison (`MessageDigest.isEqual` stops timing attacks!):',
          file: 'WebhookVerifier.java',
          lang: 'java',
          code: `public boolean verifySignature(byte[] payload, String headerSigHex, String secret) throws Exception {
  Mac mac = Mac.getInstance("HmacSHA256");
  mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
  byte[] expected = mac.doFinal(payload);
  byte[] received = HexFormat.of().parseHex(headerSigHex);
  return MessageDigest.isEqual(expected, received); // Constant-time compare!
}`
        },
        conditions: {
          useWhen: [
            '202 Accepted: jobs taking >2–3 seconds (exports, batch emails, ML inference)',
            'CORS allow-list: explicitly list exact frontend origins (`https://shopstream.com`)'
          ],
          avoidWhen: ['NEVER combine `Access-Control-Allow-Origin: *` with `allowCredentials(true)`!'],
          alternatives: 'Server-Sent Events (SSE) or WebSockets to push completion status live to the browser.'
        }
      },
      practice: {
        task: 'Design a `POST /api/v1/reports` endpoint returning `202 Accepted` with `Location: /api/v1/jobs/{jobId}` plus a `GET` polling endpoint returning `PENDING | RUNNING | COMPLETED`.',
        solution: 'Save job row to DB, publish `jobId` to Kafka/SQS, and update row when worker stores the CSV in S3.'
      },
      projectLink: { stage: 6, text: 'Generate PDF invoices asynchronously, upload to S3, and return pre-signed URLs.' },
      quiz: {
        question: 'Why must you verify the cryptographic HMAC signature on incoming Stripe/payment webhooks?',
        options: [
          'Without signature verification, anyone on the internet could POST a fake "PAID" webhook to your endpoint.',
          'To compress JSON payloads automatically.',
          'To bypass HTTPS completely.'
        ],
        correctIndex: 0,
        explanation: 'Public webhook endpoints receive traffic from the internet; HMAC confirms authenticity and payload integrity.'
      }
    },
    {
      id: 'rest-vs-grpc-graphql',
      title: 'REST vs gRPC vs GraphQL vs WebSockets / SSE',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Stop forcing REST onto every problem — visually compare internal binary gRPC, flexible GraphQL, live WebSockets/SSE, and public REST JSON.',
      animation: {
        mode: 'compare',
        title: 'Choosing the Right API Protocol for Real-Time Work',
        steps: [
          {
            leftTitle: 'REST (HTTP JSON) / GraphQL',
            leftItems: ['REST: public cacheable standard', 'GraphQL: avoids over-fetching', 'Browser-friendly text JSON'],
            rightTitle: 'gRPC / WebSockets / SSE',
            rightItems: ['gRPC: fast binary Protobuf RPC', 'WebSockets: 2-way chat/games', 'SSE: 1-way live server push'],
            activeSide: 'both',
            metric: 'Pick the simplest protocol that fits the latency & client!',
            caption: 'Step 1 — Use REST for most public APIs, gRPC for ultra-fast internal microservice-to-microservice calls, and SSE/WebSockets for live UI updates.'
          }
        ]
      },
      pillars: {
        importance: 'Knowing all 4 protocols prevents over-engineering (using WebSockets for simple polling) and under-engineering (hammering REST 5 times/sec for live order tracking).',
        why: 'JSON text parsing over HTTP/1.1 adds latency for high-frequency internal RPC; HTTP polling wastes bandwidth for live notifications.',
        where: [
          'REST: public SaaS & web backends',
          'gRPC: internal service mesh RPC (Google, Netflix, Uber)',
          'SSE / WebSockets: live order status tracker, AI streaming tokens, chat apps'
        ],
        how: {
          intro: 'Stream live order tracking updates to a browser with Spring Boot **Server-Sent Events (SSE)** in 8 lines!',
          file: 'OrderTrackingSseController.java',
          lang: 'java',
          code: `@GetMapping(path = "/api/v1/orders/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public SseEmitter streamOrder(@PathVariable String id) {
  var emitter = new SseEmitter(60_000L);
  // Push live updates whenever Kafka emits PAID -> PACKED -> SHIPPED!
  trackingRegistry.register(id, emitter);
  return emitter;
}`
        },
        conditions: {
          useWhen: [
            'REST: default choice for external APIs & CRUD',
            'gRPC: internal low-latency microservice calls with strict `.proto` contracts',
            'SSE: 1-way live dashboards, AI streams, order trackers (works over standard HTTP!)'
          ],
          avoidWhen: ['Avoid GraphQL for simple CRUD — adds N+1 DataLoader complexity and harder HTTP caching!'],
          alternatives: 'Kafka for asynchronous non-blocking microservice communication.'
        }
      },
      practice: {
        task: 'Decide the best protocol for: (a) live AI chat token stream, (b) internal fraud-score check under 5ms, (c) public Stripe-like partner API.',
        solution: '(a) SSE (simple 1-way HTTP stream), (b) gRPC over HTTP/2 Protobuf, (c) REST JSON with OpenAPI + Idempotency-Key.'
      },
      projectLink: { stage: 4, text: 'Stream live ShopStream order status transitions (PENDING → PAID → SHIPPED) using SSE!' },
      quiz: {
        question: 'When is Server-Sent Events (SSE) simpler and better than full WebSockets?',
        options: [
          'When only the server needs to push live updates one-way to the browser over standard HTTP.',
          'For multiplayer 60fps real-time gaming needing bidirectional binary packets.',
          'When browsers must operate completely offline.'
        ],
        correctIndex: 0,
        explanation: 'SSE works over plain HTTP with built-in browser auto-reconnect, ideal for live trackers and streaming text.'
      }
    }
  ]
};
