// Targeted Deepening Across SQL, Spring Boot, REST, Microservices, Kafka, Docker, K8s, CI/CD, Jenkins & AWS (+15 topics)

export const DEEP_EXTRA_TOPICS = {
  database: [
    {
      id: 'db-sql-sublanguages',
      title: 'SQL Sublanguages: DDL, DML, DCL & TCL',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master the 4 SQL command groups from scratch — and know the exact difference between `DELETE`, `TRUNCATE`, and `DROP`!',
      animation: {
        mode: 'hub',
        title: 'Four Core SQL Command Families',
        steps: [
          {
            center: { label: 'SQL', sub: '4 Families' },
            satellites: [
              { label: 'DDL (Structure)', sub: 'CREATE · ALTER · DROP' },
              { label: 'DML (Rows)', sub: 'SELECT · INSERT · UPDATE' },
              { label: 'DCL (Access)', sub: 'GRANT · REVOKE' },
              { label: 'TCL (Txns)', sub: 'COMMIT · ROLLBACK' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Know Each Role',
            caption: 'Step 1 — Separate schema (`DDL`), data (`DML`), permissions (`DCL`), and transactions (`TCL`) cleanly in your mental model.'
          }
        ]
      },
      pillars: {
        importance: 'Classic interview question AND real safety check: knowing whether a command can roll back or locks the entire table.',
        why: 'Production database users should receive minimal DML permissions (`SELECT/INSERT/UPDATE`), never unrestricted `DROP TABLE`!',
        where: ['Flyway migrations (DDL), app service account roles (DCL), safe transactions (TCL)'],
        how: {
          intro: 'Grant least-privilege read/write rights to the Spring Boot DB role:',
          file: 'dcl_least_priv.sql',
          lang: 'sql',
          code: `-- DELETE removes matching rows (fires triggers, rollbackable)
-- TRUNCATE clears entire table instantly (resets pages, minimal undo)
-- DROP removes table structure, data & indexes completely!

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO shop_app_role;
REVOKE DROP ON SCHEMA public FROM shop_app_role;`
        },
        conditions: {
          useWhen: ['Use separate migration DB role (DDL) and runtime app DB role (DML only)'],
          avoidWhen: ['Never run `TRUNCATE` or `DROP` blindly on shared tables without checking backups and active FKs'],
          alternatives: 'Soft deletes (`archived_at`) when legal retention applies.'
        }
      },
      practice: {
        task: 'Create a quick comparison table of `DELETE`, `TRUNCATE`, and `DROP` across: removes structure?, supports `WHERE`?, fires row triggers?',
        solution: '`DELETE`: No/Yes/Yes · `TRUNCATE`: No/No/No (per-row) · `DROP`: Yes/No/No.'
      },
      projectLink: { stage: 2, text: 'Stage 2 separates Flyway DDL permissions from runtime Spring Boot DML rights.' },
      quiz: {
        question: 'Which SQL command removes ALL rows AND the table definition/structure itself?',
        options: ['DROP TABLE', 'DELETE FROM', 'TRUNCATE TABLE'],
        correctIndex: 0,
        explanation: '`DELETE` and `TRUNCATE` remove rows while keeping the table schema; `DROP` deletes the table entirely.'
      }
    },
    {
      id: 'db-sql-functions-exists',
      title: 'SQL Functions & EXISTS vs IN vs ANY / ALL',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master essential built-in string/date/math functions (`LOWER`, `SUBSTRING`, `DATE_TRUNC`, `ROUND`) and spot why `NOT IN` breaks on `NULL` while `NOT EXISTS` stays safe!',
      animation: {
        mode: 'compare',
        title: 'The Classic SQL NOT IN (NULL) Trap vs NOT EXISTS',
        steps: [
          {
            leftTitle: 'NOT IN (subquery with NULL)',
            leftItems: ['`x != 1 AND x != NULL`', 'UNKNOWN kills EVERY row!', 'Returns 0 rows silently!'],
            rightTitle: 'NOT EXISTS (Safe!)',
            rightItems: ['Short-circuits on first match', 'Immune to NULL trap', 'Usually faster plan'],
            activeSide: 'right',
            metric: 'Prefer NOT EXISTS over NOT IN on nullable columns',
            caption: 'Step 1 — If a subquery inside `NOT IN` yields even ONE `NULL`, the entire query silently returns ZERO rows!'
          }
        ]
      },
      pillars: {
        importance: 'Every real-world reporting query leans on built-in functions and semi-joins (`EXISTS`).',
        why: '`EXISTS` stops scanning as soon as 1 matching row is found — often far faster than materializing giant `IN (...)` lists.',
        where: ['Deduplicating active customers, monthly cohort grouping, string normalization'],
        how: {
          intro: 'Safe anti-join with `NOT EXISTS` + monthly grouping with `DATE_TRUNC`:',
          file: 'exists_and_funcs.sql',
          lang: 'sql',
          code: `SELECT u.id, LOWER(TRIM(u.email)) AS email
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id AND o.status = 'PAID'
);

SELECT DATE_TRUNC('month', created_at) AS month, COUNT(*)
FROM orders GROUP BY 1 ORDER BY 1 DESC;`
        },
        conditions: {
          useWhen: ['`NOT EXISTS` for anti-joins on nullable foreign keys; `DATE_TRUNC` for clean daily/monthly rollups'],
          avoidWhen: ['Avoid wrapping indexed filter columns inside `DATE_TRUNC()` in `WHERE` (use range bounds instead)'],
          alternatives: '`LEFT JOIN ... WHERE o.id IS NULL`.'
        }
      },
      practice: {
        task: 'Rewrite `SELECT * FROM products WHERE sku NOT IN (SELECT sku FROM order_items);` safely using `NOT EXISTS`.',
        solution: '`SELECT * FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.sku = p.sku);`'
      },
      projectLink: { stage: 2, text: 'Build NULL-safe unsold-product SQL reports inside ShopStream.' },
      quiz: {
        question: 'Why does `WHERE id NOT IN (1, 2, NULL)` return ZERO rows in SQL?',
        options: [
          'Because `id != NULL` evaluates to UNKNOWN, making the entire AND condition UNKNOWN for every row.',
          'Because SQL skips numeric comparisons when NULL appears.',
          'Because `NOT IN` only works on strings.'
        ],
        correctIndex: 0,
        explanation: 'Always use `NOT EXISTS` (or filter `WHERE col IS NOT NULL` inside the subquery).'
      }
    },
    {
      id: 'db-sql-recursive-selfjoin',
      title: 'Self Joins & Recursive CTEs (Hierarchies)',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Query tree hierarchies (categories → subcategories, employee → manager) cleanly in a single SQL statement using Self Joins and `WITH RECURSIVE`.',
      animation: {
        mode: 'tree',
        title: 'Recursive CTE Walking Category Tree From Root Down',
        steps: [
          { active: ['50'], visited: [], caption: 'Step 1 — Anchor query selects root category (`parent_id IS NULL`).' },
          { active: ['30', '70'], visited: ['50'], caption: 'Step 2 — Recursive member joins child rows (`c.parent_id = tree.id`) level by level until no children remain.' }
        ]
      },
      pillars: {
        importance: 'Category menus, org charts, and bill-of-materials trees show up constantly in relational databases.',
        why: 'Avoids firing N sequential Java DB queries walking parent→child one level at a time.',
        where: ['Nested e-commerce categories, manager chains, threaded comment trees'],
        how: {
          intro: 'Fetch an entire nested category breadcrumb trail in one PostgreSQL query:',
          file: 'recursive_cte.sql',
          lang: 'sql',
          code: `WITH RECURSIVE cat_tree AS (
  SELECT id, name, parent_id, 0 AS depth
  FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id, ct.depth + 1
  FROM categories c
  JOIN cat_tree ct ON c.parent_id = ct.id
  WHERE ct.depth < 10 -- Safety cap against accidental cycle!
)
SELECT * FROM cat_tree ORDER BY depth, name;`
        },
        conditions: {
          useWhen: ['Moderate tree depths inside relational SQL'],
          avoidWhen: ['Always cap `depth < 10` (or use `CYCLE` clause in Postgres 14+) so a corrupt self-loop never runs infinitely!'],
          alternatives: 'Materialized Path column (`/electronics/laptops/ultrabooks/`) for ultra-fast subtree reads.'
        }
      },
      practice: {
        task: 'Write a simple Self Join returning `(employee_name, manager_name)` from `employees(id, name, manager_id)`.',
        solution: '`SELECT e.name AS employee, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;`'
      },
      projectLink: { stage: 2, text: 'Serve nested ShopStream storefront categories in a single SQL query.' },
      quiz: {
        question: 'Why should you add a `depth < 10` guard (or Postgres `CYCLE` check) in a `WITH RECURSIVE` hierarchy query?',
        options: [
          'To stop an infinite loop if bad data creates a circular parent->child cycle.',
          'Because PostgreSQL rejects recursive CTEs without `WHERE`.',
          'To enable automatic sharding.'
        ],
        correctIndex: 0,
        explanation: 'A corrupted reference (`A.parent = B`, `B.parent = A`) would otherwise recurse forever.'
      }
    }
  ],
  'spring-boot': [
    {
      id: 'spring-mongo-redis-data',
      title: 'Spring Data MongoDB & Redis Integration',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Use the exact same Spring Data repository pattern across PostgreSQL, MongoDB (`@Document`, `MongoTemplate`), and Redis (`StringRedisTemplate`).',
      animation: {
        mode: 'hub',
        title: 'Spring Data Unified Repository Abstraction',
        steps: [
          {
            center: { label: 'Spring Boot', sub: 'Polyglot Service' },
            satellites: [
              { label: 'JpaRepository', sub: 'PostgreSQL Orders' },
              { label: 'MongoRepository', sub: 'Catalog Documents' },
              { label: 'StringRedisTemplate', sub: 'Cache + Counters' },
              { label: 'KafkaTemplate', sub: 'Async Events' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Same Pattern',
            caption: 'Step 1 — Spring Boot gives consistent configuration, health probes, and test abstractions across every data store.'
          }
        ]
      },
      pillars: {
        importance: 'Real backends rarely use only one store — connecting Postgres + MongoDB + Redis cleanly in Spring Boot is an everyday job skill.',
        why: 'Derived query methods and typed templates eliminate verbose low-level driver boilerplate.',
        where: ['Spring Data MongoDB catalogs, Redis rate-limit counters, hybrid microservices'],
        how: {
          intro: 'Map a MongoDB document repository cleanly in Spring Boot:',
          file: 'ProductDocumentRepo.java',
          lang: 'java',
          code: `@Document(collection = "products")
public record ProductDoc(@Id String id, String sku, String name, int priceCents, List<String> tags) {}

public interface ProductDocRepository extends MongoRepository<ProductDoc, String> {
  Optional<ProductDoc> findBySku(String sku);
  List<ProductDoc> findByTagsContainingAndPriceCentsLessThanEqual(String tag, int maxCents);
}`
        },
        conditions: {
          useWhen: ['`MongoRepository` for simple CRUD; `MongoTemplate` for atomic `$inc` updates & complex Aggregations'],
          avoidWhen: ['Remember to configure explicit TTL / connection timeouts on Redis & Mongo clients'],
          alternatives: 'Spring Data DynamoDB / AWS Enhanced Client for serverless tables.'
        }
      },
      practice: {
        task: 'Write an atomic `MongoTemplate.updateFirst` decrementing `stock` by 1 only when `stock >= 1`.',
        solution: '`Query.query(where("sku").is(sku).and("stock").gte(1))` with `new Update().inc("stock", -1)`.'
      },
      projectLink: { stage: 3, text: 'Pair PostgreSQL, MongoDB, and Redis cleanly inside Stage 3 microservices.' },
      quiz: {
        question: 'When should you drop down from `MongoRepository` to `MongoTemplate` in Spring Data MongoDB?',
        options: [
          'For atomic field updates (`$inc`, `$addToSet`), partial projections, and multi-stage Aggregation Pipelines.',
          'For simple `findById()` calls.',
          'MongoTemplate cannot connect to MongoDB Atlas.'
        ],
        correctIndex: 0,
        explanation: '`MongoTemplate` exposes full MongoDB update and aggregation expressiveness cleanly.'
      }
    },
    {
      id: 'spring-method-security',
      title: 'Method Security (@PreAuthorize), RBAC & CORS/CSRF',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Layer fine-grained authorization directly onto service methods (`@PreAuthorize`), understand CSRF vs CORS clearly, and test denied roles cleanly.',
      animation: {
        mode: 'pipeline',
        title: 'Defense-in-Depth Spring Authorization Layers',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'CORS Check', sub: 'Allowed Origin' },
              { id: 's2', label: 'JWT Auth', sub: 'Valid Signature' },
              { id: 's3', label: 'URL Matcher', sub: '/admin/** Role' },
              { id: 's4', label: '@PreAuthorize', sub: 'Method Rule' }
            ],
            activeIndex: 3,
            packet: { from: 0, to: 3, label: 'Defense in Depth' },
            caption: 'Step 1 — Even if someone calls a service method from a Kafka consumer or second controller, `@PreAuthorize` enforces the permission invariant.'
          }
        ]
      },
      pillars: {
        importance: 'URL matchers alone miss newly added endpoints or refactored paths; method-level checks protect sensitive operations everywhere.',
        why: 'Explicit CORS origin allow-lists prevent malicious sites from abusing logged-in browsers.',
        where: ['Admin dashboards, refund/payout services, multi-role enterprise APIs'],
        how: {
          intro: 'Protect sensitive refund methods with `@EnableMethodSecurity` + `@PreAuthorize`:',
          file: 'RefundService.java',
          lang: 'java',
          code: `@PreAuthorize("hasRole('ADMIN') or #ownerId == authentication.name")
public RefundResult issueRefund(Long orderId, String ownerId, long cents) {
  return refundGateway.refund(orderId, cents);
}`
        },
        conditions: {
          useWhen: ['Sensitive financial, admin, or cross-tenant service methods'],
          avoidWhen: ['Remember: only disable CSRF when strictly stateless Bearer JWT headers are used — keep CSRF ON for cookie-based sessions!'],
          alternatives: 'Spring Security + custom `PermissionEvaluator` or OPA/Cedar.'
        }
      },
      practice: {
        task: 'Write a `@WithMockUser(roles = "USER")` test confirming `issueRefund` throws `AccessDeniedException` when called on another user’s order.',
        solution: 'Assert `assertThrows(AccessDeniedException.class, ...)` under `@SpringBootTest` with `@EnableMethodSecurity`.'
      },
      projectLink: { stage: 3, text: 'Lock down ShopStream admin product-delete and refund methods with `@PreAuthorize`.' },
      quiz: {
        question: 'When is it safe to disable CSRF protection in Spring Security?',
        options: [
          'For purely stateless APIs authenticating strictly via `Authorization: Bearer <jwt>` headers (not browser cookies).',
          'For every website using session cookies.',
          'When deploying on localhost.'
        ],
        correctIndex: 0,
        explanation: 'CSRF exploits browsers automatically attaching cookies; explicit Authorization headers are immune to automatic cross-site submission.'
      }
    }
  ],
  'rest-api': [
    {
      id: 'rest-filtering-bulk-hateoas',
      title: 'Filtering, Sorting, Bulk APIs & HATEOAS Basics',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Design flexible query parameters (`?category=books&sort=-price`), safe bounded bulk endpoints, and understand when HATEOAS hypermedia links help (and when they add bloat).',
      animation: {
        mode: 'pipeline',
        title: 'Safe Whitelisted Dynamic Filtering Pipeline',
        steps: [
          {
            nodes: [
              { id: 'f1', label: 'Query Params', sub: '?sort=-price' },
              { id: 'f2', label: 'Allow-List', sub: 'Validate Column' },
              { id: 'f3', label: 'JPA Spec', sub: 'Parameterized SQL' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Zero SQL Injection' },
            caption: 'Step 1 — Always validate dynamic `sort` field names against an explicit allow-list so attackers cannot probe hidden columns or crash SQL.'
          }
        ]
      },
      pillars: {
        importance: 'Bulk endpoints save 500 mobile round-trips, while unvalidated dynamic sort/filter params leak internal columns or trigger crashes.',
        why: 'Consistent query conventions make APIs self-explanatory across every service in an organization.',
        where: ['Admin search tables, bulk inventory price updates, Stripe/GitHub API conventions'],
        how: {
          intro: 'Validate sort columns strictly with an explicit `Set<String>` allow-list:',
          file: 'SafeSort.java',
          lang: 'java',
          code: `private static final Set<String> ALLOWED_SORT = Set.of("priceCents", "createdAt", "name");

public Sort safeSort(String field, boolean desc) {
  String col = ALLOWED_SORT.contains(field) ? field : "createdAt";
  return desc ? Sort.by(col).descending() : Sort.by(col).ascending();
}`
        },
        conditions: {
          useWhen: ['Allow-listed filtering & sorting; cap bulk arrays (e.g., max 100 items per request)'],
          avoidWhen: ['Skip heavy HATEOAS `_links` wrappers on simple internal mobile APIs unless true link discoverability helps'],
          alternatives: 'Spring Data `Specification<T>` for composable typed dynamic SQL predicates.'
        }
      },
      practice: {
        task: 'Cap a `POST /api/v1/products/bulk` endpoint with `@Size(min = 1, max = 100)` returning partial per-item status (`207 Multi-Status` or item results array).',
        solution: 'Validate array bounds on the DTO record and return clear `succeeded[]` / `failed[]` lists.'
      },
      projectLink: { stage: 2, text: 'Add allow-listed filtering & sorting to `GET /api/v1/products`.' },
      quiz: {
        question: 'Why must dynamic `sort` query parameters (`?sort=passwordHash`) always be checked against an explicit allow-list?',
        options: [
          'To prevent querying/exposing internal columns, invalid SQL errors, and unindexed sort DoS attacks.',
          'Spring Boot forbids sorting on String columns.',
          'To disable pagination.'
        ],
        correctIndex: 0,
        explanation: 'Only expose intentionally indexed public sort fields to API callers.'
      }
    }
  ],
  microservices: [
    {
      id: 'ms-edge-idempotency-shadow',
      title: 'Distributed Idempotency, Shadow Traffic & Canary Analysis',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Test brand-new microservice versions safely against REAL live traffic using Shadow Mirroring (discard response!) and enforce distributed idempotency across pods.',
      animation: {
        mode: 'pipeline',
        title: 'Shadow Traffic Mirroring (Zero Risk to Live Users)',
        steps: [
          {
            nodes: [
              { id: 'u', label: 'Live Shopper', sub: '100% -> v1' },
              { id: 'gw', label: 'Gateway Mirror', sub: 'Async Copy' },
              { id: 'v2', label: 'New v2 Pod', sub: 'Compare Latency/5xx' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Drop v2 Response' },
            caption: 'Step 1 — Mirror a copy of live read traffic to v2 asynchronously; users still receive v1’s answer while you spot v2 bugs & latency with zero impact!'
          }
        ]
      },
      pillars: {
        importance: 'Synthetic load tests rarely reproduce bizarre real-world payloads. Shadowing + automated canary analysis catch regressions safely.',
        why: 'Distributed idempotency stores (Redis/DynamoDB/Postgres unique key) guarantee retries hitting Pod B after Pod A started still execute once.',
        where: ['Payment gateways, gateway migrations, high-scale API rewrites'],
        how: {
          intro: 'Store idempotency key + cached response status atomically inside Postgres:',
          file: 'idempotency.sql',
          lang: 'sql',
          code: `INSERT INTO idempotency_keys (key, response_json, created_at)
VALUES (:key, :json, now())
ON CONFLICT (key) DO NOTHING; -- Safe across 20 concurrent pods!`
        },
        conditions: {
          useWhen: ['Shadow read-only endpoints freely; guard payment/order POSTs with distributed idempotency keys'],
          avoidWhen: ['Never mirror mutating `POST /charge-card` to v2 without stubbing side effects (would double-charge customers!)'],
          alternatives: 'Argo Rollouts automated metric-based Canary promotion.'
        }
      },
      practice: {
        task: 'Add a 24h cleanup job or DynamoDB TTL on `idempotency_keys` so the table stays bounded forever.',
        solution: 'Schedule a daily CronJob deleting rows older than 24 hours (or use native DynamoDB TTL).'
      },
      projectLink: { stage: 4, text: 'Protect ShopStream distributed checkout across replicas with `ON CONFLICT DO NOTHING`.' },
      quiz: {
        question: 'Why must you be careful NOT to shadow-mirror live `POST /payments/charge` requests straight to a v2 service calling Stripe?',
        options: [
          'Shadow traffic duplicates requests, so v2 would double-charge real customers unless external side effects are mocked/disabled.',
          'Stripe rejects requests from v2 containers.',
          'Shadowing breaks HTTPS certificates.'
        ],
        correctIndex: 0,
        explanation: 'Mirror safe read requests, or isolate/mock all external mutations inside shadow environments.'
      }
    }
  ],
  kafka: [
    {
      id: 'kafka-cli-ops',
      title: 'Kafka CLI Tools (Topics, Producers, Consumers & Groups)',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master the 4 essential Kafka CLI commands to create topics, inspect partitions, test events from terminal, and check live consumer group lag.',
      animation: {
        mode: 'pipeline',
        title: 'Inspecting Topics & Live Lag From Terminal',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'kafka-topics', sub: '--create / --describe' },
              { id: 'c2', label: 'console-producer', sub: 'Send Test Event' },
              { id: 'c3', label: 'console-consumer', sub: '--from-beginning' },
              { id: 'c4', label: 'consumer-groups', sub: 'Check LAG Col' }
            ],
            activeIndex: 3,
            packet: { from: 1, to: 3, label: 'Verify End-to-End' },
            caption: 'Step 1 — Checking `LAG` directly via `kafka-consumer-groups --describe` instantly reveals stuck partitions during incidents.'
          }
        ]
      },
      pillars: {
        importance: 'Every Kafka engineer uses these exact CLI commands to debug missing messages and stalled consumers in minutes.',
        why: 'Testing directly against the broker isolates whether a bug lives in the producer app, topic config, or consumer app.',
        where: ['Local Docker Kafka testing, staging/prod incident debugging'],
        how: {
          intro: 'Essential Kafka CLI cheat-sheet (works inside Docker via `docker exec`):',
          file: 'kafka-cli.sh',
          lang: 'bash',
          code: `kafka-topics --bootstrap-server localhost:9092 --create --topic order-events --partitions 3 --replication-factor 1
kafka-topics --bootstrap-server localhost:9092 --describe --topic order-events
kafka-console-consumer --bootstrap-server localhost:9092 --topic order-events --from-beginning --property print.key=true
kafka-consumer-groups --bootstrap-server localhost:9092 --group notify-svc --describe`
        },
        conditions: {
          useWhen: ['Quick smoke tests and incident triage on dev/staging/prod'],
          avoidWhen: ['Remember: you can INCREASE partition count later, never DECREASE it (and adding partitions changes key hashing!)'],
          alternatives: 'Visual UIs like Kafka UI (Provectus), AKHQ, or Redpanda Console.'
        }
      },
      practice: {
        task: 'Run `kafka-consumer-groups --describe` mentally: which 3 columns tell you how far behind a consumer is?',
        solution: '`CURRENT-OFFSET`, `LOG-END-OFFSET`, and `LAG` (`LOG-END - CURRENT`).'
      },
      projectLink: { stage: 4, text: 'Inspect ShopStream `order-events` and `order-events.DLT` using these commands.' },
      quiz: {
        question: 'Can you safely reduce an existing Kafka topic from 12 partitions down to 3 partitions in place?',
        options: [
          'No — Kafka allows increasing partition count, not decreasing it (create a new topic and migrate instead).',
          'Yes, run `--partitions 3` anytime.',
          'Only on Sundays.'
        ],
        correctIndex: 0,
        explanation: 'Partitions can grow, never shrink, because existing message offsets live inside each partition log.'
      }
    },
    {
      id: 'kafka-batch-manual-ack',
      title: 'Batch Consumers, Manual Ack & Pause/Resume',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Boost Kafka consumer throughput 5–20× using batch listeners and commit offsets explicitly (`AckMode.MANUAL_IMMEDIATE`) only after DB writes succeed.',
      animation: {
        mode: 'compare',
        title: 'Auto-Commit (Risk of Lost Messages) vs Manual Ack',
        steps: [
          {
            leftTitle: 'Auto-Commit (Risky)',
            leftItems: ['Commits on 5s timer', 'Pod crashes mid-DB write', 'Event silently skipped forever'],
            rightTitle: 'Manual Ack (Safe)',
            rightItems: ['Save batch to DB first', 'Call ack.acknowledge() AFTER', 'Crash replays safely!'],
            activeSide: 'right',
            metric: 'Pair Manual Ack with idempotent DB upserts',
            caption: 'Step 1 — Committing offsets strictly AFTER successful DB persistence prevents silent message loss during pod crashes.'
          }
        ]
      },
      pillars: {
        importance: 'Auto-commit silently loses orders whenever a pod restarts between fetching a batch and saving to Postgres.',
        why: 'Batch consuming + bulk DB inserts (`saveAll` / JDBC batch) maximize throughput with fewer round-trips.',
        where: ['High-volume analytics writers, Elasticsearch bulk indexers, payment event processors'],
        how: {
          intro: 'Acknowledge explicitly after DB commit in Spring Kafka:',
          file: 'ManualAckListener.java',
          lang: 'java',
          code: `@KafkaListener(topics = "order-events", groupId = "analytics-svc", batch = "true")
public void consumeBatch(List<OrderEvent> events, Acknowledgment ack) {
  analyticsRepo.bulkUpsert(events); // Must be idempotent!
  ack.acknowledge();                // Commit ONLY after DB succeeded!
}`
        },
        conditions: {
          useWhen: ['Set `spring.kafka.listener.ack-mode: MANUAL_IMMEDIATE` for critical business consumers'],
          avoidWhen: ['Never call `ack.acknowledge()` inside a `catch` block unless you routed the failed message to a DLT first!'],
          alternatives: 'Spring Kafka `@RetryableTopic` for automatic non-blocking per-record retries.'
        }
      },
      practice: {
        task: 'Throw a simulated DB exception before `ack.acknowledge()` and verify Kafka redelivers the uncommitted message cleanly on recovery.',
        solution: 'Combine with `enable.auto.commit=false` and idempotent upsert keys so duplicates stay harmless.'
      },
      projectLink: { stage: 4, text: 'Switch ShopStream’s analytics consumer to idempotent batch inserts + manual ack.' },
      quiz: {
        question: 'When should `ack.acknowledge()` be called inside a manual-commit Kafka listener?',
        options: [
          'Strictly AFTER downstream DB/API processing has succeeded (or after routing a failed record to a DLT).',
          'On the very first line before processing starts.',
          'Never call it at all.'
        ],
        correctIndex: 0,
        explanation: 'Acknowledging only after durable completion prevents silent data loss on crashes.'
      }
    }
  ],
  docker: [
    {
      id: 'docker-oci-overlayfs-profiles',
      title: 'OCI Spec, OverlayFS Layers & Compose Profiles',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'See how Docker images actually share read-only disk layers via OverlayFS Copy-on-Write, follow the open OCI standard, and toggle optional services with Compose Profiles.',
      animation: {
        mode: 'pipeline',
        title: 'OverlayFS Sharing Read-Only Base Layers Across 5 Containers',
        steps: [
          {
            nodes: [
              { id: 'l1', label: 'Base JRE (RO)', sub: 'Shared Once' },
              { id: 'l2', label: 'app.jar (RO)', sub: 'Shared Once' },
              { id: 'l3', label: 'Upper Layer (RW)', sub: 'Tiny Per Pod' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 2, label: 'Copy-on-Write' },
            caption: 'Step 1 — 10 containers from one 180 MB image share the same read-only layers on disk instead of using 1.8 GB!'
          }
        ]
      },
      pillars: {
        importance: 'Explains why deleting a secret in a later Dockerfile `RUN rm secret` does NOT actually remove it from the image (it still lives in the lower read-only layer!).',
        why: 'Compose `profiles:` lets one `docker-compose.yml` spin up lean core deps by default and optional Grafana/Kafka UI only when requested.',
        where: ['OCI-compliant runtimes (Docker, containerd, Podman), large developer Compose files'],
        how: {
          intro: 'Mark optional debug UIs under a Compose profile:',
          file: 'compose-profiles.yml',
          lang: 'yaml',
          code: `services:
  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    profiles: ["debug"] # Runs ONLY with: docker compose --profile debug up
    ports: ["8090:8080"]`
        },
        conditions: {
          useWhen: ['Use multi-stage builds or `--secret` BuildKit mounts so secrets NEVER touch any layer'],
          avoidWhen: ['Never run `COPY secret.txt .` followed by `RUN rm secret.txt` — anyone can extract it from layer history!'],
          alternatives: 'Docker Compose `secrets:` mounting files strictly at runtime.'
        }
      },
      practice: {
        task: 'Add a `debug` profile with `kafka-ui` to ShopStream’s Stage 5 `docker-compose.yml` so normal runs stay lightweight.',
        solution: 'Start with `docker compose --profile debug up` whenever inspecting Kafka messages visually.'
      },
      projectLink: { stage: 5, text: 'Keep Stage 5 Compose fast by putting optional admin UIs behind `profiles: ["debug"]`.' },
      quiz: {
        question: 'If you `COPY creds.json` in one Dockerfile layer and `RUN rm creds.json` in the next layer, is the secret safely gone?',
        options: [
          'No — image layers are immutable; the file remains recoverable inside the earlier layer.',
          'Yes — `rm` erases all previous layers automatically.',
          'Only on Alpine images.'
        ],
        correctIndex: 0,
        explanation: 'Never put secrets into build layers; use runtime env/secret mounts or BuildKit `--mount=type=secret`.'
      }
    }
  ],
  kubernetes: [
    {
      id: 'k8s-storage-pv-pvc',
      title: 'Persistent Storage: PV, PVC, StorageClass & EBS CSI',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Connect stateful pods to durable cloud disks dynamically using `PersistentVolumeClaim` (PVC), `StorageClass`, and AWS EBS CSI driver (`gp3`).',
      animation: {
        mode: 'pipeline',
        title: 'Dynamic Volume Provisioning on AWS EKS',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'Pod Requests', sub: 'PVC (20Gi)' },
              { id: 's2', label: 'StorageClass', sub: 'ebs-gp3 (CSI)' },
              { id: 's3', label: 'AWS EBS Disk', sub: 'Created Auto' },
              { id: 's4', label: 'Mounted Path', sub: 'Survives Restart' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 3, label: 'Auto Provisioned' },
            caption: 'Step 1 — Developers declare a `PVC` ("I need 20Gi"). The `StorageClass` CSI driver provisions an encrypted AWS EBS `gp3` volume automatically!'
          }
        ]
      },
      pillars: {
        importance: 'Without PVCs, restarting a stateful pod (Prometheus, Grafana, Postgres, Kafka) wipes all stored data instantly.',
        why: 'Separates storage requests (`PVC`) from underlying cloud hardware (`StorageClass`).',
        where: ['AWS EBS CSI (`ReadWriteOnce`), AWS EFS CSI (`ReadWriteMany` shared across pods)'],
        how: {
          intro: 'Declare a dynamic 20Gi `gp3` volume claim:',
          file: 'pvc.yaml',
          lang: 'yaml',
          code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: prometheus-data
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: gp3
  resources:
    requests: { storage: 20Gi }`
        },
        conditions: {
          useWhen: ['Set `reclaimPolicy: Retain` on important data so deleting a PVC never silently destroys the cloud disk'],
          avoidWhen: ['Remember EBS volumes live in ONE single AZ — pods using them can only schedule in that same AZ!'],
          alternatives: 'AWS S3 for object storage, RDS/Aurora for managed Multi-AZ databases.'
        }
      },
      practice: {
        task: 'Match access modes: `ReadWriteOnce` vs `ReadWriteMany` to AWS EBS vs AWS EFS.',
        solution: 'EBS = `ReadWriteOnce` (1 node/AZ); EFS = `ReadWriteMany` (shared NFS across multiple nodes/AZs).'
      },
      projectLink: { stage: 6, text: 'Back Prometheus metrics storage with an encrypted `gp3` PVC in Stage 6.' },
      quiz: {
        question: 'Which `reclaimPolicy` protects important database/metric disks from being deleted immediately if someone deletes a PVC?',
        options: ['Retain', 'Delete', 'AutoPurge'],
        correctIndex: 0,
        explanation: '`Retain` keeps the underlying cloud volume intact for manual recovery or cleanup.'
      }
    }
  ],
  'cicd-jenkins': [
    {
      id: 'cicd-jenkins-arch',
      title: 'Jenkins Architecture: Controller, Agents, Jobs & Plugins',
      level: 'Basic' === 'Basic' ? 'Beginner' : 'Beginner',
      duration: '10 min',
      summary: 'Learn how Jenkins works from scratch: Controller orchestrates pipelines, Agents execute builds, Freestyle vs Declarative `Jenkinsfile` Pipelines.',
      animation: {
        mode: 'hub',
        title: 'Jenkins Controller Dispatching Builds to Specialized Agents',
        steps: [
          {
            center: { label: 'Controller', sub: 'UI · Schedule · Logs' },
            satellites: [
              { label: 'Agent: Java 21', sub: 'Maven Build/Test' },
              { label: 'Agent: Docker', sub: 'Build & Trivy Scan' },
              { label: 'Agent: Deploy', sub: 'Helm / kubectl' },
              { label: 'Plugin Store', sub: 'Git · Credentials' }
            ],
            active: [0, 1, 2],
            packetLabel: 'Never Build on Controller',
            caption: 'Step 1 — Keep the Jenkins Controller lightweight strictly for scheduling & UI; run ALL heavy compiles and Docker builds on isolated Agents.'
          }
        ]
      },
      pillars: {
        importance: 'Running builds directly on the Jenkins Controller starves the UI and exposes controller credentials to untrusted build scripts.',
        why: 'Declarative `Jenkinsfile` Pipelines live right inside Git alongside app code — versioned, reviewed, and reproducible (unlike old Freestyle UI clicks!).',
        where: ['Enterprise Java CI/CD environments running Jenkins LTS'],
        how: {
          intro: 'Minimal Declarative Pipeline skeleton (prefer over Freestyle UI jobs!):',
          file: 'Jenkinsfile.starter',
          lang: 'groovy',
          code: `pipeline {
  agent { label 'java21' }
  options { timeout(time: 15, unit: 'MINUTES'); disableConcurrentBuilds() }
  stages {
    stage('Build') { steps { sh 'mvn -B clean verify' } }
  }
}`
        },
        conditions: {
          useWhen: ['Always use Declarative `Jenkinsfile` + `timeout(...)` so hung builds never block agents forever'],
          avoidWhen: ['Avoid legacy click-configured Freestyle jobs (impossible to code-review or restore cleanly)'],
          alternatives: 'GitHub Actions / GitLab CI for lower server maintenance.'
        }
      },
      practice: {
        task: 'Add `options { timestamps(); buildDiscarder(logRotator(numToKeepStr: \'20\')) }` to keep Jenkins disk clean and logs timestamped.',
        solution: 'Automatically removes old build artifacts/logs so controller disk never fills to 100%.'
      },
      projectLink: { stage: 6, text: 'Stage 6 uses a clean Declarative `Jenkinsfile` with timeout & post blocks.' },
      quiz: {
        question: 'Why should production Jenkins setups avoid executing build steps directly on the Controller node?',
        options: [
          'Build scripts consume heavy CPU/RAM, can crash the UI, and gain access to sensitive controller credentials.',
          'Controllers cannot run shell commands.',
          'Agents disable Git checkout.'
        ],
        correctIndex: 0,
        explanation: 'Isolating builds on ephemeral agents protects both stability and security.'
      }
    },
    {
      id: 'cicd-jenkins-parallel-input',
      title: 'Jenkins Parallel Stages, Parameters, Stash & Approvals',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Cut pipeline time in half by running Unit Tests, Lint, and Security Scans in `parallel`, and add a manual `input` approval gate before prod.',
      animation: {
        mode: 'pipeline',
        title: 'Parallel CI Fan-Out -> Manual Prod Approval Gate',
        steps: [
          {
            nodes: [
              { id: 'b', label: 'Compile JAR', sub: '2 min' },
              { id: 'p', label: 'Parallel Checks', sub: 'Unit + Sonar + Trivy' },
              { id: 'ap', label: 'Manual Approval', sub: 'input gate' },
              { id: 'dp', label: 'Deploy Prod', sub: 'EKS Rollout' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: '2× Faster CI' },
            caption: 'Step 1 — Running independent checks in parallel shortens feedback loops from 12 minutes to 5 minutes.'
          }
        ]
      },
      pillars: {
        importance: 'Slow 30-minute sequential pipelines kill developer flow and tempt teams to skip checks.',
        why: 'Parameterized pipelines + `input` gates give safe manual sign-off for regulated production releases.',
        where: ['Enterprise Jenkins release pipelines deploying staging -> manual QA -> prod'],
        how: {
          intro: 'Run independent stages in parallel + guard prod deploy with `input`:',
          file: 'parallel-jenkins.groovy',
          lang: 'groovy',
          code: `stage('Quality Checks') {
  parallel {
    stage('Unit Tests') { steps { sh 'mvn test' } }
    stage('CVE Scan')   { steps { sh 'trivy fs .' } }
  }
}
stage('Approve Prod') {
  when { branch 'main' }
  steps { input message: 'Promote build to Production?' }
}`
        },
        conditions: {
          useWhen: ['Parallelize independent tests/scans; put `timeout` outside `input` so waiting never ties up an executor agent!'],
          avoidWhen: ['Set `agent none` on the `input` stage so an idle approval never locks a paid build pod'],
          alternatives: 'GitHub Environments with required reviewers.'
        }
      },
      practice: {
        task: 'Explain why placing `agent none` on a manual `input` stage saves Jenkins resources.',
        solution: 'While waiting hours for human approval, no build VM/pod stays locked idle.'
      },
      projectLink: { stage: 6, text: 'Parallelize ShopStream Maven tests and Trivy scans inside Stage 6 Jenkinsfile.' },
      quiz: {
        question: 'Which Jenkins Declarative block executes independent checks like tests and security scans simultaneously?',
        options: ['parallel { ... }', 'sequential { ... }', 'retry { ... }'],
        correctIndex: 0,
        explanation: 'Parallel branches cut total wall-clock CI duration dramatically.'
      }
    }
  ],
  aws: [
    {
      id: 'aws-ec2-asg-alb',
      title: 'EC2, EBS, Auto Scaling Groups & ALB vs NLB',
      level: 'Basic' === 'Basic' ? 'Beginner' : 'Beginner',
      duration: '11 min',
      summary: 'Master classic AWS compute essentials: right-sizing EC2 families (General/Compute/Graviton), EBS volumes, Auto Scaling Groups, and L7 ALB vs L4 NLB.',
      animation: {
        mode: 'compare',
        title: 'Application Load Balancer (L7 HTTP) vs Network Load Balancer (L4 TCP)',
        steps: [
          {
            leftTitle: 'ALB (Layer 7 HTTP/S)',
            leftItems: ['Path routing (/orders, /auth)', 'TLS termination & WAF', 'Default for REST & K8s Ingress'],
            rightTitle: 'NLB (Layer 4 TCP/UDP)',
            rightItems: ['Ultra-low microsecond latency', 'Static Elastic IPs', 'Millions RPS / gRPC / Kafka'],
            activeSide: 'both',
            metric: 'Pick Graviton ARM64 instances for ~20–30% savings',
            caption: 'Step 1 — Use ALB for HTTP path routing & WAF; use NLB when extreme L4 TCP speed or static IPs are required.'
          }
        ]
      },
      pillars: {
        importance: 'Even when using EKS or ECS, worker nodes underneath are EC2 + EBS behind ALB/NLB load balancers.',
        why: 'Auto Scaling Groups replace unhealthy nodes automatically and scale capacity with demand.',
        where: ['Every AWS web tier, Kubernetes ingress, database proxies, legacy Java VM hosting'],
        how: {
          intro: 'Quick EC2 instance family guide for Java engineers:',
          file: 'ec2-families.txt',
          lang: 'text',
          code: `m7g (Graviton ARM64) -> Balanced general purpose Spring Boot pods (~25% cheaper!)
c7g (Compute opt.)   -> CPU-heavy image/video encoding, high-RPS gateways
r7g (Memory opt.)    -> Redis, Kafka brokers, huge JVM heap caches
gp3 (EBS SSD)        -> Default encrypted SSD (independent IOPS & throughput)`
        },
        conditions: {
          useWhen: ['Use `ALB` for REST APIs; `gp3` instead of legacy `gp2` (20% cheaper & faster baseline!)'],
          avoidWhen: ['Never attach an EC2 instance directly to the internet without an ALB + Security Group'],
          alternatives: 'AWS Fargate (serverless containers with zero EC2 node patching!).'
        }
      },
      practice: {
        task: 'Pick the right load balancer for: (a) routing `/api/v1/orders` and `/api/v1/products` with AWS WAF, (b) ultra-low-latency private TCP service needing static IPs.',
        solution: '(a) ALB (Layer 7 HTTP), (b) NLB (Layer 4 TCP).'
      },
      projectLink: { stage: 6, text: 'Stage 6 places an AWS ALB in front of EKS Graviton worker nodes.' },
      quiz: {
        question: 'Which AWS Load Balancer supports HTTP path-based routing (`/orders` -> service A, `/products` -> service B) and AWS WAF?',
        options: ['Application Load Balancer (ALB — Layer 7)', 'Network Load Balancer (NLB — Layer 4)', 'S3 Static Bucket'],
        correctIndex: 0,
        explanation: 'ALB operates at Layer 7 HTTP/HTTPS, inspecting URL paths, headers, and hosts.'
      }
    },
    {
      id: 'aws-cloudwatch-waf-trail',
      title: 'CloudWatch, CloudTrail, AWS WAF & GuardDuty',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'See the difference between CloudWatch (app logs/metrics/alarms), CloudTrail (who changed AWS infra!), AWS WAF (block attacks), and GuardDuty.',
      animation: {
        mode: 'hub',
        title: 'AWS Observability & Security Monitoring Quartet',
        steps: [
          {
            center: { label: 'ShopStream AWS', sub: 'Production VPC' },
            satellites: [
              { label: 'CloudWatch', sub: 'App Logs & 5xx Alarms' },
              { label: 'CloudTrail', sub: 'Who Called AWS API?' },
              { label: 'AWS WAF', sub: 'Block Bots & SQLi' },
              { label: 'GuardDuty', sub: 'Threat Detection' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Detect Fast',
            caption: 'Step 1 — CloudWatch monitors app health; CloudTrail audits AWS API calls ("who opened port 22?"); WAF filters bad HTTP traffic at the edge.'
          }
        ]
      },
      pillars: {
        importance: 'Classic AWS certification + interview distinction: CloudWatch vs CloudTrail — plus WAF stops bot floods before they ever reach your Java pods.',
        why: 'Without log retention limits (`30–90 days`), CloudWatch Logs quietly becomes a surprising monthly bill item.',
        where: ['Every production AWS account running EKS, RDS, ALB, or Lambda'],
        how: {
          intro: 'Create a CloudWatch alarm alerting when ALB 5xx errors spike:',
          file: 'alb-5xx-alarm.tf',
          lang: 'hcl',
          code: `resource "aws_cloudwatch_metric_alarm" "high_5xx" {
  alarm_name          = "shopstream-alb-high-5xx"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HTTPCode_Target_5XX_Count"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 2
  threshold           = 10
  comparison_operator = "GreaterThanThreshold"
  alarm_actions       = [aws_sns_topic.oncall.arn]
}`
        },
        conditions: {
          useWhen: ['Set explicit CloudWatch Log retention (e.g. 30 days) on every log group and enable AWS Managed WAF rules on public ALBs'],
          avoidWhen: ['Never leave CloudTrail disabled — without it you have zero forensic record after a misconfiguration or breach'],
          alternatives: 'Grafana + Prometheus + Loki for open-source multi-cloud observability.'
        }
      },
      practice: {
        task: 'Identify which AWS service answers: (a) "Why did order-service CPU hit 95%?", (b) "Who deleted the staging RDS subnet?", (c) "Block SQLi bots hitting `/login`."',
        solution: '(a) CloudWatch, (b) CloudTrail, (c) AWS WAF.'
      },
      projectLink: { stage: 6, text: 'Protect Stage 6 ALB with AWS WAF and wire 5xx alarms to SNS.' },
      quiz: {
        question: 'Which AWS service records WHO deleted an S3 bucket or modified a Security Group via AWS Console/CLI/API?',
        options: ['AWS CloudTrail', 'Amazon CloudWatch Metrics', 'Amazon S3'],
        correctIndex: 0,
        explanation: 'CloudTrail audits AWS account API activity; CloudWatch collects metrics, logs, and alarms.'
      }
    }
  ]
};
