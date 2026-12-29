export const BACKEND_TRACKS = [
  {
    id: 'spring-boot',
    title: 'Spring Boot',
    shortTitle: 'Spring Boot',
    icon: '🌱',
    color: '#4ade80',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Go from raw Java to production web apps fast: IoC & Dependency Injection, Auto-Configuration, Layered Architecture, Spring Security + JWT, and Actuator.',
    topics: [
      {
        id: 'spring-ioc',
        title: 'IoC Container & Dependency Injection',
        level: 'Beginner',
        duration: '13 min',
        summary: 'Watch Spring Boot scan components, build beans inside the ApplicationContext, and automatically wire dependencies together.',
        animation: {
          mode: 'hub',
          title: 'Spring ApplicationContext Wiring Beans via Constructor Injection',
          steps: [
            {
              center: { label: 'IoC Container', sub: 'ApplicationContext', color: '#4ade80' },
              satellites: [
                { label: '@RestController', sub: 'OrderController', color: '#22d3ee' },
                { label: '@Service', sub: 'OrderService', color: '#6366f1' },
                { label: '@Repository', sub: 'OrderRepository', color: '#fbbf24' },
                { label: 'DataSource', sub: 'HikariCP Pool', color: '#a78bfa' }
              ],
              active: [0],
              caption: 'Step 1 — At startup, Spring scans your packages for @Component, @Service, @Repository, and @RestController classes.'
            },
            {
              active: [0, 4, 3],
              packetLabel: 'Wire DB',
              caption: 'Step 2 — Spring creates the HikariCP DataSource first and injects it into OrderRepository.'
            },
            {
              active: [0, 3, 2],
              packetLabel: 'Wire Repo',
              caption: 'Step 3 — OrderService receives OrderRepository via its constructor—no manual `new OrderRepository()` anywhere!'
            },
            {
              active: [0, 2, 1],
              packetLabel: 'Wire Ctrl',
              caption: 'Step 4 — OrderController receives OrderService and is ready to handle HTTP traffic. Easy to unit-test with mock objects!'
            }
          ]
        },
        pillars: {
          importance: 'Dependency Injection is the core reason Spring apps stay testable, modular, and clean as teams grow from 2 to 200 developers.',
          why: 'Without IoC, classes instantiate their own concrete dependencies with `new`, making it hard to swap databases, configure pools, or write unit tests with mocks.',
          where: [
            '90%+ of enterprise Java backend services & microservices',
            'Layered apps: Controller → Service → Repository',
            'Auto-wiring HTTP clients, Kafka templates, Redis caches, and Security filters'
          ],
          how: {
            intro: 'Always prefer **constructor injection** (immutable `final` fields, easy testing, fails fast if missing):',
            file: 'OrderService.java',
            lang: 'java',
            code: `@Service
public class OrderService {
  private final OrderRepository orderRepo;
  private final PaymentClient paymentClient;

  // Single constructor: Spring injects both beans automatically (no @Autowired needed!)
  public OrderService(OrderRepository orderRepo, PaymentClient paymentClient) {
    this.orderRepo = orderRepo;
    this.paymentClient = paymentClient;
  }

  public OrderEntity createOrder(CreateOrderRequest req) {
    var order = OrderEntity.pending(req.userId(), req.total());
    paymentClient.charge(order.getId(), req.total());
    return orderRepo.save(order);
  }
}`
          },
          conditions: {
            useWhen: [
              'Any service/controller needing collaborators, config properties, or transactional proxies',
              'Unit tests where you pass Mockito mocks directly into constructors'
            ],
            avoidWhen: [
              'Avoid field injection (`@Autowired private Repo repo;`) — hides dependencies and breaks immutability',
              'Avoid circular dependencies (A depends on B, B depends on A) — extract a shared service'
            ],
            alternatives: 'Micronaut or Quarkus (compile-time DI for faster startup & smaller memory footprint).'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 converts ShopStream’s manual Java wiring into a Spring Boot ApplicationContext.' },
        quiz: {
          question: 'Why is constructor injection preferred over field @Autowired injection in Spring Boot?',
          options: [
            'Dependencies can be final/immutable, are explicit, and work cleanly in plain JUnit tests without starting Spring.',
            'Field injection cannot inject @Repository classes.',
            'Constructor injection disables garbage collection for faster HTTP responses.'
          ],
          correctIndex: 0,
          explanation: 'Constructor injection makes required dependencies unmistakable, prevents partially initialized objects, and simplifies unit testing.'
        }
      },
      {
        id: 'spring-autoconfig',
        title: 'Auto-Configuration & Embedded Tomcat',
        level: 'Beginner',
        duration: '11 min',
        summary: 'See how a single @SpringBootApplication annotation turns a plain JAR into a production server with Jackson, Tomcat, Metrics, and JDBC pre-wired.',
        animation: {
          mode: 'pipeline',
          title: 'How Spring Boot Auto-Configuration Boots in Seconds',
          steps: [
            {
              nodes: [
                { id: 'a1', label: 'pom.xml', sub: 'Starters', color: '#fb923c' },
                { id: 'a2', label: 'ClassPath Scan', sub: '@Conditional', color: '#6366f1' },
                { id: 'a3', label: 'app.yml', sub: 'Overrides', color: '#22d3ee' },
                { id: 'a4', label: 'Tomcat :8080', sub: 'Embedded Server', color: '#4ade80' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 0, label: 'Starter JARs' },
              caption: 'Step 1 — You add spring-boot-starter-web and spring-boot-starter-data-jpa to pom.xml.'
            },
            {
              activeIndex: 1,
              packet: { from: 0, to: 1, label: 'Check JARs' },
              caption: 'Step 2 — @ConditionalOnClass checks what is on the classpath and auto-configures Jackson, Tomcat, and DataSource.'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'Bind Config' },
              caption: 'Step 3 — application.yml and environment variables override smart defaults (port, DB URL, pool size).'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Ready!' },
              caption: 'Step 4 — Embedded Tomcat listens on :8080 as a self-contained executable fat JAR—perfect for Docker!'
            }
          ]
        },
        pillars: {
          importance: 'Eliminates hundreds of lines of brittle XML configuration and deploys the exact same way on laptops, Docker, and Kubernetes.',
          why: 'Classic Spring required separate Tomcat installation, WAR files, and manual bean XML. Spring Boot applies "Convention over Configuration" so teams focus on business value.',
          where: [
            'Cloud-native microservices packaged as single executable JARs',
            'Rapid REST APIs, batch jobs, and Kafka consumers'
          ],
          how: {
            intro: 'Bootstrapping an entire REST server takes just 7 lines plus YAML config:',
            file: 'ShopStreamApplication.java',
            lang: 'java',
            code: `@SpringBootApplication
public class ShopStreamApplication {
  public static void main(String[] args) {
    SpringApplication.run(ShopStreamApplication.class, args);
  }
}

// application.yml
// server:
//   port: 8080
// spring:
//   threads:
//     virtual:
//       enabled: true
//   datasource:
//     url: jdbc:postgresql://localhost:5432/shopstream`
          },
          conditions: {
            useWhen: [
              'Building standalone Java web APIs, microservices, or worker services quickly'
            ],
            avoidWhen: [
              'Strict 10ms serverless cold-start limits on JVM (consider GraalVM Native or Go)'
            ],
            alternatives: 'Quarkus, Micronaut, Ktor (Kotlin).'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 creates shopstream-api.jar with embedded Tomcat and Actuator health checks.' },
        quiz: {
          question: 'What decides whether Spring Boot auto-configures a DataSource bean at startup?',
          options: [
            'Conditional annotations (like @ConditionalOnClass) detecting JDBC/starter JARs and configuration properties.',
            'Manual XML tags required inside web.xml.',
            'Downloading Tomcat plugins from the internet during every startup.'
          ],
          correctIndex: 0,
          explanation: 'Spring Boot evaluates @Conditional* rules against classpath dependencies and existing user beans.'
        }
      },
      {
        id: 'spring-security-jwt',
        title: 'Spring Security & Stateless JWT Auth',
        level: 'Intermediate',
        duration: '16 min',
        summary: 'Trace how a request gets authenticated once, receives a cryptographically signed JWT, and passes statelessly through every microservice filter chain.',
        animation: {
          mode: 'pipeline',
          title: 'Stateless JWT Authentication & Verification Flow',
          steps: [
            {
              nodes: [
                { id: 'u', label: 'Client App', sub: 'Browser/Mobile', color: '#22d3ee' },
                { id: 'auth', label: 'Auth Service', sub: 'BCrypt Check', color: '#fb923c' },
                { id: 'jwt', label: 'Signed JWT', sub: 'Header.Payload.Sig', color: '#fbbf24' },
                { id: 'sec', label: 'Security Filter', sub: 'Verify Sig', color: '#6366f1' },
                { id: 'api', label: 'Order API', sub: 'ROLE_USER', color: '#4ade80' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'POST /login' },
              caption: 'Step 1 — User sends email + password over HTTPS to the Auth endpoint.'
            },
            {
              activeIndex: 1,
              packet: { from: 1, to: 2, label: 'Issue Token' },
              caption: 'Step 2 — Auth verifies the BCrypt password hash and signs a short-lived JWT containing sub (userId), roles, and exp.'
            },
            {
              activeIndex: 3,
              packet: { from: 0, to: 3, label: 'Bearer <jwt>' },
              caption: 'Step 3 — Client sends Authorization: Bearer <jwt>. The SecurityFilterChain verifies the signature WITHOUT hitting the DB!'
            },
            {
              activeIndex: 4,
              packet: { from: 3, to: 4, label: 'Authorized ✓' },
              caption: 'Step 4 — SecurityContext is populated with user roles and the Order API executes safely. Any instance can verify the JWT!'
            }
          ]
        },
        pillars: {
          importance: 'One missing auth check exposes every customer’s orders. Stateless JWT lets you scale horizontally behind load balancers without sticky sessions.',
          why: 'Server-side HTTP sessions store state in RAM or Redis for every user. Signed JWTs encode trusted claims directly so any microservice verifies identity locally.',
          where: [
            'API Gateways & OAuth2 / OIDC Resource Servers (Keycloak, Auth0, AWS Cognito)',
            'Mobile apps and SPAs talking to distributed Java microservices'
          ],
          how: {
            intro: 'Lock down routes by default and allow only explicit public paths:',
            file: 'SecurityConfig.java',
            lang: 'java',
            code: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
  return http
    .csrf(csrf -> csrf.disable()) // Safe for stateless Bearer JWT APIs
    .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
      .requestMatchers("/api/v1/auth/**", "/actuator/health").permitAll()
      .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
      .anyRequest().authenticated()
    )
    .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
    .build();
}`
          },
          conditions: {
            useWhen: [
              'Stateless REST APIs and microservices scaling behind load balancers',
              'Short-lived access tokens (5–15 min) paired with rotated refresh tokens'
            ],
            avoidWhen: [
              'Never put passwords or secrets inside a JWT payload — Base64 is readable by ANYONE, only signed!',
              'Need instant forced logout everywhere? Combine short expiry with a Redis revocation list or opaque sessions.'
            ],
            alternatives: 'Opaque Reference Tokens backed by Redis, Server-side sessions with HttpOnly cookies.'
          }
        },
        projectLink: { stage: 3, text: 'Stage 3 protects ShopStream checkout & admin routes with Spring Security OAuth2 JWT.' },
        quiz: {
          question: 'Can a user read the claims inside a standard signed JWT (JWS) without knowing the secret key?',
          options: [
            'Yes — the payload is only Base64URL-encoded, NOT encrypted. The signature only prevents tampering.',
            'No — JWTs are fully encrypted with AES-256 by default.',
            'Only admins can decode Base64 strings.'
          ],
          correctIndex: 0,
          explanation: 'Standard JWS JWTs provide integrity (tamper detection), not confidentiality. Never store sensitive secrets in JWT claims.'
        }
      },
      {
        id: 'spring-actuator',
        title: 'Actuator, Health Probes & Observability',
        level: 'Intermediate',
        duration: '10 min',
        summary: 'Expose live readiness/liveness probes, JVM memory stats, and Prometheus metrics so Kubernetes and CloudWatch know when your app is healthy.',
        animation: {
          mode: 'hub',
          title: 'Observability Trio: Metrics, Health Probes & Traces',
          steps: [
            {
              center: { label: 'Spring Boot', sub: 'Actuator + Micrometer', color: '#4ade80' },
              satellites: [
                { label: '/health/liveness', sub: 'K8s Restart?', color: '#22d3ee' },
                { label: '/health/readiness', sub: 'Traffic Ready?', color: '#fbbf24' },
                { label: '/prometheus', sub: 'Metrics Scrape', color: '#6366f1' },
                { label: 'OpenTelemetry', sub: 'Trace IDs', color: '#a78bfa' }
              ],
              active: [0, 1, 2],
              packetLabel: 'UP',
              caption: 'Step 1 — Liveness tells Kubernetes if the JVM is alive; Readiness pauses incoming traffic if the DB connection drops!'
            },
            {
              active: [0, 3, 4],
              packetLabel: 'p99 + Trace',
              caption: 'Step 2 — Micrometer exports p95/p99 latency, GC pauses, and error rates while OpenTelemetry traces requests across services.'
            }
          ]
        },
        pillars: {
          importance: 'You cannot fix what you cannot see. Production debugging depends on metrics, structured logs, health probes, and distributed traces.',
          why: 'Without readiness probes, Kubernetes sends real user traffic to a pod whose database pool hasn’t connected yet, causing 500 errors during deploys.',
          where: [
            'Kubernetes livenessProbe & readinessProbe endpoints',
            'Grafana + Prometheus dashboards & AWS CloudWatch alerts'
          ],
          how: {
            intro: 'Enable Kubernetes probes and Prometheus metrics with zero Java code:',
            file: 'application.yml',
            lang: 'yaml',
            code: `management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  endpoint:
    health:
      probes:
        enabled: true   # Exposes /actuator/health/liveness & /readiness
  metrics:
    tags:
      application: shopstream-order-service`
          },
          conditions: {
            useWhen: ['Every single production Spring Boot service — non-negotiable!'],
            avoidWhen: ['Never expose `/actuator/env`, `/heapdump`, or `/beans` on the public internet without auth!'],
            alternatives: 'Dropwizard Metrics, native OpenTelemetry Java Agent.'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 wires Actuator readiness/liveness probes directly into Kubernetes Deployment YAML.' },
        quiz: {
          question: 'What happens when a Kubernetes pod’s readiness probe fails (while liveness still passes)?',
          options: [
            'Kubernetes removes the pod from Service load-balancing until it recovers, without killing it.',
            'Kubernetes deletes the entire namespace.',
            'Kubernetes ignores readiness probes in production.'
          ],
          correctIndex: 0,
          explanation: 'Readiness controls traffic routing; liveness controls container restarts.'
        }
      }
    ]
  },
  {
    id: 'rest-api',
    title: 'REST API Design',
    shortTitle: 'REST API',
    icon: '🔌',
    color: '#38bdf8',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Design clean, predictable, rock-solid HTTP APIs: REST resources & idempotency, status codes, DTO validation, global error handling, pagination, and OpenAPI docs.',
    topics: [
      {
        id: 'rest-lifecycle',
        title: 'HTTP Lifecycle, Methods & Idempotency',
        level: 'Beginner',
        duration: '12 min',
        summary: 'Understand why GET/PUT/DELETE are safe to retry while blind POST requests can double-charge customers unless you add an Idempotency-Key.',
        animation: {
          mode: 'pipeline',
          title: 'HTTP Request → Spring Controller → JSON Response',
          steps: [
            {
              nodes: [
                { id: 'c', label: 'Client', sub: 'POST /orders', color: '#38bdf8' },
                { id: 'h', label: 'Headers + Key', sub: 'Idempotency-Key', color: '#fbbf24' },
                { id: 'd', label: 'DTO + @Valid', sub: 'Validation', color: '#6366f1' },
                { id: 's', label: 'Service', sub: 'Business Logic', color: '#a78bfa' },
                { id: 'r', label: '201 Created', sub: 'JSON + Location', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'JSON Body' },
              caption: 'Step 1 — Client sends POST /api/v1/orders with a unique Idempotency-Key header so network retries never double-charge.'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'Deserialize' },
              caption: 'Step 2 — Jackson parses JSON into a CreateOrderRequest record and Bean Validation rejects negative qty with HTTP 400.'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Execute' },
              caption: 'Step 3 — Service layer checks inventory, persists order, and checks if the Idempotency-Key was already processed.'
            },
            {
              activeIndex: 4,
              packet: { from: 3, to: 4, label: '201 + JSON' },
              caption: 'Step 4 — Return semantic 201 Created with Location: /api/v1/orders/901 and clean OrderResponse DTO.'
            }
          ]
        },
        pillars: {
          importance: 'A well-designed REST API is a contract clients can trust for years — predictable nouns, proper status codes, and safe retry behavior.',
          why: 'In distributed networks, responses get lost. If a client retries a POST without idempotency, customers get charged twice.',
          where: [
            'Public SaaS APIs (Stripe, GitHub, Shopify)',
            'Frontend-to-backend communication for web and mobile apps'
          ],
          how: {
            intro: 'Clean noun-based REST controller with Bean Validation and proper HTTP status codes:',
            file: 'OrderController.java',
            lang: 'java',
            code: `@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
  private final OrderService service;

  public OrderController(OrderService service) { this.service = service; }

  @PostMapping
  public ResponseEntity<OrderResponse> create(
      @RequestHeader("Idempotency-Key") String idempotencyKey,
      @Valid @RequestBody CreateOrderRequest req) {
    var created = service.createOrder(req, idempotencyKey);
    return ResponseEntity
      .created(URI.create("/api/v1/orders/" + created.id()))
      .body(created);
  }

  @GetMapping("/{id}")
  public OrderResponse getById(@PathVariable Long id) {
    return service.findById(id); // Throws OrderNotFoundException -> 404 via Advice
  }
}`
          },
          conditions: {
            useWhen: [
              'Standard CRUD APIs, public web APIs, and resource-oriented backends'
            ],
            avoidWhen: [
              'Ultra-low-latency internal binary RPC between microservices (consider gRPC)',
              'Clients needing wildly custom nested field shapes per screen (consider GraphQL)'
            ],
            alternatives: 'gRPC (Protobuf), GraphQL, WebSockets / Server-Sent Events for live push.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 exposes /api/v1/products and /api/v1/orders with Idempotency-Key support.' },
        quiz: {
          question: 'Which HTTP status code should you return when a POST successfully creates a brand-new order resource?',
          options: ['201 Created (with Location header)', '204 No Content', '409 Conflict'],
          correctIndex: 0,
          explanation: '201 Created semantically confirms a new resource was created and optionally points clients to its URL.'
        }
      },
      {
        id: 'rest-errors-dto',
        title: 'DTOs, Validation & RFC 9457 Error Handling',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Never leak database entities or stack traces! Standardize API errors with @RestControllerAdvice and ProblemDetail.',
        animation: {
          mode: 'compare',
          title: 'Returning Raw Entity vs Clean DTO + ProblemDetail',
          steps: [
            {
              leftTitle: 'Raw Entity (Unsafe!)',
              leftItems: ['Leaks passwordHash & internal flags', 'Stack traces shown to users', 'DB change breaks mobile app'],
              rightTitle: 'DTO + @RestControllerAdvice',
              rightItems: ['Strict public contract', 'Clean 400/404 ProblemDetail JSON', 'DB refactors stay hidden'],
              activeSide: 'right',
              metric: 'Security + Backwards Compatibility',
              caption: 'Step 1 — Decoupling DB entities from API DTOs protects sensitive fields and prevents breaking clients when columns rename.'
            }
          ]
        },
        pillars: {
          importance: 'Consistent errors save frontend and mobile teams hours of guesswork and prevent accidental exposure of internal data.',
          why: 'Without centralized exception handling, every controller duplicates try/catch blocks and returns inconsistent JSON shapes.',
          where: ['Every Spring Boot REST service exposing JSON endpoints'],
          how: {
            intro: 'Spring Boot 3 includes built-in RFC 9457 `ProblemDetail` responses:',
            file: 'GlobalExceptionHandler.java',
            lang: 'java',
            code: `@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(OrderNotFoundException.class)
  public ProblemDetail handleNotFound(OrderNotFoundException ex) {
    var problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    problem.setTitle("Order Not Found");
    return problem;
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
    var problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    problem.setTitle("Validation Failed");
    return problem;
  }
}`
          },
          conditions: {
            useWhen: ['Every single API endpoint accepting user input or returning domain objects'],
            avoidWhen: ['Never serialize JPA @Entity objects directly in HTTP responses!'],
            alternatives: 'MapStruct for zero-reflection compile-time Entity ↔ DTO mapping.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 uses Java records as DTOs and GlobalExceptionHandler for consistent API errors.' },
        quiz: {
          question: 'Why should REST APIs return DTOs instead of JPA @Entity classes directly?',
          options: [
            'To avoid leaking sensitive fields, lazy-loading bugs, and breaking API clients when DB schema changes.',
            'Spring Boot cannot serialize JPA entities to JSON at all.',
            'DTOs automatically encrypt HTTP traffic without HTTPS.'
          ],
          correctIndex: 0,
          explanation: 'DTOs establish a stable, explicit API contract independent from internal database tables.'
        }
      },
      {
        id: 'rest-pagination',
        title: 'Pagination, Filtering & Cursor Scaling',
        level: 'Intermediate',
        duration: '11 min',
        summary: 'Protect your JVM heap from OutOfMemoryErrors by never returning unbounded lists — compare Offset vs Cursor pagination.',
        animation: {
          mode: 'compare',
          title: 'Offset Pagination vs Keyset (Cursor) Pagination',
          steps: [
            {
              leftTitle: 'OFFSET 100000 LIMIT 20',
              leftItems: ['DB scans & discards 100k rows', 'Gets slower on deep pages', 'Duplicate rows if new inserts occur'],
              rightTitle: 'Cursor: WHERE id < 5042 LIMIT 20',
              rightItems: ['Jumps straight via B-Tree index', 'Flat ~2ms on page 5,000!', 'Zero duplicates in infinite scroll'],
              activeSide: 'right',
              metric: 'Constant speed even at millions of rows',
              caption: 'Step 1 — Deep OFFSET forces PostgreSQL to throw away thousands of rows. Cursor pagination uses indexed comparison for instant pages!'
            }
          ]
        },
        pillars: {
          importance: 'Returning 200,000 rows in one GET request crashes both the database and your JVM heap.',
          why: 'Bounded responses keep latency predictable, protect mobile data plans, and keep database CPU low.',
          where: ['Order history tables, product catalogs, infinite social feeds'],
          how: {
            intro: 'Cap page size safely in Spring Data controllers:',
            file: 'ProductPaging.java',
            lang: 'java',
            code: `@GetMapping("/api/v1/products")
public Page<ProductDto> listProducts(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "20") int size) {
  int safeSize = Math.min(size, 100); // Never allow size=1000000!
  var pageable = PageRequest.of(page, safeSize, Sort.by("createdAt").descending());
  return productRepo.findAll(pageable).map(ProductDto::from);
}`
          },
          conditions: {
            useWhen: [
              'Offset: admin tables needing "Jump to page 7" on modest row counts',
              'Cursor/Keyset: massive tables, activity feeds, and mobile infinite scroll'
            ],
            avoidWhen: ['Never ship `findAll()` directly on a growing table!'],
            alternatives: 'Export large reports asynchronously to S3 as CSV/Parquet.'
          }
        },
        projectLink: { stage: 2, text: 'Stage 2 enforces capped pagination on GET /api/v1/products and GET /api/v1/orders.' },
        quiz: {
          question: 'Why does keyset (cursor) pagination stay fast on deep pages compared to OFFSET?',
          options: [
            'It seeks directly using an indexed WHERE id < lastSeenId instead of scanning and discarding earlier rows.',
            'It disables SQL sorting.',
            'It caches the entire database inside the browser.'
          ],
          correctIndex: 0,
          explanation: 'Keyset pagination lets the B-Tree index jump directly to the next slice in O(log n) time.'
        }
      }
    ]
  },
  {
    id: 'microservices',
    title: 'Microservices Architecture',
    shortTitle: 'Microservices',
    icon: '🕸️',
    color: '#a78bfa',
    phase: 'Phase 3 · Distributed Systems',
    phaseNum: 3,
    description:
      'Learn WHEN to split a monolith, how API Gateways route traffic, how Circuit Breakers stop cascading failures, and how the Saga Pattern manages distributed transactions.',
    topics: [
      {
        id: 'ms-monolith-vs-micro',
        title: 'Monolith vs Microservices (When to Split)',
        level: 'Intermediate',
        duration: '13 min',
        summary: 'Avoid premature microservices pain! Compare a clean Modular Monolith against independently deployable microservices.',
        animation: {
          mode: 'compare',
          title: 'Modular Monolith vs Microservices Architecture',
          steps: [
            {
              leftTitle: 'Modular Monolith (1 Deploy)',
              leftItems: ['Simple ACID DB transactions', 'Zero network hop latency', 'Easy local debugging'],
              rightTitle: 'Microservices (Many Deploys)',
              rightItems: ['Independent scaling per svc', 'Team autonomy & isolated faults', 'Needs Gateway, Tracing, Kafka'],
              activeSide: 'both',
              metric: 'Start Modular Monolith → Split where scaling/team friction hurts',
              caption: 'Step 1 — Small teams move 3× faster in a Modular Monolith. Split into microservices when independent deployment or scaling truly pays off.'
            },
            {
              leftItems: ['Whole app redeploys together', 'Hard to scale just 1 hot module'],
              rightItems: ['Flash sale? Scale Order svc only!', 'Payment crash won’t kill Catalog'],
              activeSide: 'right',
              metric: 'Rule: Each microservice OWNS its own database!',
              caption: 'Step 2 — A real microservice owns its private schema. Never share one database across microservices or you build a "distributed monolith".'
            }
          ]
        },
        pillars: {
          importance: 'Most failed architectures either split too early (crushed by ops overhead) or share databases (tight coupling + slow deploys).',
          why: 'Microservices trade code complexity for operational complexity so large organizations can deploy and scale independent domains without stepping on each other.',
          where: ['Netflix, Amazon, Uber, Stripe — hundreds of teams owning distinct domains'],
          how: {
            intro: 'Define crisp bounded-context boundaries before splitting code:',
            file: 'shopstream-domains.txt',
            lang: 'text',
            code: `ShopStream Bounded Contexts:
├── api-gateway       (Routing, JWT auth, Rate limiting)
├── product-service   (Own DB: product_db + Redis cache)
├── order-service     (Own DB: order_db + Kafka producer)
├── payment-service   (Own DB: payment_db + Stripe adapter)
└── notify-service    (Kafka consumer -> Email / SMS / Push)`
          },
          conditions: {
            useWhen: [
              'Multiple independent teams colliding on one release train',
              'Drastically different scaling needs (e.g., Search reads 100× more than Checkout)'
            ],
            avoidWhen: [
              'Early startup or small team (1–5 devs) — start with a Modular Monolith!',
              'Tightly coupled CRUD tables that always join together'
            ],
            alternatives: 'Modular Monolith with Spring Modulith enforcing package boundaries.'
          }
        },
        projectLink: { stage: 3, text: 'Stage 3 splits ShopStream cleanly into Product, Order, Payment, and API Gateway services.' },
        quiz: {
          question: 'What is the biggest anti-pattern that creates a "Distributed Monolith"?',
          options: [
            'Multiple microservices reading and writing the exact same shared database tables.',
            'Using Docker containers for each service.',
            'Giving each microservice its own Git folder.'
          ],
          correctIndex: 0,
          explanation: 'A shared database couples schemas and deployments together, defeating microservice independence.'
        }
      },
      {
        id: 'ms-circuit-breaker',
        title: 'API Gateway & Circuit Breaker (Resilience4j)',
        level: 'Intermediate',
        duration: '14 min',
        summary: 'Watch a Circuit Breaker trip from CLOSED → OPEN → HALF-OPEN so one slow Payment Service never drags down the entire store.',
        animation: {
          mode: 'pipeline',
          title: 'Resilience4j Circuit Breaker State Machine',
          steps: [
            {
              nodes: [
                { id: 'c1', label: 'CLOSED', sub: 'Normal Traffic', color: '#34d399' },
                { id: 'c2', label: 'Failure > 50%', sub: 'Timeouts Spike', color: '#fb923c' },
                { id: 'c3', label: 'OPEN', sub: 'Fail Fast + Fallback', color: '#fb7185' },
                { id: 'c4', label: 'HALF-OPEN', sub: 'Probe 3 Calls', color: '#fbbf24' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 0, label: '200 OK' },
              caption: 'Step 1 — CLOSED: Requests flow normally to Payment Service while Resilience4j tracks error rate in a sliding window.'
            },
            {
              activeIndex: 1,
              packet: { from: 0, to: 1, label: '503 Timeout!' },
              caption: 'Step 2 — Payment Service hangs! Without a breaker, Tomcat threads fill up and crash Order Service too (cascading failure).'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'Trip OPEN!' },
              caption: 'Step 3 — Error threshold crossed! Circuit trips OPEN: calls fail instantly in 1ms with a safe fallback ("Payment queued for retry").'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Test Recovery' },
              caption: 'Step 4 — After wait duration (e.g., 30s), HALF-OPEN lets a few probe calls through. If healthy, it closes automatically!'
            }
          ]
        },
        pillars: {
          importance: 'In distributed systems, downstream services WILL fail or slow down. Circuit breakers isolate faults so partial outages never become total outages.',
          why: 'Waiting 30 seconds for a dead service exhausts thread pools upstream within seconds.',
          where: ['Spring Cloud Gateway + Resilience4j around every synchronous REST call'],
          how: {
            intro: 'Wrap risky external HTTP calls with `@CircuitBreaker` + fallback method:',
            file: 'PaymentClient.java',
            lang: 'java',
            code: `@Service
public class PaymentClient {
  @CircuitBreaker(name = "paymentSvc", fallbackMethod = "paymentFallback")
  @Retry(name = "paymentSvc")
  public PaymentResult charge(String orderId, BigDecimal amount) {
    return restClient.post().uri("/payments")
      .body(new ChargeReq(orderId, amount))
      .retrieve().body(PaymentResult.class);
  }

  public PaymentResult paymentFallback(String orderId, BigDecimal amount, Throwable ex) {
    // Graceful degradation instead of crashing checkout!
    return PaymentResult.pendingReview(orderId, "Gateway temporarily unavailable");
  }
}`
          },
          conditions: {
            useWhen: ['Every synchronous network call between microservices or third-party APIs'],
            avoidWhen: ['Do NOT blindly retry non-idempotent POST requests without an Idempotency-Key!'],
            alternatives: 'Async messaging via Kafka (naturally decouples availability).'
          }
        },
        projectLink: { stage: 3, text: 'Stage 3 adds Resilience4j Circuit Breakers + API Gateway rate limiting to ShopStream.' },
        quiz: {
          question: 'What does a Circuit Breaker do while it is in the OPEN state?',
          options: [
            'Short-circuits calls immediately (returning a fallback or fast error) without hammering the struggling service.',
            'Sends 10× more retries to wake the service up.',
            'Shuts down the JVM process completely.'
          ],
          correctIndex: 0,
          explanation: 'Failing fast frees upstream threads and gives the struggling downstream service breathing room to recover.'
        }
      },
      {
        id: 'ms-saga',
        title: 'Saga Pattern & Compensating Transactions',
        level: 'Advanced',
        duration: '16 min',
        summary: 'Coordinate multi-service workflows (Order → Inventory → Payment) without distributed locks — and undo completed steps cleanly if one fails.',
        animation: {
          mode: 'pipeline',
          title: 'Choreography Saga: Happy Path vs Compensation Rollback',
          steps: [
            {
              nodes: [
                { id: 'sg1', label: 'Order Svc', sub: 'PENDING', color: '#6366f1' },
                { id: 'sg2', label: 'Inventory', sub: 'Reserve Stock', color: '#22d3ee' },
                { id: 'sg3', label: 'Payment', sub: 'Charge Card', color: '#fb7185' },
                { id: 'sg4', label: 'Compensate', sub: 'Release Stock!', color: '#fbbf24' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'OrderCreated' },
              caption: 'Step 1 — Order Service saves order as PENDING and emits OrderCreated event via Kafka.'
            },
            {
              activeIndex: 1,
              packet: { from: 1, to: 2, label: 'StockReserved' },
              caption: 'Step 2 — Inventory reserves 1 item in its own DB and emits StockReserved.'
            },
            {
              activeIndex: 2,
              packet: { from: 2, to: 3, label: 'PaymentFailed!' },
              caption: 'Step 3 — Payment declines (insufficient funds)! Because services have separate DBs, a single SQL ROLLBACK is impossible.'
            },
            {
              activeIndex: 3,
              packet: { from: 3, to: 0, label: 'Cancel + Restock' },
              caption: 'Step 4 — Compensating events undo prior steps: Inventory releases the reserved stock and Order updates status to CANCELLED.'
            }
          ]
        },
        pillars: {
          importance: 'Microservices cannot share ACID transactions across databases. Sagas keep business data eventually consistent across failures.',
          why: 'Two-phase commit (2PC) locks databases across networks and destroys scalability. Sagas chain local transactions with compensating undo actions.',
          where: ['E-commerce checkout, flight+hotel booking, banking cross-ledger workflows'],
          how: {
            intro: 'Pair Sagas with the **Transactional Outbox Pattern** so DB writes and Kafka events never drift apart:',
            file: 'OrderOutboxService.java',
            lang: 'java',
            code: `@Transactional
public void placeOrder(CreateOrderRequest req) {
  OrderEntity order = orderRepo.save(OrderEntity.pending(req));
  // Save event in same local DB transaction as the order!
  outboxRepo.save(OutboxEvent.of("OrderCreated", order.getId(), toJson(order)));
  // A relay worker (or Debezium CDC) reliably publishes outbox rows to Kafka.
}`
          },
          conditions: {
            useWhen: ['Multi-step business flows spanning 2+ microservices with separate databases'],
            avoidWhen: ['Single-database apps — just use normal ACID @Transactional!'],
            alternatives: 'Orchestration Saga with Temporal.io or Camunda when workflows have 6+ complex steps.'
          }
        },
        projectLink: { stage: 4, text: 'Stage 4 implements an event-driven Saga across Order, Inventory, and Payment with Kafka.' },
        quiz: {
          question: 'How does the Saga pattern "roll back" an already-committed Inventory reservation when Payment fails?',
          options: [
            'By executing a compensating transaction/event that explicitly releases the reserved stock.',
            'By holding an open SQL transaction across all three microservices for 10 seconds.',
            'By restoring the entire database from last night’s backup.'
          ],
          correctIndex: 0,
          explanation: 'Each step commits locally; failure triggers compensating actions in reverse to restore business consistency.'
        }
      }
    ]
  },
  {
    id: 'kafka',
    title: 'Apache Kafka',
    shortTitle: 'Kafka',
    icon: '⚡',
    color: '#fbbf24',
    phase: 'Phase 3 · Distributed Systems',
    phaseNum: 3,
    description:
      'Master event-driven streaming: Topics, Partitions, Offsets, Consumer Groups, ordering guarantees, Dead Letter Queues, and massive parallel throughput.',
    topics: [
      {
        id: 'kafka-partitions',
        title: 'Topics, Partitions, Offsets & Consumer Groups',
        level: 'Intermediate',
        duration: '15 min',
        summary: 'Watch producers route keyed Order events into parallel Kafka partitions so a Consumer Group scales smoothly without losing ordering.',
        animation: {
          mode: 'kafka',
          title: 'Kafka Topic (order-events) with 3 Partitions & Consumer Group',
          steps: [
            {
              caption: 'Step 1 — Topic `order-events` is split into 3 append-only Partition logs (P0, P1, P2). Each message gets a permanent sequential Offset.',
              partitions: [
                { id: 'P0', msgs: ['#0 o1', '#1 o4'], offset: 1 },
                { id: 'P1', msgs: ['#0 o2', '#1 o5'], offset: 1 },
                { id: 'P2', msgs: ['#0 o3'], offset: 0 }
              ],
              consumers: ['Consumer A → P0', 'Consumer B → P1', 'Consumer C → P2'],
              activePart: 0
            },
            {
              caption: 'Step 2 — Producer uses key=orderId so all events for Order #1 (CREATED, PAID, SHIPPED) ALWAYS land in P0 — strict ordering per order!',
              partitions: [
                { id: 'P0', msgs: ['#0 o1', '#1 o4', '#2 o1✓'], offset: 2 },
                { id: 'P1', msgs: ['#0 o2', '#1 o5'], offset: 1 },
                { id: 'P2', msgs: ['#0 o3'], offset: 0 }
              ],
              consumers: ['Consumer A → P0', 'Consumer B → P1', 'Consumer C → P2'],
              activePart: 0,
              incoming: 'key="o1" → P0'
            },
            {
              caption: 'Step 3 — Scale out! Consumer Group `notify-svc` runs 3 instances: each reads 1 partition independently. Adding a 4th consumer leaves 1 idle!',
              partitions: [
                { id: 'P0', msgs: ['#0 o1', '#1 o4', '#2 o1✓'], offset: 2 },
                { id: 'P1', msgs: ['#0 o2', '#1 o5', '#2 o8'], offset: 2 },
                { id: 'P2', msgs: ['#0 o3', '#1 o9'], offset: 1 }
              ],
              consumers: ['Consumer A → P0', 'Consumer B → P1', 'Consumer C → P2'],
              activePart: 1,
              incoming: '3× Parallel Read!'
            },
            {
              caption: 'Step 4 — Unlike traditional queues, Kafka RETAINS messages! A brand-new Analytics group can read from offset 0 and replay all history.',
              partitions: [
                { id: 'P0', msgs: ['#0 o1', '#1 o4', '#2 o1✓'], offset: 0 },
                { id: 'P1', msgs: ['#0 o2', '#1 o5', '#2 o8'], offset: 0 },
                { id: 'P2', msgs: ['#0 o3', '#1 o9'], offset: 0 }
              ],
              consumers: ['Analytics Group: Replay Offset 0!'],
              activePart: 2,
              incoming: 'Durable Event Log'
            }
          ]
        },
        pillars: {
          importance: 'Kafka decouples producers from slow consumers, absorbs massive traffic spikes (Black Friday!), and lets multiple services react to the same event independently.',
          why: 'Synchronous REST chains break when the Email or Analytics service goes down. Publishing an event to Kafka returns in ~2ms while downstream services consume at their own pace.',
          where: [
            'Real-time order processing, fraud pipelines, clickstream analytics',
            'Audit logs and event replay across LinkedIn, Uber, Netflix, banks'
          ],
          how: {
            intro: 'Send keyed events with `KafkaTemplate` and consume with `@KafkaListener` in Spring Boot:',
            file: 'OrderEventFlow.java',
            lang: 'java',
            code: `// Producer: key = orderId guarantees strict ordering for that order
@Service
public class OrderEventProducer {
  private final KafkaTemplate<String, OrderEvent> kafka;
  public OrderEventProducer(KafkaTemplate<String, OrderEvent> kafka) { this.kafka = kafka; }

  public void publish(OrderEvent event) {
    kafka.send("order-events", event.orderId(), event);
  }
}

// Consumer: multiple groups (notify-svc, analytics-svc) each get every event!
@Service
public class NotificationListener {
  @KafkaListener(topics = "order-events", groupId = "notify-svc")
  public void onOrder(OrderEvent event) {
    System.out.println("Sending email for order " + event.orderId() + " -> " + event.status());
  }
}`
          },
          conditions: {
            useWhen: [
              'High-throughput event streaming, fan-out to multiple independent consumers',
              'Need message durability and historical replay from offset 0',
              'Decoupling checkout latency from slow notifications/analytics'
            ],
            avoidWhen: [
              'Simple synchronous request/reply where user needs an immediate answer (use REST/gRPC)',
              'Tiny low-volume apps where AWS SQS or RabbitMQ is far simpler to operate!'
            ],
            alternatives: 'RabbitMQ (complex routing queues), AWS SQS + SNS (zero-ops managed queues).'
          }
        },
        projectLink: { stage: 4, text: 'Stage 4 wires Order Service → Kafka (`order-events`) → Notification & Analytics consumers.' },
        quiz: {
          question: 'A Kafka topic has 4 partitions. You start 6 consumer instances in the SAME consumer group. How many actively read messages?',
          options: [
            '4 consumers read (1 per partition) and 2 sit idle as hot standbys.',
            'All 6 share the 4 partitions equally.',
            'Kafka crashes with a rebalance fatal error.'
          ],
          correctIndex: 0,
          explanation: 'Within a single consumer group, each partition can be assigned to at most one consumer at a time to preserve ordering.'
        }
      },
      {
        id: 'kafka-dlq',
        title: 'Reliability, Idempotency & Dead Letter Topics',
        level: 'Advanced',
        duration: '13 min',
        summary: 'Handle poison-pill messages gracefully with retries, exponential backoff, idempotent consumers, and Dead Letter Topics (DLT).',
        animation: {
          mode: 'pipeline',
          title: 'Kafka Retry + Dead Letter Topic (DLT) Safety Net',
          steps: [
            {
              nodes: [
                { id: 'k1', label: 'order-events', sub: 'Main Topic', color: '#fbbf24' },
                { id: 'k2', label: 'Consumer', sub: 'Try Processing', color: '#6366f1' },
                { id: 'k3', label: 'Retry Backoff', sub: '1s → 5s → 15s', color: '#fb923c' },
                { id: 'k4', label: 'order-events.DLT', sub: 'Inspect & Replay', color: '#fb7185' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'Bad JSON!' },
              caption: 'Step 1 — A corrupted message arrives. If you retry infinitely on the main partition, EVERY healthy order behind it stalls!'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'Attempt 1..3' },
              caption: 'Step 2 — Transient glitches (brief network blip) succeed automatically after exponential backoff retries.'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'Route to DLT' },
              caption: 'Step 3 — After max retries, route the poison message to `order-events.DLT` and commit offset so healthy orders keep flowing!'
            }
          ]
        },
        pillars: {
          importance: 'Kafka delivers messages **at-least-once** by default — meaning duplicates and malformed payloads WILL happen in production.',
          why: 'Without idempotency, retries send duplicate emails or double-charge wallets. Without DLTs, one bad event freezes a whole partition.',
          where: ['Every production Spring Kafka consumer pipeline'],
          how: {
            intro: 'Enable automatic non-blocking retries + Dead Letter Topic with one annotation:',
            file: 'ResilientOrderConsumer.java',
            lang: 'java',
            code: `@RetryableTopic(
  attempts = "4",
  backoff = @Backoff(delay = 1000, multiplier = 2.0),
  dltTopicSuffix = ".DLT"
)
@KafkaListener(topics = "order-events", groupId = "payment-svc")
public void processOrder(OrderEvent event) {
  // Always check processed_events table for idempotency!
  if (processedRepo.existsById(event.eventId())) return;
  paymentService.handle(event);
  processedRepo.save(new ProcessedEvent(event.eventId()));
}`
          },
          conditions: {
            useWhen: ['Any production Kafka consumer doing side effects (payments, emails, DB writes)'],
            avoidWhen: ['Never silently swallow exceptions in an empty catch block (you lose data forever!)'],
            alternatives: 'Outbox + CDC (Debezium) for atomic DB-to-Kafka publishing.'
          }
        },
        projectLink: { stage: 4, text: 'Stage 4 adds @RetryableTopic + DLT monitoring + idempotency table to Notification Service.' },
        quiz: {
          question: 'Why must Kafka consumers typically be designed to be idempotent?',
          options: [
            'Default at-least-once delivery means the same event can be delivered more than once during crashes or rebalances.',
            'Kafka randomly scrambles message payloads on every read.',
            'Consumers cannot commit offsets in Spring Boot.'
          ],
          correctIndex: 0,
          explanation: 'If a consumer processes a message and crashes right before committing its offset, Kafka redelivers that event on restart.'
        }
      }
    ]
  }
];
