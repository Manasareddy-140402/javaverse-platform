// W3Schools / GeeksforGeeks Syllabus Alignment — Backend & Cloud (+11 topics)

export const W3_GFG_CLOUD_TOPICS = {
  'spring-boot': [
    {
      id: 'spring-core-annotations',
      title: 'Core Annotations: @Bean, @Component, @Qualifier & @Primary',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Stop guessing which stereotype annotation to pick — visualize how Spring registers beans and resolves ambiguity when two implementations exist.',
      animation: {
        mode: 'hub',
        title: 'Resolving Two PaymentGateway Beans With @Qualifier',
        steps: [
          {
            center: { label: 'CheckoutService', sub: 'Needs 1 Gateway' },
            satellites: [
              { label: '@Component Card', sub: '@Primary default' },
              { label: '@Component Upi', sub: '@Qualifier("upi")' },
              { label: '@Service', sub: 'Business Logic' },
              { label: '@Bean', sub: '3rd-party Libs' }
            ],
            active: [0, 2],
            packetLabel: 'NoUniqueBean Fix',
            caption: 'Step 1 — When two classes implement `PaymentGateway`, Spring throws `NoUniqueBeanDefinitionException` unless you pick one with `@Primary` or `@Qualifier`.'
          }
        ]
      },
      pillars: {
        importance: 'Reading any Spring Boot repo starts with knowing these 6 annotations cold.',
        why: 'Stereotypes communicate layer intent; `@Bean` wraps third-party classes (like `ObjectMapper` or `RestClient`) whose source code you cannot annotate.',
        where: ['Every single Spring Boot project'],
        how: {
          intro: 'Inject a specific implementation cleanly with `@Qualifier`:',
          file: 'PaymentWiring.java',
          lang: 'java',
          code: `@Service
public class CheckoutService {
  private final PaymentGateway gateway;
  public CheckoutService(@Qualifier("upiPayment") PaymentGateway gateway) {
    this.gateway = gateway;
  }
}`
        },
        conditions: {
          useWhen: ['`@Service` for logic, `@Repository` for data access (adds exception translation), `@Bean` inside `@Configuration` for third-party classes'],
          avoidWhen: ['Avoid mixing duplicate bean names across scanned packages'],
          alternatives: 'Inject `List<PaymentGateway>` or `Map<String, PaymentGateway>` to support dynamic Strategy selection at runtime.'
        }
      },
      practice: {
        task: 'Inject `Map<String, PaymentGateway> gateways` into `CheckoutService` and select the implementation dynamically by method name (`"card"`, `"upi"`).',
        solution: 'Spring auto-populates map keys with bean names — zero `if/else` factory chains needed!'
      },
      projectLink: { stage: 2, text: 'Stage 2 replaces manual object wiring with clean Spring stereotypes.' },
      quiz: {
        question: 'When should you declare a bean with `@Bean` inside a `@Configuration` class instead of putting `@Component` on the class?',
        options: [
          'When configuring a third-party library class (like `RestClient` or `ObjectMapper`) whose source code you cannot edit.',
          'For every `@RestController`.',
          'Only for JUnit tests.'
        ],
        correctIndex: 0,
        explanation: '`@Bean` lets you construct and customize external classes and register them inside the ApplicationContext.'
      }
    },
    {
      id: 'spring-rest-clients',
      title: 'Calling External APIs: RestClient, WebClient & Feign',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Replace deprecated `RestTemplate` with Spring Boot 3.2’s fluent `RestClient`, reactive `WebClient`, or declarative HTTP Interfaces.',
      animation: {
        mode: 'pipeline',
        title: 'Spring Boot 3.2 Declarative HTTP Interface Flow',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'OrderService', sub: 'Calls Java Method' },
              { id: 'c2', label: '@HttpExchange', sub: 'Generated Proxy' },
              { id: 'c3', label: 'RestClient', sub: 'Timeouts + Auth' },
              { id: 'c4', label: 'Payment API', sub: 'HTTP :8084' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'Clean Typed Call' },
            caption: 'Step 1 — Write a simple Java interface with `@PostExchange("/payments")`; Spring generates the HTTP client backed by `RestClient` with timeouts.'
          }
        ]
      },
      pillars: {
        importance: 'Every microservice calls other APIs; forgetting connect/read timeouts lets one hung partner freeze every Tomcat thread.',
        why: '`RestTemplate` is in maintenance mode. Modern `RestClient` offers clean fluent syntax with Virtual Threads compatibility.',
        where: ['Order -> Payment HTTP calls, calling Stripe/Twilio/SendGrid REST APIs'],
        how: {
          intro: 'Call a downstream payment API cleanly with `RestClient`:',
          file: 'RemotePaymentClient.java',
          lang: 'java',
          code: `public PaymentResult charge(ChargeRequest req) {
  return restClient.post()
    .uri("/api/v1/payments")
    .body(req)
    .retrieve()
    .onStatus(HttpStatusCode::is5xxServerError, (r, res) -> {
      throw new PaymentUnavailableException("Downstream 5xx");
    })
    .body(PaymentResult.class);
}`
        },
        conditions: {
          useWhen: ['`RestClient` (default for MVC + Virtual Threads); `WebClient` only inside reactive WebFlux stacks'],
          avoidWhen: ['Never leave default infinite read timeout on HTTP clients'],
          alternatives: 'Spring declarative `@HttpExchange` interfaces replace boilerplate OpenFeign setups.'
        }
      },
      practice: {
        task: 'Add explicit connect timeout (2s) and read timeout (3s) plus a `.onStatus` handler mapping HTTP 404 cleanly.',
        solution: 'Configure `ClientHttpRequestFactory` timeouts directly on the `RestClient.Builder` bean.'
      },
      projectLink: { stage: 3, text: 'Stage 3 uses `RestClient` wrapped in Resilience4j `@CircuitBreaker`.' },
      quiz: {
        question: 'Which HTTP client is Spring Boot 3.2+’s modern synchronous replacement for `RestTemplate`?',
        options: ['RestClient', 'HttpURLConnection', 'SimpleDateFormat'],
        correctIndex: 0,
        explanation: '`RestClient` offers a modern fluent API that pairs naturally with Spring MVC and Java 21 Virtual Threads.'
      }
    },
    {
      id: 'spring-jpa-relationships',
      title: 'JPA Relationships: @OneToOne, @OneToMany, @ManyToMany',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Map foreign keys accurately with `mappedBy`, safe `CascadeType`, `orphanRemoval`, and avoid accidental `EAGER` join explosions or `StackOverflowError` JSON cycles.',
      animation: {
        mode: 'hub',
        title: 'Owning Side (Holds Foreign Key) vs mappedBy Inverse Side',
        steps: [
          {
            center: { label: 'order_items', sub: 'Owns FK: order_id' },
            satellites: [
              { label: '@ManyToOne Order', sub: 'Default EAGER -> Set LAZY' },
              { label: '@OneToMany items', sub: 'mappedBy="order"' },
              { label: 'Cascade.ALL', sub: 'Use carefully' },
              { label: 'DTO Response', sub: 'Prevents JSON loop' }
            ],
            active: [0, 1, 3],
            packetLabel: 'Always LAZY',
            caption: 'Step 1 — In JPA, the side with `@JoinColumn` owns the foreign key. Always return DTOs so bidirectional links never trigger infinite JSON recursion.'
          }
        ]
      },
      pillars: {
        importance: 'Wrong `CascadeType.REMOVE` on `@ManyToMany` silently deletes shared products when removing one order!',
        why: 'Explicit relationship ownership prevents duplicate join tables, extra UPDATE statements, and lazy-loading bugs.',
        where: ['Every Spring Data JPA domain model (`Order` ↔ `OrderItem`, `Product` ↔ `Category`)'],
        how: {
          intro: 'Clean bidirectional `Order` → `OrderItem` mapping with `LAZY` fetching:',
          file: 'OrderMapping.java',
          lang: 'java',
          code: `@Entity
public class OrderEntity {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<OrderItemEntity> items = new ArrayList<>();
}

@Entity
public class OrderItemEntity {
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "order_id")
  private OrderEntity order;
}`
        },
        conditions: {
          useWhen: ['Always set `@ManyToOne(fetch = FetchType.LAZY)` and use `JOIN FETCH` only in queries that need children'],
          avoidWhen: ['Never use `CascadeType.ALL` on `@ManyToMany` (could wipe shared categories/tags!)'],
          alternatives: 'Reference distant aggregates by scalar ID (`Long userId`) across domain boundaries.'
        }
      },
      practice: {
        task: 'Spot why `equals()` / `hashCode()` generated by Lombok `@Data` breaks JPA `@Entity` sets with lazy collections.',
        solution: 'Use explicit `id`-based equality or avoid `@Data` on entities — `@Getter`/`@Setter` keeps entities safe.'
      },
      projectLink: { stage: 2, text: 'Stage 2 models `OrderEntity` ↔ `OrderItemEntity` with LAZY fetching + `JOIN FETCH`.' },
      quiz: {
        question: 'In a JPA `@OneToMany` / `@ManyToOne` pair, which table holds the foreign key column?',
        options: [
          'The "Many" side (`order_items` holds `order_id`), which is the owning side.',
          'The "One" side (`orders` holds an array of IDs).',
          'Neither table stores a foreign key.'
        ],
        correctIndex: 0,
        explanation: 'Relational tables store scalar foreign keys on the child ("many") table pointing to the parent row.'
      }
    }
  ],
  'rest-api': [
    {
      id: 'rest-status-codes',
      title: 'HTTP Status Codes Complete Guide (2xx–5xx)',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Stop returning `200 OK { "error": "not found" }`! Pick the exact semantic HTTP code so browsers, proxies, retries, and monitoring agree.',
      animation: {
        mode: 'array',
        title: 'Status Code Families and What They Tell Clients',
        steps: [
          {
            values: ['2xx OK', '3xx Redirect', '4xx Client Bug', '5xx Server Bug'],
            window: [0, 0],
            label: '200 / 201 / 202 / 204',
            best: 'Success family',
            caption: 'Step 1 — `200 OK` (read), `201 Created` (POST), `202 Accepted` (async job), `204 No Content` (DELETE).'
          },
          {
            values: ['400 Bad', '401 Unauth', '403 Forbidden', '404 / 409 / 429'],
            window: [1, 2],
            label: '401 = Who? · 403 = Allowed?',
            best: 'Never blind-retry 4xx',
            caption: 'Step 2 — `401` means login missing/invalid; `403` means logged in but lacking permission; `409` means conflict/out-of-stock; `429` means rate limited.'
          },
          {
            values: ['500 Crash', '502 Bad GW', '503 Down', '504 Timeout'],
            window: [2, 3],
            label: 'Triggers CloudWatch Alert',
            best: 'Safe to backoff-retry',
            caption: 'Step 3 — `5xx` fires on-call alerts and signals idempotent retries with backoff.'
          }
        ]
      },
      pillars: {
        importance: 'Monitoring dashboards alert on `5xx` rate; if you return `200` on failures, your site can be totally broken while alerts stay green!',
        why: 'Every HTTP client, CDN, API gateway, and load balancer acts automatically on standard status codes.',
        where: ['Every REST API endpoint, load balancer health check, and ProblemDetail error response'],
        how: {
          intro: 'Quick cheat-sheet mapped to Spring `HttpStatus`:',
          file: 'StatusMapping.java',
          lang: 'java',
          code: `// 200 OK                  -> GET success
// 201 Created + Location  -> POST created resource
// 202 Accepted            -> Async job queued
// 204 No Content          -> DELETE success
// 400 Bad Request         -> Validation error
// 401 Unauthorized        -> Missing/expired JWT
// 403 Forbidden           -> Valid JWT, wrong role
// 404 Not Found           -> Resource missing
// 409 Conflict            -> Duplicate SKU / out of stock
// 429 Too Many Requests   -> Rate limit hit
// 503 Service Unavailable -> Downstream dependency down`
        },
        conditions: {
          useWhen: ['Every single REST endpoint — always pair 4xx/5xx with structured `ProblemDetail` JSON'],
          avoidWhen: ['Never return `200 OK` with `{ "success": false }` in REST APIs'],
          alternatives: 'Include machine-readable `code` fields inside `ProblemDetail` for frontend localization.'
        }
      },
      practice: {
        task: 'Pick exact codes for: (a) duplicate email signup, (b) valid USER JWT calling `/admin/users`, (c) missing JWT calling `/orders`.',
        solution: '(a) `409 Conflict`, (b) `403 Forbidden`, (c) `401 Unauthorized`.'
      },
      projectLink: { stage: 2, text: 'Stage 2 maps every ShopStream domain exception to its semantic HTTP code.' },
      quiz: {
        question: 'A user sends a valid JWT with `ROLE_USER` to `DELETE /api/v1/admin/products/1` which requires `ROLE_ADMIN`. Which status code fits best?',
        options: ['403 Forbidden', '401 Unauthorized', '204 No Content'],
        correctIndex: 0,
        explanation: '401 means unauthenticated (unknown user); 403 means authenticated but lacking required permission.'
      }
    },
    {
      id: 'rest-auth-oauth2',
      title: 'API Auth Schemes: API Key, JWT & OAuth2 (PKCE)',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Compare when to use API Keys (server-to-server), Bearer JWTs (stateless microservices), and OAuth2 Authorization Code + PKCE (modern SPAs/mobile).',
      animation: {
        mode: 'pipeline',
        title: 'OAuth2 Authorization Code + PKCE Flow (Modern Standard)',
        steps: [
          {
            nodes: [
              { id: 'o1', label: 'Browser / App', sub: 'Code Verifier' },
              { id: 'o2', label: 'Identity Provider', sub: 'Cognito / Auth0' },
              { id: 'o3', label: 'Exchange Code', sub: 'Back-Channel' },
              { id: 'o4', label: 'Access Token', sub: 'Short-lived JWT' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'PKCE Verified' },
            caption: 'Step 1 — Modern web/mobile apps redirect users to the IdP (no password ever touches your app!) and swap a one-time code for a short-lived JWT.'
          }
        ]
      },
      pillars: {
        importance: 'Storing custom password auth carelessly is risky; OAuth2/OIDC delegates MFA, password resets, and SSO safely.',
        why: 'PKCE stops intercepted authorization codes from being exchanged by attackers on mobile and SPA clients.',
        where: ['AWS Cognito, Keycloak, Auth0, Okta, Google Sign-In, Stripe API Keys'],
        how: {
          intro: 'Choose the right auth mechanism per client type:',
          file: 'auth-matrix.txt',
          lang: 'text',
          code: `API Key (hashed in DB)   -> Partner server-to-server APIs (rate limit + billing)
OAuth2 Client Credentials-> Microservice-to-microservice (no human user)
OAuth2 Auth Code + PKCE  -> Browser SPAs & Mobile apps (never store client_secret!)`
        },
        conditions: {
          useWhen: ['Use established OIDC providers (Cognito, Auth0, Keycloak) instead of hand-rolling password reset/MFA'],
          avoidWhen: ['Never use the deprecated OAuth2 Implicit Flow or put client secrets inside React/mobile bundles'],
          alternatives: 'Passkeys / WebAuthn for phishing-resistant logins.'
        }
      },
      practice: {
        task: 'Explain why a public React app running in a user’s browser must NEVER embed an OAuth2 `client_secret`.',
        solution: 'Anyone can view the compiled JS bundle in DevTools — use Authorization Code + PKCE instead.'
      },
      projectLink: { stage: 3, text: 'Stage 3’s Spring Security Resource Server plugs straight into Cognito/Keycloak OIDC JWTs.' },
      quiz: {
        question: 'Which OAuth2 flow is the modern recommended standard for mobile apps and single-page web apps?',
        options: ['Authorization Code Flow with PKCE', 'Deprecated Implicit Flow', 'Passing username/password in URL query params'],
        correctIndex: 0,
        explanation: 'PKCE binds token exchange to a cryptographic verifier without storing a static secret on public clients.'
      }
    }
  ],
  microservices: [
    {
      id: 'ms-bff-composition',
      title: 'API Composition & BFF (Backend-for-Frontend)',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Stop forcing mobile apps to make 6 separate microservice round-trips per screen — aggregate cleanly using a lightweight BFF tailored per client.',
      animation: {
        mode: 'hub',
        title: 'API Composition / BFF Serving One Lean Mobile Screen Payload',
        steps: [
          {
            center: { label: 'Mobile BFF', sub: '1 HTTP Call' },
            satellites: [
              { label: 'product-svc', sub: 'Price + Title' },
              { label: 'inventory-svc', sub: 'In Stock?' },
              { label: 'review-svc', sub: 'Avg Rating' },
              { label: 'promo-svc', sub: 'Active Coupon' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Parallel Fan-Out',
            caption: 'Step 1 — BFF calls 4 services in parallel over fast internal network and returns ONE compact JSON tailored for mobile.'
          }
        ]
      },
      pillars: {
        importance: 'Mobile clients on cellular networks pay huge latency penalties for chatty multi-call waterfalls.',
        why: 'Separating web vs mobile BFFs prevents bloating one giant gateway with conflicting screen needs.',
        where: ['Netflix, Spotify, Shopify, mobile banking apps'],
        how: {
          intro: 'Aggregate in parallel using Java 21 Virtual Threads with fallback on non-critical widgets (like reviews):',
          file: 'ProductBffService.java',
          lang: 'java',
          code: `try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
  var product = exec.submit(() -> productClient.get(sku));
  var reviews = exec.submit(() -> safeReviews(sku)); // Returns empty list on failure!
  return ProductScreenDto.of(product.get(), reviews.get());
}`
        },
        conditions: {
          useWhen: ['A UI screen combines 3+ microservices and cellular latency matters'],
          avoidWhen: ['Keep business rules OUT of the BFF — only aggregate, shape, and degrade gracefully'],
          alternatives: 'GraphQL Federation when many dynamic frontend clients query overlapping graphs.'
        }
      },
      practice: {
        task: 'Make `safeReviews(sku)` return `List.of()` when `review-svc` times out so the customer can still buy the product!',
        solution: 'Catch timeout/5xx inside `safeReviews` and log warning — non-critical widgets must never block checkout.'
      },
      projectLink: { stage: 3, text: 'Add a lean composition endpoint inside ShopStream’s gateway/BFF layer.' },
      quiz: {
        question: 'What is the main advantage of the Backend-for-Frontend (BFF) pattern for a mobile app?',
        options: [
          'It aggregates multiple internal microservice calls in parallel into one compact payload, cutting client round-trips.',
          'It puts all microservice databases into a single CSV file.',
          'It eliminates authentication.'
        ],
        correctIndex: 0,
        explanation: 'A BFF optimizes payloads per client experience over the fast internal network.'
      }
    },
    {
      id: 'ms-testing-chaos',
      title: 'Testing Microservices & Chaos Engineering Basics',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Stop finding broken circuit breakers during real outages! Test failure modes deliberately with WireMock timeouts, Testcontainers, and controlled fault injection.',
      animation: {
        mode: 'pipeline',
        title: 'Controlled Chaos Verification (Inject Fault -> Verify Fallback)',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'WireMock Fault', sub: 'Delay 5s / 503' },
              { id: 'c2', label: 'Order Service', sub: 'Breaker Opens' },
              { id: 'c3', label: 'Verify Fallback', sub: 'Fast Graceful Reply' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Test Outage Safely' },
            caption: 'Step 1 — An untested fallback is a broken fallback. Simulate 503s and 5-second hangs automatically inside CI tests.'
          }
        ]
      },
      pillars: {
        importance: 'Many teams discover their Resilience4j fallback throws a NullPointerException ONLY during the first real outage.',
        why: 'Proving timeouts, retries, and circuit breakers in automated tests builds real operational confidence.',
        where: ['WireMock fault stubs, Toxiproxy latency injection, AWS Fault Injection Service'],
        how: {
          intro: 'Simulate a 3-second downstream payment hang using WireMock in JUnit:',
          file: 'PaymentFallbackIT.java',
          lang: 'java',
          code: `stubFor(post("/payments").willReturn(aResponse().withStatus(503).withFixedDelay(2500)));
// Call OrderService -> assert graceful PENDING_REVIEW fallback returned fast!`
        },
        conditions: {
          useWhen: ['Test every circuit breaker, retry, DLT handler, and timeout in staging/CI'],
          avoidWhen: ['Start chaos experiments in staging with clear abort triggers — never randomly break prod without guardrails'],
          alternatives: 'Contract testing (Pact) to verify schema compatibility without running all services.'
        }
      },
      practice: {
        task: 'Write a fault-injection test returning HTTP `503` 5 times in a row and verify Resilience4j transitions `CLOSED -> OPEN`.',
        solution: 'Assert `circuitBreaker.getState() == CircuitBreaker.State.OPEN` after hitting the configured minimum calls & failure threshold.'
      },
      projectLink: { stage: 3, text: 'Verify Stage 3’s Payment fallback works before moving to Stage 4 Kafka.' },
      quiz: {
        question: 'Why should teams simulate 503 errors and latency delays in automated tests (or staging)?',
        options: [
          'To prove timeouts, circuit breakers, and fallback paths actually work before a real production outage occurs.',
          'To slow down CI pipelines intentionally.',
          'To disable database backups.'
        ],
        correctIndex: 0,
        explanation: 'Untested resilience code frequently contains hidden bugs that surface under real failures.'
      }
    }
  ],
  docker: [
    {
      id: 'docker-registry-lifecycle',
      title: 'Image Tagging, Registries (ECR/GHCR) & Pruning',
      level: 'Beginner',
      duration: '9 min',
      summary: 'Organize Docker images cleanly across GitHub Container Registry and AWS ECR, tag immutably, and reclaim gigabytes of disk space safely.',
      animation: {
        mode: 'pipeline',
        title: 'Immutable Image Promotion Across Environments',
        steps: [
          {
            nodes: [
              { id: 'r1', label: 'Build Once', sub: 'sha-9f3c2a' },
              { id: 'r2', label: 'AWS ECR', sub: 'Lifecycle Policy' },
              { id: 'r3', label: 'Staging', sub: 'Same Digest' },
              { id: 'r4', label: 'Production', sub: 'Exact Same Image' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'Build Once, Deploy Many' },
            caption: 'Step 1 — Never rebuild a separate image for prod! Promote the exact tested immutable digest from staging straight to production.'
          }
        ]
      },
      pillars: {
        importance: 'Rebuilding images separately for staging and prod allows subtle dependency drift between what was tested and what ships.',
        why: 'ECR lifecycle policies auto-delete old untagged images so registry storage costs stay minimal.',
        where: ['AWS ECR, GitHub Container Registry (GHCR), Docker Hub'],
        how: {
          intro: 'Clean up unused local build cache & dangling layers safely:',
          file: 'docker-cleanup.sh',
          lang: 'bash',
          code: `docker system df                  # Inspect disk usage first
docker image prune -f             # Remove dangling untagged layers
docker builder prune --keep-storage 5GB`
        },
        conditions: {
          useWhen: ['Enable ECR **tag immutability** + lifecycle rules keeping the last 30 tagged images'],
          avoidWhen: ['Be careful with `docker system prune --volumes` — it can delete stopped local DB volumes'],
          alternatives: 'GitHub Container Registry (free for public images).'
        }
      },
      practice: {
        task: 'Enable `image_tag_mutability = "IMMUTABLE"` on an ECR repository resource in Terraform.',
        solution: 'Prevents anyone from accidentally overwriting an already-deployed version tag!'
      },
      projectLink: { stage: 6, text: 'Stage 6 stores immutable SHA-tagged ShopStream images inside AWS ECR.' },
      quiz: {
        question: 'What does "Build once, promote many" mean in container CI/CD?',
        options: [
          'Build and test one immutable Docker image digest, then deploy that exact same image to staging and production.',
          'Rebuild from source on every production server.',
          'Use `:latest` for every environment.'
        ],
        correctIndex: 0,
        explanation: 'Promoting the exact tested artifact guarantees what passed QA is byte-for-byte what reaches users.'
      }
    }
  ],
  kubernetes: [
    {
      id: 'k8s-daemonset-sidecar',
      title: 'ReplicaSets, DaemonSets & Sidecar Containers',
      level: 'Intermediate',
      duration: '10 min',
      summary: 'Know when Kubernetes runs exactly 1 pod per node (`DaemonSet` for log/metric collectors) and how helper `sidecar` containers extend apps cleanly.',
      animation: {
        mode: 'hub',
        title: 'DaemonSet Automatically Placing 1 Agent on Every Node',
        steps: [
          {
            center: { label: 'DaemonSet', sub: 'Fluent Bit Logs' },
            satellites: [
              { label: 'Node 1', sub: '1 Agent Pod' },
              { label: 'Node 2', sub: '1 Agent Pod' },
              { label: 'Node 3', sub: '1 Agent Pod' },
              { label: 'New Node 4', sub: 'Auto-Scheduled' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: '1 Per Node',
            caption: 'Step 1 — Adding a new EC2 node automatically spawns a Fluent Bit / Datadog / node-exporter DaemonSet pod on it — zero manual config.'
          }
        ]
      },
      pillars: {
        importance: 'Log shippers, node-level security monitors, and CNI network plugins all run as DaemonSets — knowing them demystifies `kube-system`.',
        why: 'Sidecars share a Pod’s localhost & network namespace (used by Envoy mTLS proxies and OpenTelemetry collectors).',
        where: ['Fluent Bit, Prometheus `node-exporter`, AWS VPC CNI, Istio Envoy sidecars'],
        how: {
          intro: 'Quick cheat-sheet matching every K8s workload controller to its job:',
          file: 'k8s-controllers.txt',
          lang: 'text',
          code: `Deployment  -> Stateless Spring Boot APIs (manages ReplicaSets)
StatefulSet -> Ordered stable IDs + per-pod disk (Kafka, DBs)
DaemonSet   -> Exactly 1 pod per Worker Node (logs, metrics, CNI)
Job/CronJob -> Run once to completion (migrations, nightly batch)`
        },
        conditions: {
          useWhen: ['DaemonSet for node-level infrastructure agents; native K8s `initContainer` sidecars for proxies'],
          avoidWhen: ['Do not create raw ReplicaSets directly — always manage them through a Deployment'],
          alternatives: 'Cluster-wide log collectors pushing directly to CloudWatch / Loki.'
        }
      },
      practice: {
        task: 'Run `kubectl get daemonset -A` on any cluster to spot which cluster agents run on every node.',
        solution: 'You will typically see `aws-node`, `kube-proxy`, and log/metric collectors.'
      },
      projectLink: { stage: 6, text: 'Understand how CloudWatch Container Insights / Fluent Bit collects Stage 6 logs.' },
      quiz: {
        question: 'Which Kubernetes controller ensures exactly one log-collection pod runs on every Worker Node (including newly added nodes)?',
        options: ['DaemonSet', 'Job', 'ConfigMap'],
        correctIndex: 0,
        explanation: 'DaemonSets automatically schedule one replica onto every eligible node as the cluster scales.'
      }
    }
  ],
  'cicd-jenkins': [
    {
      id: 'cicd-artifacts-sonar',
      title: 'Artifact Repos (Nexus/Packages) & Coverage (JaCoCo)',
      level: 'Intermediate',
      duration: '10 min',
      summary: 'Store shared internal Java JAR libraries in Nexus/GitHub Packages and enforce code-quality gates with JaCoCo coverage + SonarQube.',
      animation: {
        mode: 'pipeline',
        title: 'Quality Gate Blocking Low-Coverage or Buggy Merges',
        steps: [
          {
            nodes: [
              { id: 'a1', label: 'mvn verify', sub: 'Run Tests' },
              { id: 'a2', label: 'JaCoCo XML', sub: 'Line/Branch %' },
              { id: 'a3', label: 'Sonar Quality Gate', sub: 'New Code ≥ 80%' },
              { id: 'a4', label: 'Publish JAR', sub: 'Nexus / GH Pkgs' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: 'Gate Passed' },
            caption: 'Step 1 — Focus quality gates on NEW code (`>= 80%` coverage, zero new blocker bugs) so teams improve steadily without stalling legacy code.'
          }
        ]
      },
      pillars: {
        importance: 'Shared internal starters (JWT config, DTOs, audit helpers) need a versioned private Maven repository instead of copy-pasting code.',
        why: 'JaCoCo highlights untested branches visually while Sonar catches subtle null-dereference, resource-leak, and cognitive-complexity smells.',
        where: ['Enterprise Nexus/Artifactory, GitHub Packages, AWS CodeArtifact, SonarCloud'],
        how: {
          intro: 'Enforce minimum coverage on new builds with `jacoco-maven-plugin`:',
          file: 'pom-jacoco.xml',
          lang: 'xml',
          code: `<plugin>
  <groupId>org.jacoco</groupId>
  <artifactId>jacoco-maven-plugin</artifactId>
  <version>0.8.12</version>
  <executions>
    <execution><goals><goal>prepare-agent</goal></goals></execution>
    <execution><id>report</id><phase>verify</phase><goals><goal>report</goal></goals></execution>
  </executions>
</plugin>`
        },
        conditions: {
          useWhen: ['Apply Sonar quality gates strictly on **new PR code** ("Clean as You Code")'],
          avoidWhen: ['Remember: 100% line coverage without real assertions tests nothing — write meaningful behavioral tests'],
          alternatives: 'PIT mutation testing for verifying tests actually catch injected bugs.'
        }
      },
      practice: {
        task: 'Add JaCoCo report generation to Stage 1 Maven project and inspect `target/site/jacoco/index.html` to find uncovered branches.',
        solution: 'Add test cases covering boundary conditions (`total == 0`, empty cart) rather than trivial getters.'
      },
      projectLink: { stage: 6, text: 'Stage 6 Jenkins runs JaCoCo + SonarQube before pushing ShopStream artifacts.' },
      quiz: {
        question: 'Why do mature engineering teams enforce SonarQube quality gates on "new code" rather than demanding 90% coverage across a huge legacy repo overnight?',
        options: [
          'It immediately prevents new bugs and debt from entering while letting legacy code improve incrementally.',
          'Old code cannot contain bugs.',
          'JaCoCo only scans files created today.'
        ],
        correctIndex: 0,
        explanation: 'Clean-as-You-Code keeps teams shipping rapidly while steadily raising overall quality.'
      }
    }
  ],
  aws: [
    {
      id: 'aws-dynamodb-nosql',
      title: 'Amazon DynamoDB: Partition Keys, GSIs & Scale',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Design single-digit-millisecond serverless NoSQL tables on DynamoDB — model access patterns up front, avoid hot partitions, and use TTL.',
      animation: {
        mode: 'buckets',
        title: 'DynamoDB Hashing Partition Key Across Managed Storage Nodes',
        steps: [
          {
            caption: 'Step 1 — DynamoDB routes every `GetItem(PK, SK)` directly by Partition Key hash in ~2–5ms at virtually unlimited scale.',
            buckets: [
              { idx: 'USER#1', items: ['ORD#101', 'ORD#102'] },
              { idx: 'USER#2', items: ['ORD#201'] },
              { idx: 'USER#3', items: ['ORD#305', 'ORD#309'] }
            ],
            incoming: 'PK=USER#1, SK=ORD#102',
            highlightIdx: 'USER#1'
          }
        ]
      },
      pillars: {
        importance: 'DynamoDB scales effortlessly without managing EC2/RDS servers — powering Amazon’s own shopping carts and idempotency tables.',
        why: 'On-demand billing scales to zero cost for sparse tables while guaranteeing single-digit-ms latency at 100,000+ RPS.',
        where: ['Shopping carts, idempotency key stores, user sessions, IoT telemetry, serverless Lambda APIs'],
        how: {
          intro: 'Model DynamoDB around exact **access patterns** first (no ad-hoc SQL JOINs!):',
          file: 'dynamodb-keys.txt',
          lang: 'text',
          code: `PK (Partition Key): USER#<userId>
SK (Sort Key)     : ORDER#<isoTimestamp>#<orderId>

Query "Latest 10 orders for User 42":
  PK = "USER#42"  Sort Descending  LIMIT 10  -> ~3ms!`
        },
        conditions: {
          useWhen: ['Known fixed access patterns needing massive scale, zero DB ops, and built-in TTL expiration'],
          avoidWhen: ['Never use `Scan` on large prod tables (reads every item & spikes cost!) — use `Query` on PK or a GSI'],
          alternatives: 'RDS PostgreSQL when queries change often or require complex JOINs & multi-table reporting.'
        }
      },
      practice: {
        task: 'Design a DynamoDB table storing API `Idempotency-Key` records that auto-delete after 24 hours with zero cron job.',
        solution: 'PK = `idempotencyKey`, attribute `expiresAt` (Unix epoch seconds) with DynamoDB **TTL enabled**!'
      },
      projectLink: { stage: 6, text: 'Optional serverless upgrade: store ShopStream idempotency keys or carts in DynamoDB with TTL.' },
      quiz: {
        question: 'Why should you avoid running DynamoDB `Scan` operations on large production tables?',
        options: [
          'Scan reads every single item across all partitions, causing slow latency and high read-capacity cost — use `Query` instead.',
          'Scan deletes items automatically.',
          'Scan only works on empty tables.'
        ],
        correctIndex: 0,
        explanation: 'Always model Partition/Sort Keys and GSIs so production reads use fast targeted `GetItem` or `Query` calls.'
      }
    }
  ]
};
