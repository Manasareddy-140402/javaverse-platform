// Phase 3 & 4 Real-Time Production Extensions:
// Microservices (+3), Kafka (+3), Docker (+2), Kubernetes (+3), CI/CD & Jenkins (+3), AWS (+3)

export const PHASE34_EXTRA_TOPICS = {
  microservices: [
    {
      id: 'ms-discovery-config',
      title: 'Service Discovery, Load Balancing & Config',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'See how services find each other dynamically without hardcoded IPs — comparing legacy Eureka vs native Kubernetes DNS and externalized config.',
      animation: {
        mode: 'hub',
        title: 'Dynamic Service Discovery (K8s DNS / Load Balancing)',
        steps: [
          {
            center: { label: 'K8s CoreDNS', sub: 'order-service.prod', color: '#a78bfa' },
            satellites: [
              { label: 'Pod 10.0.1.4', sub: 'Healthy ✓', color: '#34d399' },
              { label: 'Pod 10.0.1.9', sub: 'Healthy ✓', color: '#34d399' },
              { label: 'Pod 10.0.2.7', sub: 'Draining...', color: '#fbbf24' },
              { label: 'ConfigMap', sub: 'Env & Timeouts', color: '#38bdf8' }
            ],
            active: [0, 1, 2, 4],
            packetLabel: 'http://order-service',
            caption: 'Step 1 — Pods never hardcode IPs! Services call `http://order-service:8080`, and Kubernetes DNS + kube-proxy automatically load-balances across healthy endpoints.'
          }
        ]
      },
      pillars: {
        importance: 'In cloud auto-scaling, instances appear and disappear every minute. Hardcoding host IPs breaks instantly on the first deploy.',
        why: 'Centralized DNS/discovery + externalized configuration lets you run ONE immutable Docker image across dev, staging, and prod.',
        where: ['AWS EKS CoreDNS, AWS Cloud Map, legacy Spring Cloud Eureka + Config Server'],
        how: {
          intro: 'Inject service URLs via environment variables with safe timeouts on Spring `RestClient`:',
          file: 'HttpClientsConfig.java',
          lang: 'java',
          code: `@Bean
RestClient paymentRestClient(@Value("\${clients.payment.url}") String baseUrl) {
  var factory = new SimpleClientHttpRequestFactory();
  factory.setConnectTimeout(Duration.ofSeconds(2));
  factory.setReadTimeout(Duration.ofSeconds(3)); // ALWAYS set timeouts!
  return RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
}`
        },
        conditions: {
          useWhen: [
            'Kubernetes DNS + ConfigMaps/Secrets: default when running on EKS/GKE/AKS',
            'Spring Cloud Eureka: non-Kubernetes VM fleets needing client-side discovery'
          ],
          avoidWhen: ['Do NOT run Eureka inside Kubernetes — it duplicates what K8s Services already do natively!'],
          alternatives: 'AWS Cloud Map, HashiCorp Consul, Envoy / Istio service mesh.'
        }
      },
      practice: {
        task: 'Replace a hardcoded `http://localhost:8084` URL with `clients.payment.url: ${PAYMENT_SERVICE_URL:http://localhost:8084}` and add a 2s connect / 3s read timeout.',
        solution: 'Binding via `@Value` + env fallback works locally with zero config and overrides cleanly inside Docker Compose & Kubernetes!'
      },
      projectLink: { stage: 5, text: 'Stage 5 resolves services via Docker DNS (`http://payment-service:8084`) and Stage 6 via K8s Service DNS.' },
      quiz: {
        question: 'Why should you normally skip deploying Netflix Eureka when running microservices on Kubernetes?',
        options: [
          'Kubernetes Services and CoreDNS already provide dynamic service discovery, health-aware routing, and load balancing natively.',
          'Eureka cannot discover Java 21 applications.',
          'Kubernetes blocks all HTTP requests between pods.'
        ],
        correctIndex: 0,
        explanation: 'Reusing native Kubernetes discovery removes extra servers, memory overhead, and duplicate failure points.'
      }
    },
    {
      id: 'ms-tracing-logging',
      title: 'Distributed Tracing, Correlation IDs & Logs',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Follow ONE checkout request jumping across 5 microservices, Kafka, and PostgreSQL using a single OpenTelemetry `traceId` in JSON logs.',
      animation: {
        mode: 'pipeline',
        title: 'Single Trace ID Flowing Across 5 Services (traceId=9f2a)',
        steps: [
          {
            nodes: [
              { id: 'g', label: 'API Gateway', sub: 'Span 1 · 2ms', color: '#a78bfa' },
              { id: 'o', label: 'Order Svc', sub: 'Span 2 · 18ms', color: '#4ade80' },
              { id: 'p', label: 'Payment Svc', sub: 'Span 3 · 410ms!', color: '#fb7185' },
              { id: 'k', label: 'Kafka + Notify', sub: 'Span 4 · 12ms', color: '#fbbf24' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 2, label: 'traceId=9f2a' },
            caption: 'Step 1 — W3C `traceparent` header propagates `traceId=9f2a` automatically across HTTP & Kafka. Instantly spot that Payment Svc ate 410ms out of 442ms!'
          }
        ]
      },
      pillars: {
        importance: 'Searching plain-text logs across 20 pods during an outage is impossible without a shared `traceId` tying every service’s logs together.',
        why: 'A single slow downstream service masquerades as "the whole site is slow". Distributed traces pinpoint the exact slow span or SQL query in seconds.',
        where: ['OpenTelemetry + Grafana Tempo/Loki, AWS X-Ray + CloudWatch Logs, Datadog, ELK'],
        how: {
          intro: 'Emit structured JSON logs containing `traceId` & `spanId` via Spring Boot 3 Micrometer Tracing:',
          file: 'application.yml',
          lang: 'yaml',
          code: `management:
  tracing:
    sampling:
      probability: 1.0 # Lower to 0.1 (10%) on massive traffic to control cost!
logging:
  pattern:
    level: "%5p [trace=%X{traceId:-},span=%X{spanId:-}]"`
        },
        conditions: {
          useWhen: ['Every multi-service system (2+ services or Kafka pipelines)'],
          avoidWhen: ['Never log passwords, JWTs, credit card numbers, or raw SSNs in structured logs (PII leak!)'],
          alternatives: 'OpenTelemetry Java Agent (zero-code automatic instrumentation).'
        }
      },
      practice: {
        task: 'Add a servlet filter setting `MDC.put("correlationId", headerOrUuid)` and clearing `MDC.clear()` in a `finally` block so thread pools never leak IDs across requests.',
        solution: 'Always wrap `chain.doFilter(req, res)` in `try { ... } finally { MDC.remove("correlationId"); }`!'
      },
      projectLink: { stage: 6, text: 'Stage 6 exports traces & structured JSON logs to CloudWatch / Grafana Tempo.' },
      quiz: {
        question: 'Why must you call `MDC.clear()` (or `remove`) inside a `finally` block after each HTTP request?',
        options: [
          'Tomcat reuses threads across requests — stale MDC IDs would pollute the next user’s logs.',
          'Otherwise Java refuses to compile the servlet filter.',
          'It speeds up JSON serialization by 10×.'
        ],
        correctIndex: 0,
        explanation: 'MDC stores context in a ThreadLocal; pooled threads carry old values into future requests unless cleared.'
      }
    },
    {
      id: 'ms-cqrs-locks',
      title: 'CQRS, Cache Stampede & Distributed Locks',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Separate heavy read models from transactional write models (CQRS) and stop flash-sale cache stampedes using Redis locking / jittered TTLs.',
      animation: {
        mode: 'compare',
        title: 'Cache Stampede vs Protected Read Model (CQRS / Jitter)',
        steps: [
          {
            leftTitle: 'Stampede! (10k Req/s)',
            leftItems: ['Hot cache key expires at 12:00', '10,000 reqs ALL miss Redis', 'Postgres melts down!'],
            rightTitle: 'Jitter + Single-Flight Lock',
            rightItems: ['TTL = 10 min + random(0..60s)', '1 request refills cache', '9,999 wait or read stale!'],
            activeSide: 'right',
            metric: 'Protects DB from synchronized expiry cliffs',
            caption: 'Step 1 — Adding random jitter to TTLs and coalescing rebuilds prevents sudden thundering herds from crashing your primary database.'
          }
        ]
      },
      pillars: {
        importance: 'Flash sales and viral launches fail most often not from normal traffic, but from synchronized cache expiries or double-executed cron jobs across 5 pods.',
        why: 'CQRS scales read-heavy search/dashboards (Elasticsearch/Postgres replica) independently from strict write consistency.',
        where: ['Preventing duplicate `@Scheduled` jobs across replicas (ShedLock), e-commerce search indexes'],
        how: {
          intro: 'Prevent duplicate cron jobs running on 5 Kubernetes pods simultaneously using ShedLock:',
          file: 'InvoiceCleanupJob.java',
          lang: 'java',
          code: `@Scheduled(cron = "0 0 * * * *")
@SchedulerLock(name = "cleanupUnpaidOrders", lockAtMostFor = "PT10M", lockAtLeastFor = "PT1M")
public void cleanupExpiredOrders() {
  // Guaranteed to execute on ONLY ONE Kubernetes pod at a time!
  orderService.expireOlderThan(Duration.ofHours(24));
}`
        },
        conditions: {
          useWhen: [
            'ShedLock / Postgres advisory lock: scheduled jobs running across multiple replicas',
            'CQRS: read shape drastically differs from write shape (e.g., Elasticsearch product search)'
          ],
          avoidWhen: ['Do NOT use full Event Sourcing + CQRS for simple CRUD apps — huge complexity tax!'],
          alternatives: 'Kubernetes CronJob (runs 1 single pod on schedule without ShedLock!).'
        }
      },
      practice: {
        task: 'Add jitter `Duration.ofMinutes(10).plusSeconds(random.nextInt(120))` to cache writes so 500 preloaded products never expire simultaneously.',
        solution: 'Spreading expiry across a 2-minute window flattens DB refill spikes completely.'
      },
      projectLink: { stage: 4, text: 'Stage 4 projects `order-events` into an independent read-only analytics consumer (lightweight CQRS!).' },
      quiz: {
        question: 'If a Spring Boot app runs 4 replicas with `@Scheduled(cron = "...")`, how many times does the job run without distributed locking?',
        options: [
          '4 times simultaneously (once on every pod), risking duplicate emails or double billing.',
          'Exactly once automatically.',
          'Zero times until you install Kafka.'
        ],
        correctIndex: 0,
        explanation: 'Use ShedLock (DB/Redis lock) or a Kubernetes CronJob so clustered tasks execute only once.'
      }
    }
  ],
  kafka: [
    {
      id: 'kafka-replication-acks',
      title: 'Replication, ISR, acks=all & Zero Data Loss',
      level: 'Intermediate',
      duration: '14 min',
      summary: 'See how Kafka replicates partitions across brokers using Leader + Followers + In-Sync Replicas (ISR) so a dead server loses ZERO orders.',
      animation: {
        mode: 'pipeline',
        title: 'Kafka Durable Write with RF=3, min.insync.replicas=2, acks=all',
        steps: [
          {
            nodes: [
              { id: 'pr', label: 'Producer', sub: 'acks=all', color: '#fbbf24' },
              { id: 'b1', label: 'Broker 1 (Leader)', sub: 'Writes Log', color: '#34d399' },
              { id: 'b2', label: 'Broker 2 (ISR)', sub: 'Replica Sync', color: '#22d3ee' },
              { id: 'b3', label: 'Broker 3 (ISR)', sub: 'Backup Node', color: '#6366f1' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Order #99' },
            caption: 'Step 1 — Producer writes to Partition Leader (Broker 1). With `acks=0` or `acks=1`, losing Broker 1 before replication loses data!'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Replicate ISR' },
            caption: 'Step 2 — Leader waits until at least `min.insync.replicas=2` brokers confirm disk append, then returns ACK to Producer. Zero data loss!'
          }
        ]
      },
      pillars: {
        importance: 'Default producer settings can silently drop payment/order events during a single broker reboot or AWS AZ hiccup.',
        why: 'Combining Replication Factor = 3, `min.insync.replicas = 2`, and `acks = all` survives losing an entire broker node without losing committed events.',
        where: ['Financial ledgers, order event logs, audit trails, Amazon MSK Multi-AZ clusters'],
        how: {
          intro: 'Configure zero-data-loss idempotent producer in Spring Boot `application.yml`:',
          file: 'application.yml',
          lang: 'yaml',
          code: `spring:
  kafka:
    producer:
      acks: all # Wait for all In-Sync Replicas
      retries: 10
      properties:
        enable.idempotence: true # Prevents duplicates on network retry!
        max.in.flight.requests.per.connection: 5`
        },
        conditions: {
          useWhen: ['Critical business events (orders, payments, inventory) where losing 1 message is unacceptable'],
          avoidWhen: ['High-volume disposable click/debug metrics where `acks=1` trades tiny loss risk for lower latency'],
          alternatives: 'AWS MSK (managed Multi-AZ KRaft Kafka without ZooKeeper ops).'
        }
      },
      practice: {
        task: 'Calculate: With RF=3 and `min.insync.replicas=2`, how many brokers can fail simultaneously while writes with `acks=all` STILL succeed?',
        solution: '1 broker can fail (2 remain in-sync, meeting min=2). If 2 brokers die, writes safely reject instead of accepting un-replicated data.'
      },
      projectLink: { stage: 4, text: 'Stage 4 enables `acks=all` + `enable.idempotence=true` on ShopStream’s `order-service` producer.' },
      quiz: {
        question: 'Which Kafka producer setting combination prevents both silent data loss on broker crashes AND duplicate writes during retries?',
        options: [
          'acks=all with enable.idempotence=true (and topic RF=3, min.insync.replicas=2).',
          'acks=0 with retries=0.',
          'Setting partitions=1 on every broker.'
        ],
        correctIndex: 0,
        explanation: 'Idempotent producers assign sequence numbers while acks=all guarantees replication to in-sync followers.'
      }
    },
    {
      id: 'kafka-schema-registry',
      title: 'Schema Registry (Avro) & Safe Evolution',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Stop producers from breaking downstream consumers with surprise JSON renames by enforcing BACKWARD-compatible Avro/Protobuf contracts.',
      animation: {
        mode: 'pipeline',
        title: 'Schema Registry Guarding Kafka Compatibility',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'Producer v2', sub: 'New Field + Default', color: '#4ade80' },
              { id: 's2', label: 'Schema Registry', sub: 'BACKWARD Check', color: '#a78bfa' },
              { id: 's3', label: 'Kafka Broker', sub: 'Compact Binary + ID', color: '#fbbf24' },
              { id: 's4', label: 'Consumer v1', sub: 'Still Works! ✓', color: '#22d3ee' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Validate Schema' },
            caption: 'Step 1 — Removing a required field or renaming `amount` fails compatibility check BEFORE publishing a single broken message!'
          },
          {
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'Schema ID #4' },
            caption: 'Step 2 — Adding an optional field WITH a default value passes, so old consumers keep reading seamlessly while new payloads stay tiny!'
          }
        ]
      },
      pillars: {
        importance: 'Free-form JSON lets Team A rename `totalAmount` to `amountCents` and silently crash 6 downstream consumer services.',
        why: 'Schema Registry versions event contracts centrally and blocks incompatible schema changes before deployment.',
        where: ['Multi-team enterprise Kafka platforms (Confluent Schema Registry, AWS Glue Schema Registry)'],
        how: {
          intro: 'Define evolving Avro contract with a safe default on new fields:',
          file: 'OrderEvent.avsc',
          lang: 'json',
          code: `{
  "type": "record",
  "name": "OrderEvent",
  "namespace": "com.shopstream.events",
  "fields": [
    { "name": "orderId", "type": "string" },
    { "name": "amountCents", "type": "long" },
    { "name": "couponCode", "type": ["null", "string"], "default": null }
  ]
}`
        },
        conditions: {
          useWhen: ['3+ teams sharing Kafka topics where contracts evolve independently'],
          avoidWhen: ['Tiny single-team prototype where JSON + versioned Java records suffice'],
          alternatives: 'Protobuf + Buf breaking-change checks, JSON Schema.'
        }
      },
      practice: {
        task: 'Decide which change is BACKWARD compatible: (a) adding optional field `currency` with default `"USD"`, (b) changing `amountCents` from `long` to `string`.',
        solution: '(a) SAFE — old events fill default `"USD"`. (b) BREAKING — create a new field or new topic version instead!'
      },
      projectLink: { stage: 4, text: 'Keep ShopStream `order-events` strictly additive so Analytics & Notify never crash on deploys.' },
      quiz: {
        question: 'Why must a newly added field in a BACKWARD-compatible Avro schema usually include a default value?',
        options: [
          'So new consumers can safely deserialize older historical messages that lacked the new field.',
          'Because Avro cannot store strings without defaults.',
          'To compress Kafka topics to 1 byte.'
        ],
        correctIndex: 0,
        explanation: 'Defaults allow consumers using the new schema to replay older messages seamlessly.'
      }
    },
    {
      id: 'kafka-streams-lag',
      title: 'Kafka Streams, Windowing & Consumer Lag',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Process live rolling fraud/sales aggregations right inside Kafka Streams — and alert on Consumer Lag before queues silently fall hours behind.',
      animation: {
        mode: 'kafka',
        title: 'Monitoring Consumer Lag (Latest Offset − Committed Offset)',
        steps: [
          {
            caption: 'Step 1 — Healthy: Consumer commits offset 2 right behind producer offset 2 (Lag = 0). Real-time processing!',
            partitions: [
              { id: 'P0', msgs: ['#0 o1', '#1 o2', '#2 o3'], offset: 2 },
              { id: 'P1', msgs: ['#0 o4', '#1 o5'], offset: 1 }
            ],
            consumers: ['Lag: 0 (Healthy ✓)', 'Lag: 0 (Healthy ✓)'],
            activePart: 0,
            incoming: 'Lag = 0'
          },
          {
            caption: 'Step 2 — Spike! Producer bursts ahead while consumer slows down (Lag climbing!). Scale replicas (up to partition count) or alert via KEDA!',
            partitions: [
              { id: 'P0', msgs: ['#0 o1', '#1 o2', '#2 o3', '#3 o4'], offset: 1 },
              { id: 'P1', msgs: ['#0 o5', '#1 o6', '#2 o7'], offset: 0 }
            ],
            consumers: ['LAG = 2 ⚠️ Scale!', 'LAG = 2 ⚠️ Scale!'],
            activePart: 1,
            incoming: 'Autoscale Consumers!'
          }
        ]
      },
      pillars: {
        importance: 'Your app can show 200 OK while Kafka consumers silently lag 4 hours behind — delaying every customer email and fraud alert.',
        why: 'Consumer Lag (`end_offset - committed_offset`) is the #1 golden health metric of any event-driven backend.',
        where: ['Real-time fraud windows (>5 failed payments in 1 min), live revenue dashboards, KEDA autoscaling'],
        how: {
          intro: 'Count orders per minute using a tumbling window in Kafka Streams:',
          file: 'OrderMetricsStream.java',
          lang: 'java',
          code: `builder.<String, OrderEvent>stream("order-events")
  .groupByKey()
  .windowedBy(TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(1)))
  .count()
  .toStream()
  .to("orders-per-minute-alerts");`
        },
        conditions: {
          useWhen: ['Stateful stream aggregations, joins, and real-time sliding/tumbling alerts without a separate Spark cluster'],
          avoidWhen: ['Ad-hoc historical SQL over petabytes — use ClickHouse / BigQuery / Athena instead!'],
          alternatives: 'Apache Flink for ultra-complex multi-stream event-time analytics.'
        }
      },
      practice: {
        task: 'Monitor Prometheus metric `kafka_consumer_records_lag_max` and design an alert rule firing when lag stays > 1,000 messages for 5 minutes.',
        solution: 'Also pre-create enough partitions (e.g., 6–12) so consumer pods can scale horizontally when lag climbs!'
      },
      projectLink: { stage: 6, text: 'Stage 6 monitors Kafka consumer lag in CloudWatch / Prometheus & can autoscale workers via KEDA.' },
      quiz: {
        question: 'What does rising Kafka Consumer Lag indicate?',
        options: [
          'Producers are publishing messages faster than the consumer group can process and commit them.',
          'Kafka ran out of partition numbers permanently.',
          'All consumers are completely idle with nothing to read.'
        ],
        correctIndex: 0,
        explanation: 'Sustained lag growth means you need faster processing, batching, or more consumer instances (up to partition count).'
      }
    }
  ],
  docker: [
    {
      id: 'docker-jvm-security',
      title: 'JVM Container Memory Tuning & Security Hardening',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Prevent mysterious Kubernetes `OOMKilled (Exit 137)` crashes by sizing JVM heap relative to container cgroup limits (`MaxRAMPercentage`).',
      animation: {
        mode: 'compare',
        title: 'Container Memory (1 GiB Limit): Default vs Proper JVM Tuning',
        steps: [
          {
            leftTitle: 'Wrong: -Xmx1024m (OOMKilled!)',
            leftItems: ['Heap alone takes 1024 MB', '+ Metaspace + Threads + GC = 1.3 GB', 'Linux kills pod: Exit 137!'],
            rightTitle: 'Right: MaxRAMPercentage=70',
            rightItems: ['Heap caps cleanly at ~700 MB', '~300 MB left for Metaspace/Netty', 'Zero surprise OOMKills!'],
            activeSide: 'right',
            metric: 'Leave 25–30% headroom for non-heap JVM memory!',
            caption: 'Step 1 — Heap is NOT all of Java’s RAM! Leaving 25–30% headroom prevents the Linux OOM killer from terminating healthy pods.'
          }
        ]
      },
      pillars: {
        importance: 'Setting `-Xmx` equal to the Kubernetes memory limit guarantees random `Exit 137` restarts under peak traffic.',
        why: 'JVM uses off-heap memory for thread stacks, Metaspace, Direct Buffers (Netty/Kafka), and GC structures on top of Heap.',
        where: ['Every Java Docker image deployed on ECS, EKS, GKE, or Cloud Run'],
        how: {
          intro: 'Set container-aware memory flags and read-only best practices in Dockerfile:',
          file: 'Dockerfile.prod',
          lang: 'dockerfile',
          code: `FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app
COPY --chown=app:app app.jar app.jar
ENV JAVA_OPTS="-XX:MaxRAMPercentage=70.0 -XX:+UseG1GC -XX:+HeapDumpOnOutOfMemoryError"
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]`
        },
        conditions: {
          useWhen: ['Every production Java container image — always use `exec` so Java receives SIGTERM directly for graceful shutdown!'],
          avoidWhen: ['Never run as root, never copy `.env` or secrets into image layers (they stay in git/image history forever!).'],
          alternatives: 'Google Distroless Java images (no shell, minimal CVEs).'
        }
      },
      practice: {
        task: 'Why is `exec java ...` important inside `sh -c` entrypoint? Verify how SIGTERM reaches PID 1 during a Kubernetes pod shutdown.',
        solution: 'Without `exec`, `sh` stays PID 1 and swallows SIGTERM, causing K8s to wait 30s and brutally `SIGKILL` in-flight requests!'
      },
      projectLink: { stage: 5, text: 'Stage 5 Dockerfiles run non-root Alpine JRE with `MaxRAMPercentage=70.0`.' },
      quiz: {
        question: 'If a Kubernetes container has a memory limit of `1Gi`, why is setting `-Xmx1024m` dangerous?',
        options: [
          'Non-heap memory (Metaspace, thread stacks, Netty buffers) pushes total RSS past 1Gi, triggering Linux OOMKilled (Exit 137).',
          'Java caps heap to 10 MB when `-Xmx` matches the limit.',
          'Docker refuses to start containers with `-Xmx` flags.'
        ],
        correctIndex: 0,
        explanation: 'Always reserve ~25–30% container memory for non-heap overhead using `-XX:MaxRAMPercentage=70.0`.'
      }
    },
    {
      id: 'docker-debug-multiarch',
      title: 'Debugging Containers, Logs & Multi-Arch Builds',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Debug broken containers fast with `docker logs`, `exec`, `stats`, and `buildx` so Apple Silicon M-series images run cleanly on AWS Linux AMD64/Graviton.',
      animation: {
        mode: 'pipeline',
        title: 'Multi-Arch Image Build (Mac ARM64 + AWS Graviton + Intel AMD64)',
        steps: [
          {
            nodes: [
              { id: 'd1', label: 'buildx Build', sub: 'Mac Laptop', color: '#0ea5e9' },
              { id: 'd2', label: 'linux/amd64', sub: 'Intel Cloud', color: '#6366f1' },
              { id: 'd3', label: 'linux/arm64', sub: 'AWS Graviton', color: '#34d399' },
              { id: 'd4', label: 'ECR Manifest', sub: 'Single Tag!', color: '#fbbf24' }
            ],
            activeIndex: 3,
            packet: { from: 0, to: 3, label: 'No exec format error!' },
            caption: 'Step 1 — Building on an M-series Mac creates ARM64 images that crash on Intel EC2 nodes with `exec format error`. `buildx` publishes both under one tag!'
          }
        ]
      },
      pillars: {
        importance: 'Saves hours of confusing `exec format error` and blind container restart loops.',
        why: 'Production servers mix x86_64 and cheaper ARM64 Graviton instances; knowing core Docker debug commands cuts MTTR dramatically.',
        where: ['Daily local debugging, CI multi-arch builds pushing to AWS ECR / GitHub Container Registry'],
        how: {
          intro: 'Essential daily Docker troubleshooting & multi-arch commands:',
          file: 'docker-cheatsheet.sh',
          lang: 'bash',
          code: `# Check live CPU/RAM usage & exit codes
docker ps -a
docker stats --no-stream
docker logs -f --tail 100 order-service
docker inspect order-service --format '{{.State.ExitCode}} {{.State.OOMKilled}}'

# Build multi-arch image so Mac ARM64 & AWS x86/Graviton both work!
docker buildx build --platform linux/amd64,linux/arm64 -t myrepo/order:v1 --push .`
        },
        conditions: {
          useWhen: ['Every team using both Apple Silicon laptops and Linux cloud servers'],
          avoidWhen: ['Remember `.dockerignore` (exclude `.git`, `target/`, `node_modules/`) so builds stay fast!'],
          alternatives: 'Jib Maven Plugin (builds JVM images directly to ECR without needing Docker daemon!).'
        }
      },
      practice: {
        task: 'Write a `.dockerignore` excluding `.git`, `*.md`, `target/`, and `.env*` and compare image build context size before/after.',
        solution: 'Skipping `.git` and `target/` shrinks Docker build context from hundreds of MB down to a few KB!'
      },
      projectLink: { stage: 5, text: 'Add `.dockerignore` and verify containers locally with `docker compose logs -f`.' },
      quiz: {
        question: 'What typically causes `exec /usr/bin/java: exec format error` when deploying a container built on an Apple Silicon Mac to an Intel x86 Linux server?',
        options: [
          'CPU architecture mismatch (ARM64 image running on AMD64 host) — fix with `docker buildx --platform linux/amd64,linux/arm64`.',
          'Missing `EXPOSE 8080` in the Dockerfile.',
          'Expired Maven license.'
        ],
        correctIndex: 0,
        explanation: 'Container images are OS-kernel portable, NOT CPU-instruction-set portable unless built as multi-arch.'
      }
    }
  ],
  kubernetes: [
    {
      id: 'k8s-helm-secrets-rbac',
      title: 'Helm Charts, ConfigMaps, External Secrets & RBAC',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Stop copy-pasting 15 YAML files per environment! Parameterize dev/stage/prod releases with Helm and lock down cluster permissions with RBAC.',
      animation: {
        mode: 'pipeline',
        title: 'Helm Template Rendering One Chart for Dev, Staging & Prod',
        steps: [
          {
            nodes: [
              { id: 'h1', label: 'Chart Templates', sub: 'deployment.yaml', color: '#6366f1' },
              { id: 'h2', label: 'values-prod.yaml', sub: 'replicas: 5', color: '#fb923c' },
              { id: 'h3', label: 'Secrets Manager', sub: 'ExternalSecret', color: '#fb7185' },
              { id: 'h4', label: 'EKS Release', sub: 'Versioned Rollback', color: '#34d399' }
            ],
            activeIndex: 3,
            packet: { from: 1, to: 3, label: 'helm upgrade' },
            caption: 'Step 1 — One Helm chart + small per-env values file eliminates YAML drift and gives instant `helm rollback`!'
          }
        ]
      },
      pillars: {
        importance: 'Copy-pasting raw YAML between environments guarantees config drift and accidental prod outages.',
        why: 'Helm versions releases as a unit; External Secrets syncs encrypted creds from AWS Secrets Manager so zero passwords ever sit in Git!',
        where: ['Production EKS/GKE fleets, installing Prometheus/Grafana/Ingress via official Helm charts'],
        how: {
          intro: 'Deploy & roll back cleanly with Helm CLI:',
          file: 'helm-release.sh',
          lang: 'bash',
          code: `# Atomic upgrade: rolls back automatically if readiness probes fail!
helm upgrade --install order-service ./charts/order-service \
  -n prod -f values-prod.yaml --set image.tag=9f3c2a --atomic --timeout 3m

# Instant rollback to previous release
helm rollback order-service 1 -n prod`
        },
        conditions: {
          useWhen: ['Deploying the same microservice across dev, staging, and prod with minor value differences'],
          avoidWhen: ['Never store raw Secrets in Git! Use SealedSecrets or External Secrets Operator + AWS Secrets Manager.'],
          alternatives: 'Kustomize (patch-based templating built right into `kubectl`).'
        }
      },
      practice: {
        task: 'Create a least-privilege RBAC `Role` granting a CI/CD service account ONLY `get, list, patch` on `deployments` inside namespace `staging` (never `cluster-admin`!).',
        solution: 'Bind a namespace-scoped `Role` (not `ClusterRole`) via `RoleBinding` to keep blast radius tiny.'
      },
      projectLink: { stage: 6, text: 'Stage 6 templates ShopStream microservices per environment without hardcoding secrets.' },
      quiz: {
        question: 'Why does `--atomic` make `helm upgrade` dramatically safer in production?',
        options: [
          'If new pods fail readiness probes within the timeout, Helm automatically rolls back to the last healthy release.',
          'It encrypts container images with AES-256.',
          'It deletes old Docker Hub repositories.'
        ],
        correctIndex: 0,
        explanation: 'Atomic releases prevent leaving broken half-rolled-out deployments running.'
      }
    },
    {
      id: 'k8s-stateful-netpol',
      title: 'StatefulSets, NetworkPolicies & Zero-Trust Pods',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Know why databases/Kafka need StatefulSets (stable IDs + persistent disks) instead of Deployments — and lock down pod-to-pod traffic with NetworkPolicies.',
      animation: {
        mode: 'compare',
        title: 'Stateless Deployment vs StatefulSet + NetworkPolicy',
        steps: [
          {
            leftTitle: 'Deployment (Spring APIs)',
            leftItems: ['Interchangeable random pod IDs', 'Shared nothing / ephemeral disk', 'Scale up/down in any order'],
            rightTitle: 'StatefulSet (Kafka / DBs)',
            rightItems: ['Stable DNS: kafka-0, kafka-1', 'Own dedicated PVC disk per pod', 'Ordered graceful startup'],
            activeSide: 'both',
            metric: 'Rule: Prefer managed RDS/MSK on cloud when possible!',
            caption: 'Step 1 — Use Deployments for stateless Java microservices; StatefulSets only when stable network identity and persistent storage per pod are mandatory.'
          }
        ]
      },
      pillars: {
        importance: 'By default inside Kubernetes, ANY compromised pod (like a frontend widget) can talk directly to EVERY backend & DB pod unless NetworkPolicies block it!',
        why: 'Zero-trust NetworkPolicies enforce "only `order-service` may call `payment-service` on port 8084".',
        where: ['Fintech/enterprise EKS clusters meeting SOC2/PCI compliance, self-hosted Kafka (Strimzi)'],
        how: {
          intro: 'Allow ONLY `order-service` pods to reach `payment-service` port 8084:',
          file: 'payment-netpol.yaml',
          lang: 'yaml',
          code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-only-order-to-payment
spec:
  podSelector:
    matchLabels: { app: payment-service }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: order-service }
      ports: [{ protocol: TCP, port: 8084 }]`
        },
        conditions: {
          useWhen: ['Strict internal service isolation (PCI/healthcare/enterprise), self-hosted stateful workloads'],
          avoidWhen: ['On AWS, managed RDS + MSK is usually far safer and easier than running DB StatefulSets yourself!'],
          alternatives: 'AWS Security Groups for Pods, Cilium eBPF policies.'
        }
      },
      practice: {
        task: 'Write a default-deny ingress NetworkPolicy in namespace `prod`, then explicitly allow ALB Ingress → `api-gateway` and `api-gateway` → `order-service`.',
        solution: 'Use `podSelector: {}` with `policyTypes: [Ingress]` and no `ingress:` rules for default-deny, then layer explicit allow policies.'
      },
      projectLink: { stage: 6, text: 'Apply zero-trust NetworkPolicies isolating `payment-service` in ShopStream prod.' },
      quiz: {
        question: 'What happens to pod-to-pod network access in a default Kubernetes cluster with NO NetworkPolicies?',
        options: [
          'All pods can freely communicate with all other pods across namespaces unless restricted by NetworkPolicies.',
          'All pods are completely blocked from talking to each other.',
          'Only Java pods can communicate.'
        ],
        correctIndex: 0,
        explanation: 'Kubernetes networks are flat/open by default; NetworkPolicies implement least-privilege traffic firewalling.'
      }
    },
    {
      id: 'k8s-pdb-graceful',
      title: 'Graceful Shutdown, PDB & KEDA Autoscaling',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Eliminate 502 errors during deploys and node upgrades with Spring `server.shutdown=graceful`, `preStop` sleep, PodDisruptionBudgets, and Kafka-lag KEDA scaling.',
      animation: {
        mode: 'pipeline',
        title: 'Zero-502 Graceful Pod Termination Sequence',
        steps: [
          {
            nodes: [
              { id: 'g1', label: 'SIGTERM Sent', sub: 'Pod Terminating', color: '#fbbf24' },
              { id: 'g2', label: 'preStop Sleep', sub: '5s Drain LB', color: '#fb923c' },
              { id: 'g3', label: 'Finish In-Flight', sub: 'Graceful 25s', color: '#22d3ee' },
              { id: 'g4', label: 'Exit 0 Clean', sub: 'Zero 502 Errors!', color: '#34d399' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: '0 Dropped Reqs' },
            caption: 'Step 1 — Without `preStop` + graceful shutdown, ALB briefly sends requests to a dying pod, causing ugly 502 Bad Gateway spikes on every deploy!'
          }
        ]
      },
      pillars: {
        importance: 'Eliminates those mysterious "brief 502 errors whenever we deploy" bugs that plague real engineering teams.',
        why: 'Endpoints removal from load balancers is asynchronous with pod termination. A tiny `preStop` pause + graceful shutdown drains every in-flight checkout cleanly.',
        where: ['High-traffic EKS clusters undergoing rolling deploys and Karpenter/node upgrades'],
        how: {
          intro: 'Enable graceful shutdown in Spring Boot + add a `PodDisruptionBudget` protecting availability:',
          file: 'graceful-pdb.yaml',
          lang: 'yaml',
          code: `# Spring Boot application.yml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 25s
---
# Kubernetes PodDisruptionBudget
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: order-service-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: order-service }`
        },
        conditions: {
          useWhen: ['Every production deployment with 2+ replicas — protects against node maintenance wiping all pods at once'],
          avoidWhen: ['Do NOT set `minAvailable: 100%` (blocks cluster upgrades forever!)'],
          alternatives: 'KEDA (`ScaledObject`) to autoscale Kafka consumer pods based on consumer lag instead of CPU!'
        }
      },
      practice: {
        task: 'Pair `server.shutdown=graceful` (25s) with `terminationGracePeriodSeconds: 35` and `preStop: sleep 5` in your Deployment YAML.',
        solution: 'Ensure `terminationGracePeriodSeconds` is strictly greater than `preStop sleep + Spring shutdown timeout`!'
      },
      projectLink: { stage: 6, text: 'Add PDB + graceful shutdown to ShopStream EKS Deployments for truly zero-502 releases.' },
      quiz: {
        question: 'What does a Kubernetes `PodDisruptionBudget` (`minAvailable: 2`) guarantee?',
        options: [
          'Voluntary disruptions (like node drains/upgrades) will never leave fewer than 2 healthy matching pods running.',
          'Kubernetes buys 2 free cloud nodes from AWS.',
          'OutOfMemoryErrors can never kill pods.'
        ],
        correctIndex: 0,
        explanation: 'PDBs guard against cluster maintenance taking down all replicas simultaneously.'
      }
    }
  ],
  'cicd-jenkins': [
    {
      id: 'cicd-gitops-argocd',
      title: 'GitOps (ArgoCD) & Trunk-Based Development',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Stop giving Jenkins direct admin credentials to prod! Let ArgoCD continuously pull desired YAML from Git and auto-heal manual drift.',
      animation: {
        mode: 'pipeline',
        title: 'Pull-Based GitOps Workflow (CI Updates Git → ArgoCD Syncs EKS)',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'Jenkins / Actions', sub: 'Build → Push ECR', color: '#fb7185' },
              { id: 'c2', label: 'GitOps Repo', sub: 'tag: 9f3c2a', color: '#22d3ee' },
              { id: 'c3', label: 'ArgoCD (In EKS)', sub: 'Watches Git', color: '#6366f1' },
              { id: 'c4', label: 'Prod Cluster', sub: 'Self-Synced ✓', color: '#34d399' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: 'Auto Sync' },
            caption: 'Step 1 — CI only updates the image tag in Git. ArgoCD pulls changes inside the cluster — instant audit trail & `git revert` rollback!'
          }
        ]
      },
      pillars: {
        importance: 'Eliminates "who ran kubectl edit on prod Friday night?" and removes broad cluster-admin tokens from external CI servers.',
        why: 'Pull-based GitOps makes Git the single source of truth; if someone manually alters a deployment, ArgoCD flags OutOfSync or reverts it automatically.',
        where: ['Modern Kubernetes platform teams combining GitHub Actions/Jenkins (CI) + ArgoCD (CD)'],
        how: {
          intro: 'Declare an ArgoCD `Application` watching your `k8s/` folder:',
          file: 'shopstream-argocd.yaml',
          lang: 'yaml',
          code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shopstream-order
spec:
  source:
    repoURL: https://github.com/org/shopstream-gitops.git
    targetRevision: main
    path: prod/order-service
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated: { prune: true, selfHeal: true }`
        },
        conditions: {
          useWhen: ['Kubernetes clusters with 3+ services needing clean audits, RBAC isolation, and easy rollbacks'],
          avoidWhen: ['Single tiny app deploying to EC2/Heroku — simple push CD is faster!'],
          alternatives: 'FluxCD, Helm push from GitHub Actions.'
        }
      },
      practice: {
        task: 'Separate CI (app repo builds immutable SHA image) from CD (GitOps repo holding `prod/values.yaml` updated via PR).',
        solution: 'Rolling back production becomes one safe `git revert` commit — zero manual `kubectl` commands!'
      },
      projectLink: { stage: 6, text: 'Optional production upgrade: have Jenkins update the GitOps tag instead of calling `kubectl` directly.' },
      quiz: {
        question: 'In pull-based GitOps (ArgoCD), how do you roll back a bad Kubernetes production release?',
        options: [
          'Run `git revert` on the commit that bumped the image tag; ArgoCD automatically syncs the previous version.',
          'SSH into every Kubernetes node and edit Java files.',
          'Delete the entire EKS cluster and recreate it.'
        ],
        correctIndex: 0,
        explanation: 'Every deployment is a Git commit, giving complete history, PR approvals, and trivial rollback.'
      }
    },
    {
      id: 'cicd-devsecops',
      title: 'DevSecOps: SAST, Trivy CVE, Secrets & SBOM',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Shift security left into every PR: block leaked API keys (Gitleaks), vulnerable Log4j-style JARs (Trivy/OWASP), and insecure code before merge.',
      animation: {
        mode: 'pipeline',
        title: 'Automated DevSecOps Security Gates in CI',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'Gitleaks', sub: 'Block Secrets', color: '#fb7185' },
              { id: 's2', label: 'SonarQube', sub: 'SAST Code Bugs', color: '#fbbf24' },
              { id: 's3', label: 'Trivy Scan', sub: 'JAR + OS CVEs', color: '#fb923c' },
              { id: 's4', label: 'Cosign + SBOM', sub: 'Signed Image', color: '#34d399' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 3, label: 'Zero Critical CVEs' },
            caption: 'Step 1 — Security checks run automatically in 30 seconds on every PR instead of discovering a critical Log4Shell CVE after a breach!'
          }
        ]
      },
      pillars: {
        importance: 'One accidentally committed AWS key gets scraped by bots in under 2 minutes. Shift-left checks stop costly breaches automatically.',
        why: 'Fixing security bugs during PR review is 10× cheaper and safer than patching after deployment.',
        where: ['Every enterprise CI pipeline (GitHub Actions, Jenkins, GitLab CI)'],
        how: {
          intro: 'Fail CI automatically if CRITICAL/HIGH vulnerabilities exist inside a Docker image:',
          file: 'trivy-gate.sh',
          lang: 'bash',
          code: `# Scan built image & break pipeline on unpatched CRITICAL CVEs
trivy image --exit-code 1 --severity CRITICAL,HIGH --ignore-unfixed myrepo/order-service:9f3c2a

# Generate Software Bill of Materials (SBOM) for compliance audits
trivy image --format cyclonedx --output sbom.json myrepo/order-service:9f3c2a`
        },
        conditions: {
          useWhen: ['Every single public or production repository — especially secret scanning!'],
          avoidWhen: ['Avoid warning-fatigue: fail builds on CRITICAL/HIGH fixable issues, triage LOW issues asynchronously.'],
          alternatives: 'Dependabot / Renovate (automated PRs keeping Maven & Docker base images patched!).'
        }
      },
      practice: {
        task: 'Enable secret scanning (Gitleaks or GitHub Secret Protection) and Dependabot on your `javaverse-platform` repo.',
        solution: 'Add `.github/dependabot.yml` checking `github-actions` weekly so workflow versions stay patched automatically!'
      },
      projectLink: { stage: 6, text: 'Stage 6 Jenkinsfile blocks pushing images to ECR if Trivy detects HIGH/CRITICAL CVEs.' },
      quiz: {
        question: 'What is the goal of "Shift-Left Security" in CI/CD?',
        options: [
          'Catch leaked secrets, insecure code, and vulnerable dependencies early during coding/PR checks rather than after deployment.',
          'Disable security scanners in production.',
          'Move all servers to a single left-side AWS zone.'
        ],
        correctIndex: 0,
        explanation: 'Automated early gates catch flaws when they are fastest and cheapest to fix.'
      }
    },
    {
      id: 'cicd-jenkins-vs-gh',
      title: 'Jenkins vs GitHub Actions & Shared Pipelines',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Compare self-hosted Jenkins (ephemeral K8s agents + Shared Libraries) with modern GitHub Actions so you pick the right CI tool for your team.',
      animation: {
        mode: 'compare',
        title: 'Jenkins (Self-Hosted) vs GitHub Actions (Managed)',
        steps: [
          {
            leftTitle: 'Jenkins (Classic Enterprise)',
            leftItems: ['Full plugin & custom VPC control', 'Maintain server, plugins & upgrades', 'Ephemeral K8s build agents'],
            rightTitle: 'GitHub Actions (Cloud Native)',
            rightItems: ['Zero server maintenance', 'Tight PR checks & marketplace', 'YAML right next to code'],
            activeSide: 'both',
            metric: 'Same concepts: Trigger → Test → Scan → Build → Deploy!',
            caption: 'Step 1 — Learn CI/CD concepts once! Moving between Jenkinsfile (Groovy) and GitHub Actions (YAML) takes just an afternoon.'
          }
        ]
      },
      pillars: {
        importance: 'Many enterprise Java banks still run Jenkins heavily, while startups & SaaS teams default to GitHub Actions. Engineers should understand both fluently.',
        why: 'Reusable Shared Libraries (Jenkins) and Reusable Workflows (GitHub Actions) stop copying 100-line pipelines across 40 microservices.',
        where: ['Notice THIS very JavaVerse site deploys automatically via `.github/workflows/pages.yml`!'],
        how: {
          intro: 'Minimal GitHub Actions CI for Java 21 + Maven with fast dependency caching:',
          file: '.github/workflows/ci.yml',
          lang: 'yaml',
          code: `name: Java CI
on: [push, pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: "21", cache: maven }
      - run: mvn -B verify`
        },
        conditions: {
          useWhen: [
            'GitHub Actions: default for GitHub repos needing zero CI server ops',
            'Jenkins: strict air-gapped VPCs or existing large enterprise Shared Libraries'
          ],
          avoidWhen: ['Never install 80 random unmaintained Jenkins plugins on a single shared pet server!'],
          alternatives: 'GitLab CI, CircleCI, AWS CodePipeline.'
        }
      },
      practice: {
        task: 'Inspect this repo’s live `.github/workflows/pages.yml` and compare its steps with Stage 6’s `Jenkinsfile`.',
        solution: 'Both follow the exact same DAG pattern: Checkout → Setup/Test → Package Artifact → Deploy!'
      },
      projectLink: { stage: 6, text: 'Stage 6 provides the Jenkinsfile; you can run the identical steps in GitHub Actions!' },
      quiz: {
        question: 'Why do large teams use Jenkins Shared Libraries or GitHub Reusable Workflows across microservices?',
        options: [
          'To update build/security/deploy logic in ONE place instead of duplicating identical pipelines in 40 repos.',
          'Because Maven cannot run without a shared library.',
          'To bypass unit tests automatically.'
        ],
        correctIndex: 0,
        explanation: 'Centralized pipeline templates enforce consistent quality gates across every team.'
      }
    }
  ],
  aws: [
    {
      id: 'aws-messaging',
      title: 'AWS SQS, SNS, EventBridge vs Amazon MSK (Kafka)',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Avoid over-paying $1,000/month for Kafka when a $2/month serverless AWS SQS + SNS queue solves the exact same job!',
      animation: {
        mode: 'hub',
        title: 'SNS Fan-Out Pattern → Multiple Serverless SQS Queues',
        steps: [
          {
            center: { label: 'SNS Topic', sub: 'OrderPlaced Event', color: '#f59e0b' },
            satellites: [
              { label: 'SQS: email-q', sub: 'Auto Retries + DLQ', color: '#34d399' },
              { label: 'SQS: invoice-q', sub: 'Lambda PDF Gen', color: '#38bdf8' },
              { label: 'SQS: loyalty-q', sub: 'Add Points', color: '#a78bfa' },
              { label: 'MSK (Kafka)', sub: 'Replay / High Rate', color: '#fbbf24' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Zero Server Ops!',
            caption: 'Step 1 — SNS fans out one event to many SQS queues automatically. Choose MSK (Kafka) when you need durable event replay or ultra-high stream throughput!'
          }
        ]
      },
      pillars: {
        importance: 'Senior cloud engineers save companies tens of thousands of dollars annually by choosing serverless SQS/SNS over always-on clusters when replay isn’t needed.',
        why: 'SQS scales to zero cost and requires zero broker patching, partition rebalancing, or disk management.',
        where: ['Async email jobs, invoice generation, webhook retries, EventBridge cross-account rules'],
        how: {
          intro: 'Receive SQS messages cleanly in Spring Boot using **Spring Cloud AWS**:',
          file: 'EmailQueueListener.java',
          lang: 'java',
          code: `@SqsListener("shopstream-email-queue")
public void handleOrderEmail(OrderEvent event) {
  // Automatically deletes message on success; moves to DLQ after maxReceiveCount!
  emailService.sendConfirmation(event.orderId());
}`
        },
        conditions: {
          useWhen: [
            'SQS + SNS: simple job queues, fan-out, zero-ops AWS apps (pay per request!)',
            'Amazon MSK (Kafka): massive throughput, multi-day replay from offset 0, Kafka Streams'
          ],
          avoidWhen: ['Remember: SQS deletes messages once processed — if 3 new teams later ask to replay last month’s history, you need Kafka or S3 archival!'],
          alternatives: 'EventBridge for rich JSON content filtering across SaaS & AWS accounts.'
        }
      },
      practice: {
        task: 'Attach a Dead-Letter Queue (DLQ) with `maxReceiveCount: 3` to your SQS queue so poisoned orders never loop forever.',
        solution: 'Configure Redrive Policy on the main queue pointing to `shopstream-email-dlq` + CloudWatch alarm on DLQ depth > 0!'
      },
      projectLink: { stage: 6, text: 'Stage 6 lets you swap Kafka for serverless SNS + SQS if minimizing AWS costs.' },
      quiz: {
        question: 'What is the biggest functional difference between AWS SQS and Apache Kafka?',
        options: [
          'SQS removes messages once consumed (task queue), while Kafka retains an ordered log allowing independent groups to replay past offsets.',
          'SQS cannot be used from Java.',
          'Kafka cannot send messages across networks.'
        ],
        correctIndex: 0,
        explanation: 'SQS excels at zero-ops task queues; Kafka excels at durable event streaming and historical replay.'
      }
    },
    {
      id: 'aws-cdn-cache-dns',
      title: 'ElastiCache Redis, CloudFront CDN & Route 53 DNS',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Make global apps feel instantaneous: Route 53 DNS directs users to the closest CloudFront edge node while ElastiCache shields RDS inside your VPC.',
      animation: {
        mode: 'pipeline',
        title: 'Global Request Journey: Route 53 → CloudFront → ALB → ElastiCache',
        steps: [
          {
            nodes: [
              { id: 'u', label: 'Global User', sub: 'India / US / EU', color: '#22d3ee' },
              { id: 'r53', label: 'Route 53', sub: 'DNS + Healthcheck', color: '#f59e0b' },
              { id: 'cf', label: 'CloudFront CDN', sub: 'Edge Cache (20ms)', color: '#38bdf8' },
              { id: 'ec', label: 'ElastiCache', sub: 'Redis Sub-ms', color: '#fb7185' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 2, label: 'Edge HIT!' },
            caption: 'Step 1 — Static assets & product images serve directly from a nearby CloudFront edge POP in ~20ms — never even touching your Java pods!'
          }
        ]
      },
      pillars: {
        importance: 'Offloading static files & cacheable reads to CloudFront + S3 saves both latency AND huge EC2/RDS bandwidth bills.',
        why: 'Every millisecond shaved off checkout latency boosts conversion; caching at the edge protects your origin region during viral spikes.',
        where: ['Global SaaS, e-commerce images/JS/CSS, API TLS termination with AWS WAF'],
        how: {
          intro: 'Set explicit HTTP `Cache-Control` headers so CloudFront caches safely without leaking private user data:',
          file: 'ImageCacheHeaders.java',
          lang: 'java',
          code: `// Public immutable product image -> cache 1 year at CDN edge!
response.setHeader("Cache-Control", "public, max-age=31536000, immutable");

// Private user order API -> NEVER cache on shared CDN!
response.setHeader("Cache-Control", "private, no-store");`
        },
        conditions: {
          useWhen: [
            'CloudFront + S3 (with OAC private bucket!): all public images, videos, SPAs',
            'ElastiCache Redis: session state, rate limiting, hot catalog keys'
          ],
          avoidWhen: ['NEVER let CloudFront cache authenticated `/api/v1/orders` responses (one user could see another user’s order!).'],
          alternatives: 'Cloudflare CDN + DNS.'
        }
      },
      practice: {
        task: 'Keep S3 bucket completely PRIVATE (`Block Public Access ON`) and grant access strictly via CloudFront Origin Access Control (OAC).',
        solution: 'Users fetch images fast over HTTPS via CloudFront while direct public S3 listing/tampering stays blocked!'
      },
      projectLink: { stage: 6, text: 'Serve ShopStream product images through CloudFront + private S3 bucket.' },
      quiz: {
        question: 'Which `Cache-Control` header should protect authenticated endpoints like `GET /api/v1/my-orders`?',
        options: ['private, no-store', 'public, max-age=31536000, immutable', 'No header at all'],
        correctIndex: 0,
        explanation: 'Sensitive personal responses must never be cached on shared CDNs or proxies.'
      }
    },
    {
      id: 'aws-reliability-finops',
      title: 'Reliability, Multi-AZ DR (RTO/RPO) & FinOps Costs',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Design systems that survive an entire AWS data center failure (Multi-AZ), define realistic RTO/RPO targets, and avoid surprise $5,000 cloud bills.',
      animation: {
        mode: 'compare',
        title: 'Multi-AZ High Availability vs Backup & Restore DR',
        steps: [
          {
            leftTitle: 'Single-AZ (Risky!)',
            leftItems: ['Power/network fault = Total outage', 'RTO: Hours to rebuild manually', 'No automatic failover'],
            rightTitle: 'Multi-AZ (Production Ready)',
            rightItems: ['RDS Standby in AZ-b (~60s failover)', 'EKS pods spread across 2–3 AZs', 'Automated backups + Alarms'],
            activeSide: 'right',
            metric: 'RTO = Recovery Time | RPO = Max Data Loss Window',
            caption: 'Step 1 — Multi-AZ keeps your app alive if an entire AWS data center goes dark; test restores regularly because untested backups are hopes, not backups!'
          }
        ]
      },
      pillars: {
        importance: 'Every real-time architect balances three levers: **Availability**, **Security**, and **Cost**. Cloud bills spiral fast without budgets and right-sizing.',
        why: 'Forgetting a single NAT Gateway, idle EKS node group, or oversized RDS instance quietly burns thousands every month.',
        where: ['AWS Well-Architected Reviews, FinOps tagging, production launch readiness checklists'],
        how: {
          intro: 'Enforce cost hygiene with mandatory AWS Budgets & resource tags in Terraform:',
          file: 'finops-budget.tf',
          lang: 'hcl',
          code: `resource "aws_budgets_budget" "monthly_guardrail" {
  name         = "shopstream-monthly-limit"
  budget_type  = "COST"
  limit_amount = "200"
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80 # Email/Slack alert at $160!
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = ["alerts@shopstream.dev"]
  }
}`
        },
        conditions: {
          useWhen: [
            'Multi-AZ RDS + 2+ EKS pods spread with `topologySpreadConstraints`: every revenue-generating prod app',
            'AWS Budgets + Billing Alarms: set up on DAY 1 of every AWS account!'
          ],
          avoidWhen: ['Do NOT jump to Active-Active Multi-Region on day 1 unless global SLAs genuinely justify 3× cost and split-brain complexity.'],
          alternatives: 'AWS Savings Plans / Spot Instances for stateless workers / Graviton ARM64 (~20–30% cheaper!).'
        }
      },
      practice: {
        task: 'Define ShopStream’s DR targets: RTO (how fast we recover) and RPO (how much data loss is acceptable), and verify an automated RDS snapshot restore in staging.',
        solution: 'E-commerce typically targets RPO < 5 min (RDS PITR backups) and RTO < 2 min (Multi-AZ auto-failover).'
      },
      projectLink: { stage: 6, text: 'Stage 6 checklist finishes with Multi-AZ RDS, CloudWatch alarms, and an AWS Budget alert!' },
      quiz: {
        question: 'In disaster recovery planning, what is the difference between RTO and RPO?',
        options: [
          'RTO is the maximum acceptable downtime to recover; RPO is the maximum acceptable age/amount of data loss.',
          'RTO measures CPU speed; RPO measures RAM size.',
          'Both mean the same thing: monthly AWS bill limit.'
        ],
        correctIndex: 0,
        explanation: 'RTO answers "how quickly must we be back online?"; RPO answers "how far back in time can we afford to lose writes?"'
      }
    }
  ]
};
