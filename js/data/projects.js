export const PROJECT_STAGES = [
  {
    stage: 1,
    badge: 'Mini Project',
    title: 'Core Java CLI Order Engine',
    size: 'Small',
    techs: ['Java 21', 'OOP & SOLID', 'Collections', 'Streams', 'DSA'],
    whyAddNow: 'Start with zero frameworks! You deeply appreciate Spring Boot, databases, and Kafka later when you first build the core domain logic by hand in pure Java.',
    animation: {
      mode: 'pipeline',
      title: 'Stage 1 Architecture — In-Memory Java CLI',
      steps: [
        {
          nodes: [
            { id: 'cli', label: 'Main CLI', sub: 'Scanner Menu', color: '#fb923c' },
            { id: 'cat', label: 'CatalogIndex', sub: 'HashMap O(1)', color: '#22d3ee' },
            { id: 'ord', label: 'OrderService', sub: 'PaymentStrategy', color: '#6366f1' },
            { id: 'dsa', label: 'Analytics', sub: 'Heap + Window', color: '#34d399' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Lookup SKU' },
          caption: 'Step 1 — User picks products in the CLI; HashMap resolves SKU price in O(1) time.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Checkout' },
          caption: 'Step 2 — Polymorphic PaymentStrategy executes Card, UPI, or Wallet cleanly.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Top-K & Trend' },
          caption: 'Step 3 — PriorityQueue ranks top orders and Sliding Window calculates rolling revenue. Limitation: closing the terminal loses all data!'
        }
      ]
    },
    tasks: [
      { id: 's1-1', text: 'Create immutable Java 21 records: Product(sku, name, price), OrderItem, and Order.' },
      { id: 's1-2', text: 'Build CatalogIndex backed by HashMap<String, Product> for O(1) SKU lookups.' },
      { id: 's1-3', text: 'Implement PaymentGateway interface with CardPayment and UpiPayment classes.' },
      { id: 's1-4', text: 'Use Java Streams to summarize paid revenue grouped by category.' },
      { id: 's1-5', text: 'Add PriorityQueue (Top 5 orders) and Sliding Window (7-day rolling revenue).' },
      { id: 's1-6', text: 'Write JUnit 5 unit tests verifying empty cart, negative price, and duplicate SKU rules.' }
    ],
    folderTree: `shopstream-stage1-cli/
├── pom.xml
└── src/
    ├── main/java/com/shopstream/
    │   ├── Main.java
    │   ├── model/      (Product, Order, OrderItem)
    │   ├── payment/    (PaymentGateway, CardPayment, UpiPayment)
    │   └── service/    (CatalogIndex, OrderService, AnalyticsService)
    └── test/java/com/shopstream/OrderServiceTest.java`,
    starterFile: 'Stage1Main.java',
    starterLang: 'java',
    starterCode: `public class Main {
  public static void main(String[] args) {
    var catalog = new CatalogIndex();
    catalog.add(new Product("BK-1", "Clean Java", 35.00));
    catalog.add(new Product("KB-9", "Mech Keyboard", 120.00));

    var checkout = new OrderService(catalog, new CardPayment());
    var order = checkout.placeOrder("user-1", List.of("BK-1", "KB-9"));
    System.out.println("Order created: " + order.id() + " Total=$" + order.total());
  }
}`,
    milestone: 'You can place orders, swap payment gateways without editing OrderService, and compute analytics — noticing why data vanishes on restart.'
  },
  {
    stage: 2,
    badge: 'Small Project',
    title: 'Spring Boot REST API + PostgreSQL',
    size: 'Small → Medium',
    techs: ['Spring Boot 3', 'REST API', 'PostgreSQL', 'JPA / Flyway', 'Virtual Threads'],
    whyAddNow: 'Solves Stage 1’s two pain points: HTTP access for web/mobile clients AND durable ACID persistence in PostgreSQL that survives restarts.',
    animation: {
      mode: 'pipeline',
      title: 'Stage 2 Architecture — Layered Spring Boot Monolith',
      steps: [
        {
          nodes: [
            { id: 'c', label: 'Browser / curl', sub: 'REST JSON', color: '#38bdf8' },
            { id: 'ctrl', label: 'Controller', sub: '@Valid DTO', color: '#4ade80' },
            { id: 'svc', label: 'Service', sub: '@Transactional', color: '#6366f1' },
            { id: 'db', label: 'PostgreSQL', sub: 'B-Tree + Flyway', color: '#34d399' }
          ],
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'POST /orders' },
          caption: 'Step 1 — Client sends JSON with Idempotency-Key. Controller validates DTO fields before touching business logic.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Reserve TX' },
          caption: 'Step 2 — Virtual Threads handle concurrent HTTP calls efficiently while @Transactional keeps stock + order atomic.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'JOIN FETCH' },
          caption: 'Step 3 — Indexed PostgreSQL persists orders durably. Flyway tracks every schema migration cleanly in Git.'
        }
      ]
    },
    tasks: [
      { id: 's2-1', text: 'Bootstrap Spring Boot 3 project (Web, Data JPA, Validation, Flyway, PostgreSQL Driver, Actuator).' },
      { id: 's2-2', text: 'Write V1__init.sql Flyway migration with tables + composite index on orders(user_id, status, created_at).' },
      { id: 's2-3', text: 'Expose GET /api/v1/products (paginated) and POST /api/v1/orders with Idempotency-Key header.' },
      { id: 's2-4', text: 'Use Java record DTOs and @RestControllerAdvice returning RFC 9457 ProblemDetail errors.' },
      { id: 's2-5', text: 'Fix N+1 query on order history using JOIN FETCH and verify SQL count in logs.' },
      { id: 's2-6', text: 'Enable Virtual Threads (spring.threads.virtual.enabled=true) and Swagger/OpenAPI UI.' }
    ],
    folderTree: `shopstream-stage2-api/
├── pom.xml
└── src/main/
    ├── java/com/shopstream/
    │   ├── controller/  (ProductController, OrderController)
    │   ├── dto/         (CreateOrderRequest, OrderResponse)
    │   ├── exception/   (GlobalExceptionHandler)
    │   ├── entity/      (ProductEntity, OrderEntity)
    │   ├── repository/  (ProductRepository, OrderRepository)
    │   └── service/     (OrderService)
    └── resources/
        ├── application.yml
        └── db/migration/V1__init.sql`,
    starterFile: 'V1__init.sql',
    starterLang: 'sql',
    starterCode: `CREATE TABLE products (
  sku         VARCHAR(40) PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  price_cents INT NOT NULL CHECK (price_cents > 0),
  stock       INT NOT NULL CHECK (stock >= 0)
);

CREATE TABLE orders (
  id              BIGSERIAL PRIMARY KEY,
  idempotency_key VARCHAR(64) UNIQUE NOT NULL,
  user_id         BIGINT NOT NULL,
  status          VARCHAR(24) NOT NULL,
  total_cents     INT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user_status ON orders (user_id, status, created_at DESC);`,
    milestone: 'Real REST API backed by PostgreSQL with migrations, pagination, validation, atomic stock updates, and clean errors.'
  },
  {
    stage: 3,
    badge: 'Medium Project',
    title: 'Microservices + API Gateway + JWT + Redis',
    size: 'Medium',
    techs: ['Microservices', 'Spring Cloud Gateway', 'JWT / OAuth2', 'Redis', 'Resilience4j'],
    whyAddNow: 'As traffic grows, Product reads vastly outnumber Checkout writes. Splitting services lets us scale them independently, cache hot products in Redis, secure everything with JWT, and isolate Payment failures.',
    animation: {
      mode: 'hub',
      title: 'Stage 3 Architecture — Secured Microservices Behind Gateway',
      steps: [
        {
          center: { label: 'API Gateway', sub: 'JWT + Rate Limit', color: '#a78bfa' },
          satellites: [
            { label: 'product-svc', sub: 'DB + Redis Cache', color: '#34d399' },
            { label: 'order-svc', sub: 'Own order_db', color: '#4ade80' },
            { label: 'payment-svc', sub: 'Circuit Breaker', color: '#fb7185' },
            { label: 'auth-svc', sub: 'Issues JWTs', color: '#fbbf24' }
          ],
          active: [0, 1, 2, 3, 4],
          packetLabel: 'Bearer JWT',
          caption: 'Step 1 — Single public entry point validates JWT signatures, enforces Redis rate limits, and routes to private domain services—each with its own database.'
        }
      ]
    },
    tasks: [
      { id: 's3-1', text: 'Split Stage 2 cleanly into product-service, order-service, payment-service, and api-gateway.' },
      { id: 's3-2', text: 'Give each microservice its own isolated PostgreSQL schema/database (zero shared tables!).' },
      { id: 's3-3', text: 'Add Cache-Aside Redis caching in product-service with 10-minute TTL.' },
      { id: 's3-4', text: 'Configure Spring Security stateless JWT verification on Gateway and resource servers.' },
      { id: 's3-5', text: 'Wrap order-service → payment-service calls with Resilience4j @CircuitBreaker + fallback.' }
    ],
    folderTree: `shopstream-stage3-microservices/
├── api-gateway/      (Port 8080 - Routing, JWT, Rate Limit)
├── auth-service/     (Port 8081 - Login, BCrypt, JWT issuer)
├── product-service/  (Port 8082 - product_db + Redis)
├── order-service/    (Port 8083 - order_db + Resilience4j)
└── payment-service/  (Port 8084 - payment_db)`,
    starterFile: 'gateway-routes.yml',
    starterLang: 'yaml',
    starterCode: `spring:
  cloud:
    gateway:
      routes:
        - id: products
          uri: http://product-service:8082
          predicates: [Path=/api/v1/products/**]
        - id: orders
          uri: http://order-service:8083
          predicates: [Path=/api/v1/orders/**]`,
    milestone: 'Clients hit one secured API Gateway; killing payment-service triggers graceful fallback instead of crashing checkout!'
  },
  {
    stage: 4,
    badge: 'Medium-Large',
    title: 'Event-Driven Kafka + Saga + Notifications',
    size: 'Medium → Large',
    techs: ['Apache Kafka', 'Saga Pattern', 'Outbox Pattern', 'DLT / Retries', 'Idempotency'],
    whyAddNow: 'Synchronous REST chains become fragile when adding emails, SMS, invoices, and analytics. Kafka decouples slow downstream work and powers reliable Saga compensation.',
    animation: {
      mode: 'kafka',
      title: 'Stage 4 Architecture — Event-Driven Order Processing',
      steps: [
        {
          caption: 'Step 1 — Order Service saves Order + OutboxEvent locally, then publishes `OrderCreated` keyed by orderId into Kafka.',
          partitions: [
            { id: 'P0', msgs: ['#0 o1 CREATED', '#1 o1 PAID'], offset: 1 },
            { id: 'P1', msgs: ['#0 o2 CREATED'], offset: 0 },
            { id: 'P2', msgs: ['#0 o3 CREATED'], offset: 0 }
          ],
          consumers: ['inventory-svc', 'notify-svc', 'analytics-svc'],
          activePart: 0,
          incoming: 'Outbox → Kafka'
        },
        {
          caption: 'Step 2 — Multiple Consumer Groups react independently! If payment declines, compensating events release reserved stock automatically.',
          partitions: [
            { id: 'P0', msgs: ['#0 o1 CREATED', '#1 o1 FAILED', '#2 o1 CANCEL'], offset: 2 },
            { id: 'P1', msgs: ['#0 o2 CREATED', '#1 o2 PAID'], offset: 1 },
            { id: 'P2', msgs: ['#0 o3 CREATED'], offset: 0 }
          ],
          consumers: ['notify-svc (Emails)', 'analytics-svc (Metrics)', 'DLT Safety Net'],
          activePart: 1,
          incoming: 'Saga + DLT Ready'
        }
      ]
    },
    tasks: [
      { id: 's4-1', text: 'Create Kafka topic `order-events` with 3 partitions and key events by orderId.' },
      { id: 's4-2', text: 'Implement Transactional Outbox table inside order-service so DB & Kafka never diverge.' },
      { id: 's4-3', text: 'Build notification-service listening via @KafkaListener(groupId = "notify-svc").' },
      { id: 's4-4', text: 'Add processed_events idempotency table so replayed/duplicate events never send double emails.' },
      { id: 's4-5', text: 'Configure @RetryableTopic with exponential backoff and Dead Letter Topic (order-events.DLT).' },
      { id: 's4-6', text: 'Wire Saga compensation: PaymentFailed event releases reserved inventory and marks Order CANCELLED.' }
    ],
    folderTree: `shopstream-stage4-kafka/
├── order-service/         (Produces OrderCreated + Outbox)
├── inventory-service/     (Reserves / releases stock on events)
├── payment-service/       (Emits PaymentSucceeded / PaymentFailed)
├── notification-service/  (Consumer group: email/SMS + DLT)
└── analytics-service/     (Independent consumer group from offset 0)`,
    starterFile: 'OrderEvent.java',
    starterLang: 'java',
    starterCode: `public record OrderEvent(
  String eventId,       // Unique UUID for consumer idempotency
  String orderId,       // Used as Kafka partition key (ordering!)
  String type,          // ORDER_CREATED | PAYMENT_FAILED | ORDER_CANCELLED
  Instant occurredAt,
  long amountCents
) {}`,
    milestone: 'Stop notification-service for 2 minutes, place 10 orders, restart it — every single notification arrives with zero duplicates!'
  },
  {
    stage: 5,
    badge: 'Large Project',
    title: 'Containerized Local Cloud (Docker Compose)',
    size: 'Large',
    techs: ['Docker', 'Multi-Stage Build', 'Docker Compose', 'Volumes', 'Healthchecks'],
    whyAddNow: 'Running 5 Java apps + Postgres + Redis + Kafka manually takes 8 terminal tabs. One `docker compose up --build` reproduces the entire cloud on any laptop.',
    animation: {
      mode: 'hub',
      title: 'Stage 5 Architecture — Single-Command Docker Compose Cloud',
      steps: [
        {
          center: { label: 'docker compose', sub: 'Bridge Network', color: '#0ea5e9' },
          satellites: [
            { label: '5× Java JRE', sub: 'Multi-stage ~185MB', color: '#4ade80' },
            { label: 'PostgreSQL 16', sub: 'Named Volume', color: '#34d399' },
            { label: 'Kafka (KRaft)', sub: 'No ZooKeeper!', color: '#fbbf24' },
            { label: 'Redis 7', sub: 'Healthchecked', color: '#fb7185' }
          ],
          active: [0, 1, 2, 3, 4],
          packetLabel: 'docker compose up',
          caption: 'Step 1 — Lean non-root multi-stage images start in dependency order once Postgres, Redis, and Kafka pass healthchecks.'
        }
      ]
    },
    tasks: [
      { id: 's5-1', text: 'Add a multi-stage, non-root Dockerfile (Maven builder → Temurin 21 JRE Alpine) to every service.' },
      { id: 's5-2', text: 'Optimize layer caching by copying pom.xml + running dependency:go-offline before src/.' },
      { id: 's5-3', text: 'Write root docker-compose.yml wiring Gateway, services, Postgres, Redis, and KRaft Kafka.' },
      { id: 's5-4', text: 'Add named volumes for DB persistence + healthchecks with depends_on: condition: service_healthy.' },
      { id: 's5-5', text: 'Verify entire platform boots cleanly on a fresh machine with zero manual installs besides Docker.' }
    ],
    folderTree: `shopstream-stage5-docker/
├── docker-compose.yml
├── .env.example          (Never commit real secrets!)
├── api-gateway/Dockerfile
├── order-service/Dockerfile
├── product-service/Dockerfile
├── payment-service/Dockerfile
└── notification-service/Dockerfile`,
    starterFile: 'Dockerfile',
    starterLang: 'dockerfile',
    starterCode: `FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
USER app
COPY --from=build /app/target/*.jar /app/app.jar
ENTRYPOINT ["java", "-XX:+UseZGC", "-jar", "/app/app.jar"]`,
    milestone: 'One command launches your complete 5-service event-driven platform with persistent data and clean DNS.'
  },
  {
    stage: 6,
    badge: 'Production Capstone',
    title: 'Jenkins CI/CD → AWS EKS (Kubernetes)',
    size: 'Enterprise Capstone',
    techs: ['Kubernetes', 'AWS EKS', 'Jenkins CI/CD', 'RDS + S3 + ECR', 'IAM + CloudWatch'],
    whyAddNow: 'Transform your local Compose stack into a resilient, auto-scaling, zero-downtime production cloud platform with automated testing, security scans, and observability.',
    animation: {
      mode: 'pipeline',
      title: 'Stage 6 Final Production Capstone — Git Push to Global Users',
      steps: [
        {
          nodes: [
            { id: 'git', label: 'GitHub Push', sub: 'PR / Main', color: '#22d3ee' },
            { id: 'jk', label: 'Jenkins CI', sub: 'Test + Scan', color: '#fb7185' },
            { id: 'ecr', label: 'AWS ECR', sub: 'SHA Image', color: '#fb923c' },
            { id: 'eks', label: 'AWS EKS (K8s)', sub: 'HPA + Rolling', color: '#6366f1' },
            { id: 'aws', label: 'RDS + S3 + CW', sub: 'Private VPC', color: '#34d399' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Trigger' },
          caption: 'Step 1 — Merging a PR triggers Jenkins to run unit + Testcontainers tests, SonarQube analysis, and Trivy image CVE scan.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Push SHA Tag' },
          caption: 'Step 2 — Verified immutable Docker images are tagged with Git SHA and pushed to private AWS ECR repositories.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Zero-Downtime' },
          caption: 'Step 3 — EKS rolls out v2 pods only after Actuator readiness probes pass; HPA scales pods automatically during flash sales.'
        },
        {
          activeIndex: 4,
          packet: { from: 3, to: 4, label: 'Private Subnet' },
          caption: 'Step 4 — RDS Multi-AZ Postgres & MSK Kafka stay locked in private subnets; invoices save to S3 via IAM Role; CloudWatch alerts on p99 latency!'
        }
      ]
    },
    tasks: [
      { id: 's6-1', text: 'Provision AWS VPC (public ALB subnet + private EKS/RDS subnets) via Terraform.' },
      { id: 's6-2', text: 'Write Kubernetes Deployments (requests/limits, readiness/liveness probes), Services, Ingress & HPA.' },
      { id: 's6-3', text: 'Store DB creds in AWS Secrets Manager (zero plaintext secrets in Git or YAML!).' },
      { id: 's6-4', text: 'Store generated PDF order invoices in Amazon S3 using pod IAM Role (IRSA).' },
      { id: 's6-5', text: 'Create Jenkinsfile automating mvn verify → Trivy scan → Docker ECR push → kubectl rollout status.' },
      { id: 's6-6', text: 'Configure Prometheus/Grafana or CloudWatch alarms for 5xx rate, p99 latency, and Kafka consumer lag.' }
    ],
    folderTree: `shopstream-stage6-prod/
├── Jenkinsfile
├── terraform/
│   ├── vpc.tf            (Public + Private subnets)
│   ├── eks.tf            (Cluster + IAM IRSA)
│   └── rds-s3-ecr.tf     (Managed DB, Invoices bucket, ECR)
└── k8s/
    ├── ingress.yaml      (AWS ALB + HTTPS TLS)
    ├── order-deploy.yaml (Probes + RollingUpdate)
    └── order-hpa.yaml    (Auto-scale 2 → 10 pods)`,
    starterFile: 'Jenkinsfile',
    starterLang: 'groovy',
    starterCode: `pipeline {
  agent any
  environment {
    TAG = "\${GIT_COMMIT.take(7)}"
    REG = '123456789.dkr.ecr.us-east-1.amazonaws.com'
  }
  stages {
    stage('Test')   { steps { sh 'mvn -B clean verify' } }
    stage('Build')  { steps { sh "docker build -t \$REG/order-service:\$TAG ./order-service" } }
    stage('Scan')   { steps { sh "trivy image --exit-code 1 --severity HIGH,CRITICAL \$REG/order-service:\$TAG" } }
    stage('Push')   { steps { sh "docker push \$REG/order-service:\$TAG" } }
    stage('Deploy') { steps { sh "kubectl set image deploy/order-service order-service=\$REG/order-service:\$TAG" } }
  }
}`,
    milestone: 'Full enterprise ShopStream platform: from pure Java CLI to automated CI/CD deploying event-driven microservices onto AWS EKS!'
  }
];
