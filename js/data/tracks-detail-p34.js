// Deep-Detail Expansion: Phases 3 & 4 (+18 essential topics)
// Microservices (+3), Kafka (+3), Docker (+3), Kubernetes (+3), CI/CD & Jenkins (+3), AWS (+3)

export const DETAIL_P34_TOPICS = {
  microservices: [
    {
      id: 'ms-bulkhead-backoff',
      title: 'Bulkhead, Timeout Budgets & Exponential Backoff + Jitter',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Stop synchronized retry storms from DDoSing your own recovering database using strict timeout budgets, Bulkhead isolation, and randomized jitter.',
      animation: {
        mode: 'compare',
        title: 'Fixed Retry Storm vs Exponential Backoff + Jitter',
        steps: [
          {
            leftTitle: 'Fixed Retry (every 1s)',
            leftItems: ['1,000 clients retry together', 'Spike hits at 1s, 2s, 3s', 'Recovers -> crashes again'],
            rightTitle: 'Exponential + Jitter',
            rightItems: ['1s -> 2s -> 4s + random(0..500ms)', 'Load spreads smoothly', 'Service recovers cleanly'],
            activeSide: 'right',
            metric: 'Always pair Retry with Timeout + Idempotency-Key',
            caption: 'Step 1 — Adding random jitter breaks synchronized retry waves so a struggling payment or DB service can actually recover.'
          }
        ]
      },
      pillars: {
        importance: 'Retries without backoff and jitter turn a 5-second blip into a 45-minute self-inflicted outage.',
        why: 'Timeout budgets stop upstream callers waiting longer than their own deadline; Bulkheads cap concurrent calls per dependency so one slow partner cannot hog every Tomcat thread.',
        where: ['Resilience4j `@Bulkhead`, `@TimeLimiter`, `@Retry`, AWS SDK default retry strategies'],
        how: {
          intro: 'Configure safe jittered retries + bulkhead isolation in Resilience4j YAML:',
          file: 'resilience4j.yml',
          lang: 'yaml',
          code: `resilience4j:
  retry:
    instances:
      paymentSvc:
        maxAttempts: 3
        waitDuration: 500ms
        enableExponentialBackoff: true
        enableRandomizedWait: true # Jitter breaks retry storms!
  bulkhead:
    instances:
      paymentSvc:
        maxConcurrentCalls: 25 # Protects remaining threads for Catalog reads!`
        },
        conditions: {
          useWhen: ['Every synchronous network dependency call across services'],
          avoidWhen: ['Never retry 4xx client errors (`400`, `401`, `404`) — only retry transient `502/503/504` or network timeouts'],
          alternatives: 'Async queue/Kafka buffering when latency allows.'
        }
      },
      practice: {
        task: 'If Gateway timeout is 3s and Order calls Inventory then Payment sequentially, assign safe per-hop timeouts summing below 3s.',
        solution: 'e.g., Inventory `800ms`, Payment `1.2s`, leaving `1s` headroom for serialization, DB, and network.'
      },
      projectLink: { stage: 3, text: 'Stage 3 protects `order-service` threads from slow payment responses via Bulkhead + jitter.' },
      quiz: {
        question: 'Why do we add random "jitter" to exponential backoff retries?',
        options: [
          'To spread retry attempts over time so thousands of clients do not hammer a recovering service simultaneously.',
          'To increase retry count infinitely.',
          'To encrypt HTTP request bodies.'
        ],
        correctIndex: 0,
        explanation: 'Jitter breaks synchronized thundering herds during outage recovery.'
      }
    },
    {
      id: 'ms-mtls-mesh-tenancy',
      title: 'mTLS, Service Mesh (Istio) & Multi-Tenant Isolation',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Encrypt and authenticate internal pod-to-pod traffic automatically with mutual TLS (mTLS), and isolate enterprise tenant data cleanly.',
      animation: {
        mode: 'pipeline',
        title: 'Mutual TLS (mTLS): Both Services Verify Each Other’s Identity',
        steps: [
          {
            nodes: [
              { id: 'm1', label: 'order-service', sub: 'Client Cert' },
              { id: 'm2', label: 'Sidecar Proxy', sub: 'mTLS Handshake' },
              { id: 'm3', label: 'payment-service', sub: 'Verify CN + Encrypt' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Encrypted + Verified' },
            caption: 'Step 1 — Unlike plain TLS (server cert only), mTLS requires cryptographic certificates on BOTH sides — zero rogue pods can impersonate `order-service`.'
          }
        ]
      },
      pillars: {
        importance: 'Zero-trust compliance (PCI-DSS, SOC2, banking) forbids assuming an internal VPC network is "trusted plaintext".',
        why: 'A service mesh (Istio / Linkerd / Cilium) handles mTLS cert rotation, traffic splitting, and telemetry transparently without touching Java code.',
        where: ['Enterprise EKS/GKE fleets, fintech internal microservice security'],
        how: {
          intro: 'Enforce strict mTLS across a namespace in Istio:',
          file: 'strict-mtls.yaml',
          lang: 'yaml',
          code: `apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default-strict-mtls
  namespace: prod
spec:
  mtls:
    mode: STRICT # Rejects any unencrypted internal pod traffic!`
        },
        conditions: {
          useWhen: ['Regulated multi-team clusters with 15+ services needing automatic mTLS & canary weights'],
          avoidWhen: ['Small 2–5 service clusters — a mesh adds RAM/CPU overhead and debugging complexity; start with K8s NetworkPolicies first'],
          alternatives: 'Linkerd (lighter Rust proxy) or Cilium eBPF mesh (sidecar-less).'
        }
      },
      practice: {
        task: 'Compare 3 multi-tenant DB strategies: Silo (DB per tenant), Bridge (schema per tenant), Pool (shared table + `tenant_id` with Postgres RLS).',
        solution: 'Pool + Row-Level Security scales cheapest for thousands of small tenants; Silo fits huge enterprise compliance customers.'
      },
      projectLink: { stage: 6, text: 'Document how mTLS / NetworkPolicies harden ShopStream internal calls.' },
      quiz: {
        question: 'How does mutual TLS (mTLS) differ from standard website HTTPS (one-way TLS)?',
        options: [
          'Both client and server present and verify cryptographic certificates, proving workload identity on both ends.',
          'mTLS sends data unencrypted for speed.',
          'mTLS only works on localhost.'
        ],
        correctIndex: 0,
        explanation: 'Mutual authentication stops compromised internal pods from spoofing privileged services.'
      }
    },
    {
      id: 'ms-strangler-fig',
      title: 'Strangler Fig Pattern (Migrating Legacy Monoliths)',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Replace a risky legacy monolith piece by piece behind a routing proxy — never freeze feature work for a dangerous 18-month "big-bang rewrite".',
      animation: {
        mode: 'pipeline',
        title: 'Strangler Fig Incrementally Moving Traffic to New Service',
        steps: [
          {
            nodes: [
              { id: 'r', label: 'API Proxy', sub: 'Route by Path' },
              { id: 'leg', label: 'Legacy Monolith', sub: 'Remaining 80%' },
              { id: 'nw', label: 'New Order Svc', sub: 'Spring Boot 3' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 2, label: '/api/v2/orders -> New' },
            caption: 'Step 1 — Route just ONE slice (e.g., `/orders`) to the new microservice while everything else stays untouched. Roll back instantly by flipping one route.'
          }
        ]
      },
      pillars: {
        importance: 'Big-bang rewrites almost always slip deadlines, lose hidden edge cases, and break revenue on cutover day.',
        why: 'Incremental migration delivers business value every sprint and keeps rollback down to a single routing config flip.',
        where: ['Enterprise Java 8 monolith -> Java 21 / Spring Boot 3 microservices migrations'],
        how: {
          intro: 'Shadow-test and shift traffic gradually behind a gateway route:',
          file: 'strangler-route.yml',
          lang: 'yaml',
          code: `routes:
  - path: /api/v1/orders/**    # Migrated first -> new microservice!
    uri: http://order-service:8083
  - path: /api/v1/**           # Everything else -> legacy monolith until migrated
    uri: http://legacy-monolith:8080`
        },
        conditions: {
          useWhen: ['Modernizing active revenue-generating legacy systems without downtime'],
          avoidWhen: ['Avoid dual-writing to old and new DBs without reconciliation checks (use CDC/shadow reads to verify parity first)'],
          alternatives: 'Branch by Abstraction for internal library replacements.'
        }
      },
      practice: {
        task: 'Plan a 3-step Strangler Fig extraction of `notification` out of Stage 2’s ShopStream monolith with zero downtime.',
        solution: '1) Extract code + DB behind interface, 2) route new events via Kafka, 3) verify parity and delete dead legacy code.'
      },
      projectLink: { stage: 3, text: 'Stage 2 → Stage 3 mimics an incremental Strangler Fig split of ShopStream.' },
      quiz: {
        question: 'Why is the Strangler Fig pattern strongly preferred over a "big-bang rewrite" of a live monolith?',
        options: [
          'It migrates small slices incrementally with instant route rollback and zero feature freeze.',
          'It avoids writing any tests.',
          'It requires shutting down the database for 2 weeks.'
        ],
        correctIndex: 0,
        explanation: 'Incremental replacement dramatically reduces risk while delivering continuous progress.'
      }
    }
  ],
  kafka: [
    {
      id: 'kafka-serialization-headers',
      title: 'Serializers, Message Keys, Headers & Tombstones',
      level: 'Basic' === 'Basic' ? 'Beginner' : 'Beginner',
      duration: '11 min',
      summary: 'Look inside every Kafka record: key (routing & compaction), value (payload bytes), headers (traceId/eventType), and null tombstones (log deletion).',
      animation: {
        mode: 'pipeline',
        title: 'Anatomy of a Kafka ProducerRecord',
        steps: [
          {
            nodes: [
              { id: 'k', label: 'Key', sub: 'hash -> Partition' },
              { id: 'v', label: 'Value', sub: 'JSON / Avro bytes' },
              { id: 'h', label: 'Headers', sub: 'traceId, schemaVer' },
              { id: 't', label: 'Tombstone', sub: 'value = null' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 1, label: 'Serializer -> Bytes' },
            caption: 'Step 1 — Brokers store raw bytes blindly. Key determines partition ordering; headers carry tracing metadata without changing the payload schema.'
          }
        ]
      },
      pillars: {
        importance: 'Poison deserialization loops happen when producers and consumers disagree on serializer formats (`String` vs `Json` vs `Avro`).',
        why: 'Headers let gateways and tracing tools propagate `traceId` cleanly without polluting business DTOs.',
        where: ['Spring Kafka `ProducerRecord`, compacted changelog topics, OpenTelemetry propagation'],
        how: {
          intro: 'Wrap consumers with Spring Kafka `ErrorHandlingDeserializer` so one malformed JSON message never traps the partition in an infinite crash loop:',
          file: 'kafka-deser.yml',
          lang: 'yaml',
          code: `spring:
  kafka:
    consumer:
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer`
        },
        conditions: {
          useWhen: ['Use `null` key for even round-robin load; use business ID key (`orderId`) when strict per-entity ordering matters'],
          avoidWhen: ['Avoid putting giant blobs (>1 MB videos/PDFs) in Kafka — upload to S3 and send only the S3 key in the Kafka event (Claim Check pattern)'],
          alternatives: 'Log compaction + null tombstone value to delete keys in state topics.'
        }
      },
      practice: {
        task: 'Explain the Claim Check pattern: how do you publish a 20 MB invoice PDF notification through Kafka without raising broker message limits?',
        solution: 'Upload the PDF to S3, then emit a tiny 200-byte Kafka event containing `{ orderId, s3Key }`.'
      },
      projectLink: { stage: 4, text: 'Propagate `traceId` in Kafka headers and configure `ErrorHandlingDeserializer` in Stage 4.' },
      quiz: {
        question: 'What is a "tombstone" message in a compacted Kafka topic?',
        options: [
          'A record with a non-null key and a `null` value signaling that key should be deleted during compaction.',
          'An expired broker certificate.',
          'A topic with zero partitions.'
        ],
        correctIndex: 0,
        explanation: 'Log compaction keeps the latest value per key and purges keys whose latest record is a null tombstone.'
      }
    },
    {
      id: 'kafka-kraft-rebalance',
      title: 'KRaft Mode (No ZooKeeper) & Consumer Rebalancing',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Learn how modern Kafka replaced ZooKeeper with built-in KRaft consensus — and stop "stop-the-world" consumer rebalance pauses with CooperativeStickyAssignor.',
      animation: {
        mode: 'compare',
        title: 'Legacy Eager Rebalance vs Cooperative Sticky Rebalance',
        steps: [
          {
            leftTitle: 'Eager (Stop-the-World)',
            leftItems: ['1 pod restarts -> ALL stop', 'All partitions revoked', 'Traffic stalls seconds'],
            rightTitle: 'Cooperative Sticky',
            rightItems: ['Unchanged partitions keep running', 'Only moved slices pause briefly', 'Smooth rolling deploys'],
            activeSide: 'right',
            metric: 'Zero full-group pause during Kubernetes deploys',
            caption: 'Step 1 — Cooperative sticky rebalancing moves only the affected partitions when scaling or restarting consumer pods.'
          }
        ]
      },
      pillars: {
        importance: 'Misconfigured `max.poll.interval.ms` triggers endless rebalance storms where consumers keep getting kicked out and re-reading the same batch forever.',
        why: 'KRaft removes ZooKeeper completely — fewer servers, faster controller failover, and simpler Docker Compose / AWS MSK setups.',
        where: ['Apache Kafka 3.3+ / 4.0, Docker KRaft setups, production K8s rolling updates'],
        how: {
          intro: 'Enable smooth incremental rebalancing + safe static membership in Spring Boot:',
          file: 'kafka-rebalance.yml',
          lang: 'yaml',
          code: `spring:
  kafka:
    consumer:
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        max.poll.records: 100        # Finish batch well within max.poll.interval.ms!
        max.poll.interval.ms: 300000`
        },
        conditions: {
          useWhen: ['Every production Kafka consumer group running inside auto-scaling Kubernetes Deployments'],
          avoidWhen: ['Never do slow 5-minute blocking work synchronously inside a `@KafkaListener` with default poll settings'],
          alternatives: 'Async retry topics (`@RetryableTopic`) keep main poll loop fast.'
        }
      },
      practice: {
        task: 'Calculate: If each message takes 2s to process and `max.poll.records=500`, will it hit the 5-min `max.poll.interval.ms` limit?',
        solution: '500 × 2s = 1,000s > 300s! Broker kicks the consumer out and triggers an infinite rebalance loop. Lower `max.poll.records` to e.g. 20.'
      },
      projectLink: { stage: 5, text: 'Stage 5 runs single-node Kafka in modern KRaft mode (zero ZooKeeper container!).' },
      quiz: {
        question: 'What happens when a Kafka consumer takes longer than `max.poll.interval.ms` between two `poll()` calls?',
        options: [
          'The coordinator assumes the consumer is stuck, kicks it from the group, and triggers a rebalance.',
          'Kafka deletes the entire topic.',
          'Kafka doubles the batch size automatically.'
        ],
        correctIndex: 0,
        explanation: 'Tune `max.poll.records` down or speed up processing so every batch completes well inside the interval.'
      }
    },
    {
      id: 'kafka-connect-cdc-debezium',
      title: 'Kafka Connect & Debezium CDC (Eliminate Dual Writes)',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Stop writing to Postgres AND Kafka separately (which drifts on crashes!). Stream committed DB changes straight from the Postgres WAL via Debezium CDC.',
      animation: {
        mode: 'pipeline',
        title: 'Zero-Dual-Write Change Data Capture (Debezium -> Kafka)',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'Spring Boot', sub: 'Writes Postgres ONLY' },
              { id: 'c2', label: 'Postgres WAL', sub: 'Committed Log' },
              { id: 'c3', label: 'Debezium CDC', sub: 'Reads WAL Stream' },
              { id: 'c4', label: 'Kafka Topic', sub: 'Guaranteed Order' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: 'Atomic Sync' },
            caption: 'Step 1 — Your service commits ONLY to PostgreSQL (1 atomic write). Debezium reads the WAL and publishes exact committed changes to Kafka!'
          }
        ]
      },
      pillars: {
        importance: 'Dual writes (`repo.save()` then `kafka.send()`) ALWAYS drift eventually when the pod crashes or network blips between the two calls.',
        why: 'CDC reads the database’s own source-of-truth commit log (WAL/binlog) with zero polling queries and zero lost events.',
        where: ['Outbox relay, syncing Postgres -> Elasticsearch search index, real-time data warehouses'],
        how: {
          intro: 'Debezium Outbox Event Router connector config snippet (JSON):',
          file: 'debezium-outbox.json',
          lang: 'json',
          code: `{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "plugin.name": "pgoutput",
  "table.include.list": "public.outbox_events",
  "transforms": "outbox",
  "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter"
}`
        },
        conditions: {
          useWhen: ['Strict financial/order guarantees where DB and Kafka must never drift apart'],
          avoidWhen: ['Avoid publishing raw internal table schemas directly to other teams — use an explicit `outbox_events` table so internal column renames never break consumers'],
          alternatives: 'Simple polling Outbox relay worker for smaller projects without Kafka Connect ops.'
        }
      },
      practice: {
        task: 'Explain why publishing from an `outbox_events` table via Debezium is safer than streaming raw `orders` table columns externally.',
        solution: 'Internal refactors on `orders` stay private while `outbox_events` keeps a stable public event contract.'
      },
      projectLink: { stage: 4, text: 'Stage 4 Outbox table upgrades directly into Debezium CDC in production.' },
      quiz: {
        question: 'What classic distributed-systems bug does Debezium CDC (or Outbox) eliminate?',
        options: [
          'The Dual-Write problem where a database commit succeeds and the subsequent Kafka publish fails (or vice versa).',
          'Missing CSS styles in browsers.',
          'Slow Maven compile times.'
        ],
        correctIndex: 0,
        explanation: 'Writing strictly to one atomic store and deriving events from its commit log keeps state consistent.'
      }
    }
  ],
  docker: [
    {
      id: 'docker-basics-cli',
      title: 'Images vs Containers & Core Docker CLI',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Start from zero: understand image blueprints vs running container instances, port mapping (`-p`), env vars (`-e`), and essential lifecycle commands.',
      animation: {
        mode: 'pipeline',
        title: 'Blueprint (Image) -> Running Instances (Containers)',
        steps: [
          {
            nodes: [
              { id: 'i', label: 'Dockerfile', sub: 'Recipe' },
              { id: 'im', label: 'Docker Image', sub: 'Immutable Layers' },
              { id: 'c1', label: 'Container #1', sub: 'Port 8081:8080' },
              { id: 'c2', label: 'Container #2', sub: 'Port 8082:8080' }
            ],
            activeIndex: 1,
            packet: { from: 1, to: 3, label: 'docker run' },
            caption: 'Step 1 — An Image is like a Java Class (read-only blueprint); Containers are like `new` Objects created from that exact same image.'
          }
        ]
      },
      pillars: {
        importance: 'Every backend developer runs Postgres, Redis, Kafka, and Java builds inside Docker daily.',
        why: 'Eliminates manual installer mismatches across macOS, Linux, and Windows.',
        where: ['Local DBs in 1 command, reproducible CI builds, cloud container deployment'],
        how: {
          intro: 'The 6 starter Docker commands you will use every single week:',
          file: 'docker-basics.sh',
          lang: 'bash',
          code: `docker pull postgres:16-alpine
docker run -d --name pg -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:16-alpine
docker ps                     # List running containers
docker logs -f pg             # Stream live output
docker exec -it pg sh         # Open shell inside container
docker rm -f pg               # Stop and remove container`
        },
        conditions: {
          useWhen: ['Quickly running databases, caches, or verifying production packaging locally'],
          avoidWhen: ['For 2+ linked containers, prefer `docker compose` over long manual `docker run` commands'],
          alternatives: 'Podman (daemonless Docker-compatible CLI).'
        }
      },
      practice: {
        task: 'Explain what `-p 8081:8080` maps (which side is host laptop, which side is container port).',
        solution: 'Always `HOST:CONTAINER` — requests to `http://localhost:8081` forward to port `8080` inside the container.'
      },
      projectLink: { stage: 5, text: 'Stage 5 builds and connects images for every ShopStream service.' },
      quiz: {
        question: 'In `docker run -p 3000:8080 my-app`, which port is exposed inside the container?',
        options: ['8080 (right side is container port; 3000 is the host port)', '3000', 'Both are randomized'],
        correctIndex: 0,
        explanation: 'Docker port mapping always follows `-p HOST_PORT:CONTAINER_PORT`.'
      }
    },
    {
      id: 'docker-instructions-ref',
      title: 'Dockerfile Mastery: COPY vs ADD, CMD vs ENTRYPOINT',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Stop confusing `RUN`, `CMD`, and `ENTRYPOINT` — know exactly what runs at image build time vs container startup time.',
      animation: {
        mode: 'compare',
        title: 'Build Time (RUN / COPY) vs Runtime (ENTRYPOINT / CMD)',
        steps: [
          {
            leftTitle: 'Build Time (Baked Into Image)',
            leftItems: ['FROM base-image', 'COPY pom.xml / src', 'RUN mvn package'],
            rightTitle: 'Runtime (Runs on docker run)',
            rightItems: ['ENV runtime configs', 'ENTRYPOINT ["java", ...]', 'CMD default args'],
            activeSide: 'both',
            metric: 'Use COPY (not ADD) & JSON exec array form',
            caption: 'Step 1 — `RUN` executes once while building the image; `ENTRYPOINT` executes every time a container starts.'
          }
        ]
      },
      pillars: {
        importance: 'Using shell form (`CMD java -jar app.jar`) swallows SIGTERM and breaks graceful shutdown in Kubernetes.',
        why: 'Explicit exec-array syntax keeps Java as PID 1 and makes Dockerfile behavior predictable and cache-friendly.',
        where: ['Every service `Dockerfile` in CI/CD pipelines'],
        how: {
          intro: 'Use exec JSON form and `COPY` instead of `ADD`:',
          file: 'Dockerfile.clean',
          lang: 'dockerfile',
          code: `FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY target/app.jar app.jar   # Explicit & predictable (prefer over ADD!)
EXPOSE 8080                   # Documentation only — does NOT publish port!
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`
        },
        conditions: {
          useWhen: ['`COPY` for files; `ENTRYPOINT` for fixed executable; `CMD` for overridable default args'],
          avoidWhen: ['Avoid `ADD` unless you intentionally need auto-extracting a local tar archive'],
          alternatives: 'Multi-stage builds combining Maven builder + lean JRE runtime.'
        }
      },
      practice: {
        task: 'Note the difference between `EXPOSE 8080` in a Dockerfile and `-p 8080:8080` in `docker run`.',
        solution: '`EXPOSE` is metadata/documentation; traffic is only reachable from host when `-p` (or Compose `ports:`) publishes it.'
      },
      projectLink: { stage: 5, text: 'Apply clean `COPY` + exec `ENTRYPOINT` rules across Stage 5 Dockerfiles.' },
      quiz: {
        question: 'Does writing `EXPOSE 8080` in a Dockerfile automatically publish port 8080 to your laptop browser?',
        options: [
          'No — it is only documentation; you still need `-p 8080:8080` (or Compose `ports:`) when running.',
          'Yes — it opens the firewall on the host OS automatically.',
          'It disables HTTPS.'
        ],
        correctIndex: 0,
        explanation: 'Port publishing happens at runtime with `-p`, not at image build time.'
      }
    },
    {
      id: 'docker-security-rootless',
      title: 'Container Security: Read-Only FS, Capabilities & Signing',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Lock down production containers against escape exploits using non-root UID, `readOnlyRootFilesystem`, dropped Linux capabilities, and Cosign signatures.',
      animation: {
        mode: 'pipeline',
        title: 'Defense-in-Depth Hardened Container Profile',
        steps: [
          {
            nodes: [
              { id: 's1', label: 'Non-Root UID', sub: 'runAsNonRoot: true' },
              { id: 's2', label: 'Read-Only FS', sub: 'Mount /tmp emptyDir' },
              { id: 's3', label: 'Drop ALL Caps', sub: 'Least Kernel Privs' },
              { id: 's4', label: 'Cosign Verify', sub: 'Trusted Registry' }
            ],
            activeIndex: 2,
            packet: { from: 0, to: 3, label: 'Minimal Blast Radius' },
            caption: 'Step 1 — Even if an attacker exploits a library flaw, they cannot write malware to disk, install tools, or abuse Linux root privileges.'
          }
        ]
      },
      pillars: {
        importance: 'Default containers run with root privileges and writable filesystems — turning small web RCE bugs into full server compromises.',
        why: 'Kernel hardening costs zero runtime speed while blocking whole classes of container breakout attacks.',
        where: ['Kubernetes `securityContext` on hardened fintech / enterprise EKS pods'],
        how: {
          intro: 'Standard hardened Kubernetes `securityContext` for Spring Boot pods:',
          file: 'security-context.yaml',
          lang: 'yaml',
          code: `securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]`
        },
        conditions: {
          useWhen: ['Every internet-facing production microservice (remember to mount a writable `emptyDir` at `/tmp` for Tomcat/JVM)'],
          avoidWhen: ['Never run application pods with `privileged: true` or mount `/var/run/docker.sock`'],
          alternatives: 'Kyverno / OPA Gatekeeper policies enforcing non-root across the cluster automatically.'
        }
      },
      practice: {
        task: 'Enable `readOnlyRootFilesystem: true` with an `emptyDir` mounted at `/tmp` so Spring Boot’s embedded Tomcat starts cleanly.',
        solution: 'Tomcat needs writable `/tmp` for temporary upload buffers; everything else stays immutable!'
      },
      projectLink: { stage: 6, text: 'Add hardened `securityContext` blocks to Stage 6 EKS Deployments.' },
      quiz: {
        question: 'If you enable `readOnlyRootFilesystem: true` on a Spring Boot pod, why should you usually mount an `emptyDir` at `/tmp`?',
        options: [
          'Tomcat, JVM diagnostics, and upload buffers require a small writable temporary directory even when app files stay read-only.',
          'To store permanent PostgreSQL database tables.',
          'To run `apt-get install` at runtime.'
        ],
        correctIndex: 0,
        explanation: 'Mounting `emptyDir` at `/tmp` keeps the rest of the container filesystem immutable while letting the JVM operate normally.'
      }
    }
  ],
  kubernetes: [
    {
      id: 'k8s-configmaps-jobs',
      title: 'ConfigMaps, Secrets, Jobs & CronJobs',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Separate environment settings from images using ConfigMaps/Secrets, and run one-off migrations or nightly batch tasks with Jobs & CronJobs.',
      animation: {
        mode: 'hub',
        title: 'Injecting Configs & Running One-Off Jobs',
        steps: [
          {
            center: { label: 'order-service Pod', sub: 'Immutable Image' },
            satellites: [
              { label: 'ConfigMap', sub: 'Non-secret URLs' },
              { label: 'Secret (ExtMgr)', sub: 'DB Password' },
              { label: 'K8s Job', sub: 'Run Once & Exit' },
              { label: 'CronJob', sub: '0 2 * * * Nightly' }
            ],
            active: [0, 1, 2],
            packetLabel: 'envFrom',
            caption: 'Step 1 — Inject ConfigMaps for plain settings and External Secrets for passwords; run finite scripts in Jobs/CronJobs instead of Deployments.'
          }
        ]
      },
      pillars: {
        importance: 'Running a nightly cleanup script inside a Deployment causes Kubernetes to restart it in an infinite loop when it finishes with Exit 0!',
        why: 'Jobs expect completion (`Exit 0`); CronJobs trigger scheduled Jobs cleanly with single-run guarantees (`concurrencyPolicy: Forbid`).',
        where: ['Nightly invoice reconciliation, report exports, injecting spring profiles & timeouts'],
        how: {
          intro: 'Schedule a safe nightly reconciliation CronJob that never overlaps itself:',
          file: 'nightly-reconcile.yaml',
          lang: 'yaml',
          code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: invoice-reconcile
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid  # Never start a new run while yesterday's is still running!
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: job
              image: myrepo/reconcile-job:1.2`
        },
        conditions: {
          useWhen: ['Use `CronJob` instead of Spring `@Scheduled` when you want zero duplicate runs across scaled replicas'],
          avoidWhen: ['Remember: plain K8s Secrets are only Base64-encoded, NOT encrypted — use AWS KMS / Secrets Manager'],
          alternatives: 'AWS EventBridge Scheduler + ECS RunTask.'
        }
      },
      practice: {
        task: 'Write a `ConfigMap` supplying `SPRING_PROFILES_ACTIVE: prod` and `PAYMENT_TIMEOUT_MS: "3000"`, injected via `envFrom`.',
        solution: 'Reference `envFrom: [{ configMapRef: { name: order-config } }]` inside the container spec.'
      },
      projectLink: { stage: 6, text: 'Move ShopStream’s nightly expired-order cleanup to a Kubernetes CronJob.' },
      quiz: {
        question: 'Which Kubernetes workload runs a container once until it exits with code 0, without restarting it forever?',
        options: ['Job (or CronJob on a schedule)', 'Deployment', 'DaemonSet'],
        correctIndex: 0,
        explanation: 'Deployments keep long-running servers alive; Jobs run finite tasks to completion.'
      }
    },
    {
      id: 'k8s-scheduling-qos',
      title: 'Resource Requests/Limits, QoS, Taints & Affinity',
      level: 'Intermediate',
      duration: '13 min',
      summary: 'Stop noisy neighbors from starving critical checkout pods by setting proper CPU/RAM requests, limits, QoS classes, and multi-AZ spread constraints.',
      animation: {
        mode: 'compare',
        title: 'Without Requests/Limits vs Guaranteed Spread Across AZs',
        steps: [
          {
            leftTitle: 'No Requests/Limits (BestEffort)',
            leftItems: ['First pod evicted under pressure', 'All 3 replicas land in AZ-a', 'Single AZ fault = outage'],
            rightTitle: 'Requests + Spread Constraints',
            rightItems: ['Fair Scheduler placement', 'Replicas spread AZ-a / AZ-b / AZ-c', 'Predictable Burstable QoS'],
            activeSide: 'right',
            metric: 'Avoid strict CPU limits when they cause latency throttling',
            caption: 'Step 1 — Always set CPU/RAM `requests` so the Scheduler places pods cleanly, plus `topologySpreadConstraints` across Availability Zones.'
          }
        ]
      },
      pillars: {
        importance: 'Setting memory limits too low causes OOMKills; forgetting requests puts 30 Java pods onto one node until it collapses.',
        why: 'Scheduler uses `requests` to reserve capacity; kubelet uses `limits` to cap runaway memory leaks.',
        where: ['Production EKS multi-AZ clusters, isolating heavy batch jobs onto cheap Spot nodes via Taints/Tolerations'],
        how: {
          intro: 'Spread 3 order-service replicas across separate Availability Zones:',
          file: 'spread-constraints.yaml',
          lang: 'yaml',
          code: `topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels: { app: order-service }`
        },
        conditions: {
          useWhen: ['Every production pod: set CPU request, RAM request = RAM limit (or tuned Burstable), and zone spread'],
          avoidWhen: ['Very low CPU `limits` throttle JVM GC threads and inflate p99 latency spikes'],
          alternatives: 'Karpenter node pools with Spot taints for cheap non-critical workers.'
        }
      },
      practice: {
        task: 'Taint a cheap Spot node pool with `workload=batch:NoSchedule` and add the matching toleration only on nightly Job pods.',
        solution: 'Prevents critical checkout APIs from accidentally landing on interruptible Spot instances.'
      },
      projectLink: { stage: 6, text: 'Spread ShopStream Stage 6 EKS pods across at least 2 AWS Availability Zones.' },
      quiz: {
        question: 'Which field does the Kubernetes Scheduler check when deciding if a Worker Node has enough free capacity to run a Pod?',
        options: ['resources.requests', 'resources.limits', 'containerPort'],
        correctIndex: 0,
        explanation: 'Requests represent guaranteed baseline capacity for scheduling; limits cap peak runtime consumption.'
      }
    },
    {
      id: 'k8s-operators-karpenter',
      title: 'CRDs, Operators, Prometheus & Karpenter Scaling',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Extend Kubernetes itself with Custom Resource Definitions (CRDs), manage complex apps via Operators, and auto-provision right-sized nodes with Karpenter.',
      animation: {
        mode: 'pipeline',
        title: 'Karpenter Just-in-Time Cloud Node Provisioning',
        steps: [
          {
            nodes: [
              { id: 'k1', label: 'HPA Adds Pods', sub: 'Peak Sale Traffic' },
              { id: 'k2', label: 'Pod Pending', sub: 'No Free Node' },
              { id: 'k3', label: 'Karpenter', sub: 'Launches Right EC2' },
              { id: 'k4', label: 'Consolidate', sub: 'Shrinks at Night' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: 'Boot in ~45s' },
            caption: 'Step 1 — HPA scales PODS; Karpenter scales right-sized NODES automatically in ~45 seconds — then consolidates idle nodes overnight to cut AWS bills.'
          }
        ]
      },
      pillars: {
        importance: 'Without node autoscaling, HPA hits a ceiling (`Pending` pods) during traffic spikes and you overpay for idle EC2 nodes overnight.',
        why: 'Operators encode expert operational playbooks (backups, upgrades, failover) into automated Kubernetes control loops.',
        where: ['AWS EKS + Karpenter, Prometheus Operator (`ServiceMonitor`), Strimzi Kafka Operator, ArgoCD'],
        how: {
          intro: 'Let Prometheus auto-scrape Spring Boot Actuator metrics using a `ServiceMonitor` CRD:',
          file: 'order-servicemonitor.yaml',
          lang: 'yaml',
          code: `apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: order-service
spec:
  selector:
    matchLabels: { app: order-service }
  endpoints:
    - port: http
      path: /actuator/prometheus
      interval: 15s`
        },
        conditions: {
          useWhen: ['Growing EKS clusters needing automated right-sized Spot/Graviton scaling and declarative monitoring'],
          avoidWhen: ['Single static 2-node cluster — standard managed node group + Cluster Autoscaler is simpler'],
          alternatives: 'AWS EKS Auto Mode manages node provisioning automatically.'
        }
      },
      practice: {
        task: 'Distinguish HPA vs Karpenter/Cluster Autoscaler in one sentence each.',
        solution: 'HPA scales the *number of Pods* for an app; Karpenter/Cluster Autoscaler scales the *number/size of underlying EC2 Worker Nodes*.'
      },
      projectLink: { stage: 6, text: 'Pair Stage 6 HPA with Karpenter + Prometheus `ServiceMonitor` scraping `/actuator/prometheus`.' },
      quiz: {
        question: 'If HPA wants 10 pods but existing worker nodes only have room for 6, what component adds new EC2 nodes automatically?',
        options: ['Karpenter (or Cluster Autoscaler)', 'ConfigMap', 'Ingress Controller'],
        correctIndex: 0,
        explanation: 'Pod autoscaling (HPA) works hand-in-hand with node autoscaling (Karpenter / Cluster Autoscaler).'
      }
    }
  ],
  'cicd-jenkins': [
    {
      id: 'cicd-git-workflows',
      title: 'Git Essentials for CI: PRs, Branch Protection & Rebase',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master team Git hygiene before CI/CD: feature branches, required PR status checks, squash merges, and when to `rebase` vs `merge`.',
      animation: {
        mode: 'pipeline',
        title: 'Protected Main Branch Team Workflow',
        steps: [
          {
            nodes: [
              { id: 'g1', label: 'Feature Branch', sub: 'feat/cart-api' },
              { id: 'g2', label: 'Pull Request', sub: 'Code Review' },
              { id: 'g3', label: 'CI Green Gate', sub: 'Tests + Trivy' },
              { id: 'g4', label: 'Squash Merge', sub: 'Clean main History' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 3, label: 'Protected main' },
            caption: 'Step 1 — Branch protection blocks direct pushes to `main` until tests pass AND a teammate approves the PR.'
          }
        ]
      },
      pillars: {
        importance: 'CI/CD cannot protect production if anyone can push broken untested commits straight to `main`.',
        why: 'Small short-lived PRs get faster, more thorough code reviews and keep merge conflicts tiny.',
        where: ['Every GitHub, GitLab, and Bitbucket engineering team'],
        how: {
          intro: 'Daily clean Git workflow syncing safely with `main`:',
          file: 'git-daily.sh',
          lang: 'bash',
          code: `git checkout -b feat/order-etag
# ... make small focused commit ...
git fetch origin
git rebase origin/main          # Replay local commit cleanly on top of latest main
git push -u origin feat/order-etag`
        },
        conditions: {
          useWhen: ['Always protect `main` with required CI checks + at least 1 review'],
          avoidWhen: ['NEVER `git push --force` on shared branches (`main`, `release/*`) — use `--force-with-lease` on personal PR branches only'],
          alternatives: 'Trunk-based development with short-lived branches (<1–2 days) + feature flags.'
        }
      },
      practice: {
        task: 'Enable branch protection on your GitHub repository requiring PR reviews before merging into `main`.',
        solution: 'In GitHub Repo Settings → Rules / Branches → Require status checks + pull request before merging.'
      },
      projectLink: { stage: 6, text: 'Protect ShopStream `main` so Jenkins deploys only reviewed, green commits.' },
      quiz: {
        question: 'Why should you avoid running `git push --force` on a shared branch like `main`?',
        options: [
          'It rewrites shared commit history and can silently overwrite teammates’ commits.',
          'It deletes GitHub Actions YAML files.',
          'It breaks Java syntax compilation.'
        ],
        correctIndex: 0,
        explanation: 'Use `git revert` on shared branches so history stays safe and auditable.'
      }
    },
    {
      id: 'cicd-jenkins-creds-multibranch',
      title: 'Jenkins Credentials, Multibranch Pipelines & Webhooks',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Store AWS/Docker secrets safely inside Jenkins Credentials Store (masked in logs!), auto-discover PR branches via Multibranch, and archive test reports.',
      animation: {
        mode: 'pipeline',
        title: 'Safe Secret Injection via Jenkins withCredentials',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'Credentials Store', sub: 'Encrypted Vault' },
              { id: 'c2', label: 'withCredentials', sub: 'Scoped Env Var' },
              { id: 'c3', label: 'Console Logs', sub: 'Auto Masked ****' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Zero Plaintext Leaks' },
            caption: 'Step 1 — Jenkins decrypts credentials only inside that scoped block and masks matching values as `****` in console logs automatically.'
          }
        ]
      },
      pillars: {
        importance: 'Hardcoding passwords inside a `Jenkinsfile` exposes secrets to every developer and Git backup forever.',
        why: 'Multibranch Pipelines automatically run CI on every new PR branch without manually configuring a new Jenkins job each time.',
        where: ['Enterprise Jenkins servers deploying to AWS ECR/EKS, Nexus, or SonarQube'],
        how: {
          intro: 'Use `withCredentials` and publish JUnit XML test results in `Jenkinsfile`:',
          file: 'jenkins-creds.groovy',
          lang: 'groovy',
          code: `stage('Publish Test Report') {
  steps { sh 'mvn -B test' }
  post { always { junit '**/target/surefire-reports/*.xml' } }
}
stage('Push ECR') {
  steps {
    withCredentials([usernamePassword(credentialsId: 'docker-reg', usernameVariable: 'U', passwordVariable: 'P')]) {
      sh 'echo "$P" | docker login -u "$U" --password-stdin'
    }
  }
}`
        },
        conditions: {
          useWhen: ['All secret-dependent CI steps (use OIDC short-lived IAM federation when available instead of long-lived keys!)'],
          avoidWhen: ['Never pass passwords on CLI args (`docker login -p $PASS`) — use `--password-stdin` so `ps` cannot leak them'],
          alternatives: 'GitHub Actions OIDC (`aws-actions/configure-aws-credentials`) — zero static AWS keys!'
        }
      },
      practice: {
        task: 'Replace `docker login -p` with `--password-stdin` and add `post { always { junit ... } }` so failing test diffs render visually inside Jenkins.',
        solution: '`always` guarantees test reports publish even when a test assertion fails the stage!'
      },
      projectLink: { stage: 6, text: 'Keep Stage 6 Jenkins credentials out of Git using `withCredentials` or IAM OIDC.' },
      quiz: {
        question: 'Why should CI scripts use `docker login --password-stdin` instead of `docker login -p $PASSWORD`?',
        options: [
          'CLI arguments can appear in warning logs and OS process lists (`ps`); stdin avoids exposing the secret.',
          '`-p` disables HTTPS registry login.',
          '`--password-stdin` caches passwords forever in Git.'
        ],
        correctIndex: 0,
        explanation: 'Passing secrets over stdin keeps them out of shell history and process listings.'
      }
    },
    {
      id: 'cicd-semver-dora-flags',
      title: 'Feature Flags, SemVer & DORA Engineering Metrics',
      level: 'Advanced',
      duration: '11 min',
      summary: 'Ship unfinished code safely behind Feature Flags (decouple deploy from release) and measure real team delivery health with the 4 DORA metrics.',
      animation: {
        mode: 'compare',
        title: 'Big Risky Release vs Feature-Flagged Continuous Release',
        steps: [
          {
            leftTitle: 'Deploy == Release',
            leftItems: ['Long-lived 3-week branches', 'Painful merge conflicts', 'Bad bug requires redeploy'],
            rightTitle: 'Deploy != Release (Flags)',
            rightItems: ['Merge small PRs daily (flag OFF)', 'Enable for internal 5% first', 'Kill switch disables in 1s'],
            activeSide: 'right',
            metric: '4 DORA Metrics: Frequency · Lead Time · CFR · MTTR',
            caption: 'Step 1 — Feature flags turn scary rollbacks into a 1-second toggle with zero redeploy!'
          }
        ]
      },
      pillars: {
        importance: 'High-performing teams deploy frequently AND stay stable by measuring Lead Time, Deployment Frequency, Change Failure Rate, and MTTR.',
        why: 'Decoupling code deployment from customer feature launch eliminates frantic late-night rollbacks.',
        where: ['Gradual beta launches, A/B checkout tests, emergency kill switches'],
        how: {
          intro: 'Guard a new checkout flow behind a feature flag (always clean up stale flags later!):',
          file: 'CheckoutFlag.java',
          lang: 'java',
          code: `if (flags.isEnabled("new-express-checkout", userId)) {
  return expressCheckout.process(order);
}
return legacyCheckout.process(order);`
        },
        conditions: {
          useWhen: ['Risky revenue-critical changes, beta customer rollouts, kill switches'],
          avoidWhen: ['Remove temporary rollout flags once at 100% — stale flags create dead branching debt'],
          alternatives: 'OpenFeature standard, Unleash (open-source), LaunchDarkly.'
        }
      },
      practice: {
        task: 'List the 4 DORA metrics and write one concrete action that improves each for a Java Spring Boot team.',
        solution: 'Deploy Freq (small PRs), Lead Time (fast CI), CFR (Testcontainers + Canary), MTTR (immutable SHA rollback + tracing).'
      },
      projectLink: { stage: 6, text: 'Measure ShopStream CI/CD health with DORA metrics and safe canary rollouts.' },
      quiz: {
        question: 'Which 4 metrics make up the industry-standard DORA software delivery framework?',
        options: [
          'Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Mean Time to Recovery (MTTR).',
          'Lines of Code, Hours Worked, Bug Ticket Count, and Story Points.',
          'CPU Speed, RAM Size, Disk IOPS, and Wi-Fi Bandwidth.'
        ],
        correctIndex: 0,
        explanation: 'DORA balances both delivery speed (Frequency, Lead Time) and operational stability (CFR, MTTR).'
      }
    }
  ],
  aws: [
    {
      id: 'aws-basics-global-setup',
      title: 'AWS Regions, AZs, Root Account MFA & IAM Setup',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Start safely on AWS from day one: understand Regions vs Availability Zones, lock your Root account with MFA, and never use Root for daily engineering.',
      animation: {
        mode: 'hub',
        title: 'AWS Region Containing Isolated Availability Zones (Data Centers)',
        steps: [
          {
            center: { label: 'Region: ap-south-1', sub: 'Geographic Area' },
            satellites: [
              { label: 'AZ-a (Isolated)', sub: 'Own Power & Cooling' },
              { label: 'AZ-b (Isolated)', sub: 'Low-latency Fiber' },
              { label: 'AZ-c (Isolated)', sub: 'Multi-AZ Quorum' },
              { label: 'Root MFA + Budget', sub: 'Day-1 Security' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: '<2ms Between AZs',
            caption: 'Step 1 — Each AZ is one or more separate physical data centers with independent power/flood risk, linked by ultra-fast private fiber.'
          }
        ]
      },
      pillars: {
        importance: 'Every week new learners lose accounts or receive surprise bills by exposing Root access keys or forgetting MFA and billing alerts.',
        why: 'Regions satisfy latency and data residency laws; AZs provide fault isolation inside a region.',
        where: ['First 15 minutes of setting up every personal or company AWS account'],
        how: {
          intro: 'Day-1 AWS account safety checklist (do before launching ANY resource):',
          file: 'aws-day1-checklist.txt',
          lang: 'text',
          code: `1. Enable Hardware/App MFA on the Root account & lock away credentials
2. Never create long-lived Root Access Keys
3. Create an IAM Identity Center (SSO) / limited admin user for daily login
4. Turn on AWS Budget alert ($10/mo personal sandbox, right-sized for prod)
5. Turn on CloudTrail auditing & S3 Block Public Access at account level`
        },
        conditions: {
          useWhen: ['Every single AWS account — personal learning sandbox or enterprise org'],
          avoidWhen: ['Never share one IAM user’s access keys across multiple teammates or apps'],
          alternatives: 'AWS Organizations + SCP guardrails for multi-account isolation (dev / staging / prod).'
        }
      },
      practice: {
        task: 'If you have a personal AWS account, verify Root MFA is ON, create a `$10/month` Budget email alert, and enable account-level S3 Block Public Access.',
        solution: 'All three take under 5 minutes in AWS Console and prevent catastrophic mistakes.'
      },
      projectLink: { stage: 6, text: 'Day-1 foundation before provisioning ShopStream VPC & EKS.' },
      quiz: {
        question: 'What is the FIRST security step you should take right after creating a new AWS account?',
        options: [
          'Enable MFA on the Root account, create no Root access keys, and use least-privilege IAM/SSO users for daily work.',
          'Create Root access keys and push them to a public GitHub repo.',
          'Disable CloudTrail and billing alerts.'
        ],
        correctIndex: 0,
        explanation: 'The Root account has unrestricted control over billing and account deletion — protect it strictly.'
      }
    },
    {
      id: 'aws-lambda-serverless',
      title: 'AWS Lambda, API Gateway & Java SnapStart',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Run event-driven Java glue tasks (S3 invoice triggers, SQS workers) paying literally $0 when idle — and crush Java cold starts with AWS Lambda SnapStart.',
      animation: {
        mode: 'pipeline',
        title: 'Serverless S3 Upload -> AWS Lambda -> Invoice Record',
        steps: [
          {
            nodes: [
              { id: 'l1', label: 'S3 Upload', sub: 'image.jpg PUT' },
              { id: 'l2', label: 'Lambda (Java 21)', sub: 'SnapStart Warm' },
              { id: 'l3', label: 'Resize + Save', sub: 'Pay per ms' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: '0 Idle Cost' },
            caption: 'Step 1 — Event triggers Lambda automatically, scales to 500 concurrent invocations in seconds, and costs $0 at 3 AM when nobody uploads.'
          }
        ]
      },
      pillars: {
        importance: 'Not every tiny job deserves a 24/7 Kubernetes Deployment! Event-driven glue work is often 10× cheaper and simpler on Lambda.',
        why: 'SnapStart snapshots an initialized JVM Firecracker microVM at publish time so cold starts drop from ~5s down to ~200ms.',
        where: ['S3 thumbnail/PDF processing, SQS background handlers, webhook adapters, scheduled scripts'],
        how: {
          intro: 'Minimal AWS Lambda Java 21 handler (zero framework bloat for tiny tasks!):',
          file: 'ResizeHandler.java',
          lang: 'java',
          code: `public class ResizeHandler implements RequestHandler<S3Event, String> {
  @Override
  public String handleRequest(S3Event event, Context ctx) {
    String key = event.getRecords().getFirst().getS3().getObject().getKey();
    ctx.getLogger().log("Processing S3 object: " + key);
    return "OK:" + key;
  }
}`
        },
        conditions: {
          useWhen: ['Spiky or rare event-driven tasks finishing quickly (<15 min max Lambda timeout)'],
          avoidWhen: ['Steady 24/7 high-throughput APIs — ECS Fargate / EKS is usually cheaper and has zero cold-start jitter'],
          alternatives: 'Micronaut / Quarkus / GraalVM Native on Lambda for ultra-fast cold starts.'
        }
      },
      practice: {
        task: 'Decide: EKS vs Lambda for (a) core 500 RPS checkout API, (b) resizing uploaded avatars ~200 times/day.',
        solution: '(a) EKS / ECS Fargate (steady load, warm JVM), (b) Lambda + S3 event trigger (near-free, zero server ops).'
      },
      projectLink: { stage: 6, text: 'Offload ShopStream PDF invoice generation or thumbnail resizing to AWS Lambda.' },
      quiz: {
        question: 'How does AWS Lambda SnapStart drastically reduce Java cold-start latency?',
        options: [
          'It caches an initialized microVM snapshot at publish time and restores it on invocation instead of booting the JVM from scratch.',
          'It disables garbage collection permanently.',
          'It converts Java code into Python.'
        ],
        correctIndex: 0,
        explanation: 'SnapStart skips repetitive classloading and framework startup on cold invocations.'
      }
    },
    {
      id: 'aws-terraform-iac',
      title: 'Infrastructure as Code: Terraform State, Modules & Drift',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Never click-ops production VPCs, RDS, and IAM roles manually! Declare repeatable cloud infrastructure in Git with remote locked Terraform state.',
      animation: {
        mode: 'pipeline',
        title: 'Safe Team Terraform Workflow (Plan in PR -> Apply on Merge)',
        steps: [
          {
            nodes: [
              { id: 't1', label: 'Edit .tf Files', sub: 'Open PR' },
              { id: 't2', label: 'terraform plan', sub: 'Preview Diff' },
              { id: 't3', label: 'S3 + State Lock', sub: 'Prevent Clashes' },
              { id: 't4', label: 'terraform apply', sub: 'Prod Updated' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'Zero Click-Ops' },
            caption: 'Step 1 — `terraform plan` previews exact creates, updates, and DANGEROUS destroys before touching a single real AWS resource.'
          }
        ]
      },
      pillars: {
        importance: 'Console clicking creates un-reproducible snowflakes where staging never matches prod and one wrong click deletes a live subnet.',
        why: 'Remote encrypted state (S3 + DynamoDB/native lock) keeps teammates from corrupting state concurrently and recreates whole environments in minutes.',
        where: ['VPCs, EKS clusters, RDS, S3 buckets, IAM roles across dev/staging/prod'],
        how: {
          intro: 'Store Terraform state remotely in an encrypted, versioned S3 bucket with locking — NEVER commit `terraform.tfstate` to Git:',
          file: 'backend.tf',
          lang: 'hcl',
          code: `terraform {
  backend "s3" {
    bucket       = "shopstream-tfstate-prod"
    key          = "prod/eks/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true # Prevents concurrent team apply collisions!
  }
}`
        },
        conditions: {
          useWhen: ['Every production AWS environment — reusable modules keep dev/staging/prod identical'],
          avoidWhen: ['NEVER commit `*.tfstate` (contains secrets in plaintext!) or run `terraform apply -auto-approve` blindly without reviewing `plan`'],
          alternatives: 'AWS CDK (write IaC in Java or TypeScript), OpenTofu, Pulumi.'
        }
      },
      practice: {
        task: 'Review a `terraform plan` diff carefully: spot why `-/+ destroy and then create replacement` on an `aws_db_instance` is a red-alert outage.',
        solution: 'Some attribute edits force RDS replacement! Always enable `deletion_protection = true` and `prevent_destroy = true` on prod databases.'
      },
      projectLink: { stage: 6, text: 'Provision Stage 6 VPC, EKS, RDS, S3, and ECR cleanly via Terraform.' },
      quiz: {
        question: 'Why must `terraform.tfstate` NEVER be committed to a Git repository?',
        options: [
          'State files frequently contain sensitive secrets/passwords in plaintext and lack concurrent team locking in Git.',
          'Terraform cannot read JSON files.',
          'Git ignores files ending in `.tfstate` automatically.'
        ],
        correctIndex: 0,
        explanation: 'Always store state in an encrypted remote backend (like S3 with locking enabled).'
      }
    }
  ]
};
