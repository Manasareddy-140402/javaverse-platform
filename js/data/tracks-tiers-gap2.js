// Tier-Balance Expansion (Phases 3 & 4): ensures every track covers Basic -> Intermediate -> Advanced thoroughly.

export const GAP2_TOPICS = {
  microservices: [
    {
      id: 'ms-basics-intro',
      title: 'What Are Microservices & Sync vs Async Basics',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Start from scratch: understand independent services, bounded contexts, and when two services should talk over REST (sync) vs events (async).',
      animation: {
        mode: 'compare',
        title: 'Synchronous REST vs Asynchronous Events',
        steps: [
          {
            leftTitle: 'Sync (REST / gRPC)',
            leftItems: ['Caller waits for reply', 'Simple request -> response', 'If target is down, caller waits'],
            rightTitle: 'Async (Kafka / SQS)',
            rightItems: ['Caller emits event & returns', 'Consumer runs at own pace', 'Downstream outage stays isolated'],
            activeSide: 'both',
            metric: 'Sync for immediate answers, Async for background reactions',
            caption: 'Step 1 — Use synchronous REST when the user needs data right now (fetch price); use async events for side effects (send email, analytics).'
          }
        ]
      },
      pillars: {
        importance: 'Understanding service boundaries and sync vs async is the foundation before touching gateways, circuit breakers, or Sagas.',
        why: 'Chaining 6 synchronous REST calls together multiplies latency and turns one slow dependency into a full-site outage.',
        where: ['E-commerce checkouts, banking platforms, SaaS modular architectures'],
        how: {
          intro: 'Split services around business capabilities (nouns teams own), not technical layers:',
          file: 'service-boundaries.txt',
          lang: 'text',
          code: `Good split (business capability):
  product-service  -> catalog, pricing, inventory display
  order-service    -> cart checkout, order lifecycle
  notify-service   -> emails, SMS, push notifications

Bad split (technical layer):
  controller-service -> service-layer -> database-service (tightly coupled)`
        },
        conditions: {
          useWhen: ['Clear domain ownership where services change on different schedules'],
          avoidWhen: ['Tiny MVP apps — start with a single well-structured Spring Boot app first'],
          alternatives: 'Modular Monolith (separate packages inside one deployable JAR).'
        }
      },
      practice: {
        task: 'Classify 3 ShopStream actions as Sync or Async: (a) check product price, (b) send order confirmation email, (c) update monthly analytics table.',
        solution: '(a) Sync REST/gRPC (user is waiting), (b) Async event (email shouldn’t slow checkout), (c) Async event.'
      },
      projectLink: { stage: 3, text: 'Stage 3 introduces the first bounded-context split across ShopStream.' },
      quiz: {
        question: 'Which communication style is best for sending a welcome email after a user signs up?',
        options: [
          'Asynchronous event (Kafka or SQS) so signup finishes quickly even if the email provider is slow.',
          'Hold the signup HTTP request open waiting for SMTP retries for 30 seconds.',
          'Write emails to a local laptop folder.'
        ],
        correctIndex: 0,
        explanation: 'Async messaging keeps user-facing response times fast and resilient against third-party hiccups.'
      }
    },
    {
      id: 'ms-12factor-basics',
      title: '12-Factor App Principles for Cloud Services',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Learn the core cloud-native rules every microservice follows: stateless processes, env-based config, stdout logs, and fast graceful shutdown.',
      animation: {
        mode: 'pipeline',
        title: 'Four Essential 12-Factor Rules for Java Services',
        steps: [
          {
            nodes: [
              { id: 'f1', label: 'Env Config', sub: 'No hardcoded URLs', color: '#a2a7b3' },
              { id: 'f2', label: 'Stateless App', sub: 'No local disk state', color: '#e08244' },
              { id: 'f3', label: 'Stdout Logs', sub: 'Ship via collector', color: '#a2a7b3' },
              { id: 'f4', label: 'Parity', sub: 'Same image everywhere', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 3, label: 'Scale Any Pod' },
            caption: 'Step 1 — Because pods store zero local session or upload files on container disk, Kubernetes can kill or multiply them freely.'
          }
        ]
      },
      pillars: {
        importance: 'Almost every container and Kubernetes bug traces back to violating a 12-Factor rule (saving uploads to `/tmp`, hardcoding IPs, storing sessions in RAM).',
        why: 'Stateless processes with externalized config scale horizontally with zero manual wiring.',
        where: ['AWS ECS/EKS, Kubernetes, Cloud Run, Heroku — every modern PaaS'],
        how: {
          intro: 'Store user files in S3 and sessions in Redis/JWT — never on local container disk:',
          file: 'application.yml',
          lang: 'yaml',
          code: `spring:
  datasource:
    url: \${DB_URL}
    username: \${DB_USER}
    password: \${DB_PASSWORD}
# Zero secrets committed; identical JAR runs in dev, staging, and prod.`
        },
        conditions: {
          useWhen: ['Every containerized Java service deployed to Docker, ECS, or Kubernetes'],
          avoidWhen: ['Avoid writing permanent PDFs or log files inside the container filesystem'],
          alternatives: 'External backing services: RDS, Redis, S3, CloudWatch.'
        }
      },
      practice: {
        task: 'Audit one existing Spring project and list anything that would break if 3 copies ran simultaneously on 3 different servers.',
        solution: 'Look for local file uploads, `HttpSession` in memory, hardcoded `localhost`, and un-locked `@Scheduled` jobs.'
      },
      projectLink: { stage: 5, text: 'All 5 ShopStream services follow 12-Factor rules before containerizing in Stage 5.' },
      quiz: {
        question: 'Why must a cloud-native microservice stay stateless (no user session or uploaded files on local pod disk)?',
        options: [
          'So any replica can handle any request and pods can be replaced or scaled freely without losing user data.',
          'Because Linux deletes files every 60 seconds.',
          'Because Java cannot read from disks.'
        ],
        correctIndex: 0,
        explanation: 'Keep state in dedicated backing services (Postgres, Redis, S3) so compute stays disposable and elastic.'
      }
    }
  ],
  kafka: [
    {
      id: 'kafka-basics-why',
      title: 'Event-Driven Basics: Why Message Brokers Exist',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Start from zero with zero jargon: compare tightly coupled direct API calls against decoupled publish/subscribe messaging.',
      animation: {
        mode: 'pipeline',
        title: 'Decoupling Checkout From Slow Downstream Work',
        steps: [
          {
            nodes: [
              { id: 'o', label: 'Order API', sub: 'Returns 201', color: '#e08244' },
              { id: 'b', label: 'Kafka Log', sub: 'Buffer & Replay', color: '#a2a7b3' },
              { id: 'e', label: 'Email Svc', sub: 'Reads later', color: '#4cc38a' },
              { id: 'a', label: 'Analytics', sub: 'Own copy', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'OrderPlaced' },
            caption: 'Step 1 — Order API drops one event into Kafka and finishes in 15ms. Email and Analytics can even be offline briefly without losing a single order.'
          }
        ]
      },
      pillars: {
        importance: 'Every modern distributed backend uses asynchronous events to absorb traffic spikes and decouple teams.',
        why: 'Direct synchronous calls fail when one downstream consumer crashes or slows down during peak sales.',
        where: ['Order notifications, bank transaction feeds, ride-sharing location streams'],
        how: {
          intro: 'Think in immutable past-tense **events** ("something happened"), not commands:',
          file: 'event-naming.txt',
          lang: 'text',
          code: `Event (good, broadcast fact):  OrderPlaced, PaymentSucceeded, ItemShipped
Command (coupled to 1 receiver): SendEmailNow, UpdateAnalyticsTable`
        },
        conditions: {
          useWhen: ['One fact interests multiple services, or spikes must be buffered smoothly'],
          avoidWhen: ['User expects an immediate yes/no answer in the same HTTP call (use REST)'],
          alternatives: 'AWS SQS/SNS or RabbitMQ for simpler lightweight queues.'
        }
      },
      practice: {
        task: 'Rewrite these coupled REST calls into past-tense Kafka events: `POST /email/welcome`, `POST /loyalty/addPoints`, `POST /crm/createLead`.',
        solution: 'Publish one `UserRegistered` event; Email, Loyalty, and CRM each subscribe independently.'
      },
      projectLink: { stage: 4, text: 'Stage 4 turns ShopStream’s checkout into an event-driven architecture.' },
      quiz: {
        question: 'Which event name follows best practice for Kafka event-driven architecture?',
        options: ['OrderPlaced (past-tense fact)', 'SendOrderEmailNow (imperative command)', 'DoWork123'],
        correctIndex: 0,
        explanation: 'Producers announce what happened without knowing or caring which downstream services react.'
      }
    },
    {
      id: 'kafka-basics-components',
      title: 'Producers, Brokers & Consumers From Scratch',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Learn the 4 building blocks of Kafka in plain English: Producer writes, Broker stores durably on disk, Topic organizes, Consumer reads.',
      animation: {
        mode: 'pipeline',
        title: 'Your First Kafka Message Journey',
        steps: [
          {
            nodes: [
              { id: 'p', label: 'Producer', sub: 'Java App', color: '#e08244' },
              { id: 'br', label: 'Broker', sub: 'Stores Topic Log', color: '#a2a7b3' },
              { id: 'c', label: 'Consumer', sub: 'Reads Offset 0..N', color: '#4cc38a' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 1, label: 'send(topic, key, val)' },
            caption: 'Step 1 — Producer appends a record (`key`, `value`, `timestamp`) to a named Topic (e.g., `order-events`).'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'poll() batch' },
            caption: 'Step 2 — Consumers PULL batches at their own safe pace using `poll()`, so fast producers can never overwhelm slow consumers.'
          }
        ]
      },
      pillars: {
        importance: 'Understanding pull-based consumption and append-only disk logs explains why Kafka stays fast even under millions of messages per second.',
        why: 'Traditional push queues drown slow consumers during spikes; Kafka lets consumers pull only what they can handle.',
        where: ['Spring Boot microservices communicating through `KafkaTemplate` and `@KafkaListener`'],
        how: {
          intro: 'Minimal Spring Boot Kafka topic creation bean:',
          file: 'KafkaTopicConfig.java',
          lang: 'java',
          code: `@Configuration
public class KafkaTopicConfig {
  @Bean
  NewTopic orderEventsTopic() {
    return TopicBuilder.name("order-events")
      .partitions(3)
      .replicas(1) // Use 3 in production clusters
      .build();
  }
}`
        },
        conditions: {
          useWhen: ['When starting any new Spring Kafka microservice or local Compose lab'],
          avoidWhen: ['Remember: Kafka stores bytes, so agree on serialization (JSON/Avro) across producer and consumer'],
          alternatives: 'Confluent Cloud or AWS MSK to skip managing brokers locally.'
        }
      },
      practice: {
        task: 'Create a topic `user-events` with 3 partitions and trace which component tracks the last read position (offset).',
        solution: 'The consumer group commits offsets into Kafka’s internal `__consumer_offsets` topic.'
      },
      projectLink: { stage: 4, text: 'Stage 4 defines `order-events` with `TopicBuilder` inside `order-service`.' },
      quiz: {
        question: 'In Apache Kafka, how do consumers receive messages from a broker?',
        options: [
          'Consumers pull batches from the broker at their own pace (backpressure-safe).',
          'Brokers force-push every message immediately even if consumers run out of memory.',
          'Producers connect directly to consumers over JDBC.'
        ],
        correctIndex: 0,
        explanation: 'Pull-based reading lets slow consumers stay stable and enables easy offset replay.'
      }
    }
  ],
  docker: [
    {
      id: 'docker-networking-volumes',
      title: 'Docker Networking, Named Volumes & Bind Mounts',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Connect containers cleanly via user-defined bridge DNS, persist Postgres data across restarts with named volumes, and spot ephemeral disk traps.',
      animation: {
        mode: 'compare',
        title: 'Container Ephemeral Disk vs Persistent Named Volume',
        steps: [
          {
            leftTitle: 'Writable Container Layer',
            leftItems: ['Deleted on `docker rm`', 'Lost during image upgrades', 'OK for temp cache only'],
            rightTitle: 'Named Volume (`pgdata`)',
            rightItems: ['Lives outside container', 'Survives upgrades & restarts', 'Ideal for Postgres / Kafka'],
            activeSide: 'right',
            metric: 'Always back up stateful volumes outside the host',
            caption: 'Step 1 — Recreating a database container without a volume wipes every table permanently.'
          }
        ]
      },
      pillars: {
        importance: 'The top two beginner Docker failures are "connection refused to localhost" between containers and accidentally wiping local database data.',
        why: 'Inside a container, `localhost` means *that container itself*, not your laptop or neighbor container. Bridge networks give service-name DNS.',
        where: ['Local multi-service development, CI integration stacks, self-hosted staging nodes'],
        how: {
          intro: 'Create an isolated network and persistent database volume directly via CLI:',
          file: 'docker-net-vol.sh',
          lang: 'bash',
          code: `docker network create shopstream-net
docker volume create pgdata

docker run -d --name postgres --network shopstream-net \
  -e POSTGRES_PASSWORD=devpass -v pgdata:/var/lib/postgresql/data postgres:16-alpine

# From another container on shopstream-net, connect to host "postgres:5432"`
        },
        conditions: {
          useWhen: [
            'Named volumes: databases, brokers, persistent state',
            'Bind mounts: live-reloading local source code during dev'
          ],
          avoidWhen: ['Never connect to `localhost:5432` from inside an app container — use the service name `postgres:5432`'],
          alternatives: 'Managed cloud databases (RDS) in production instead of container volumes.'
        }
      },
      practice: {
        task: 'Stop and delete your local Postgres container, recreate it attaching the same `pgdata` volume, and verify your tables are still intact.',
        solution: '`docker rm -f postgres` followed by `docker run ... -v pgdata:/var/lib/postgresql/data ...` preserves every row.'
      },
      projectLink: { stage: 5, text: 'Stage 5 wires `shopstream-net` DNS and `pgdata` volumes inside `docker-compose.yml`.' },
      quiz: {
        question: 'Inside `order-service` container, why does `jdbc:postgresql://localhost:5432` fail to reach a separate `postgres` container?',
        options: [
          'Each container has its own network namespace, so `localhost` refers only to `order-service` itself — use the service name `postgres`.',
          'PostgreSQL disables TCP inside Docker.',
          'JDBC only supports IPv6.'
        ],
        correctIndex: 0,
        explanation: 'User-defined Docker networks resolve sibling container names automatically via embedded DNS.'
      }
    },
    {
      id: 'docker-buildkit-distroless',
      title: 'BuildKit Cache Mounts, Distroless & Layer Internals',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Cut CI Docker builds from 4 minutes to 20 seconds using BuildKit cache mounts and shrink attack surface with shell-less Distroless images.',
      animation: {
        mode: 'compare',
        title: 'Standard Alpine Image vs Shell-less Distroless Runtime',
        steps: [
          {
            leftTitle: 'Standard JDK Image',
            leftItems: ['Contains shell, curl, package mgr', 'Larger CVE scan surface', 'Slower ECR pull on scale-out'],
            rightTitle: 'Distroless JRE Image',
            rightItems: ['ONLY JRE + app.jar', 'No shell for attackers to exec', 'Fast cold pull & minimal CVEs'],
            activeSide: 'right',
            metric: 'Smaller image = faster Kubernetes autoscaling',
            caption: 'Step 1 — Removing shells and package managers shrinks both attack surface and autoscaling pod pull time.'
          }
        ]
      },
      pillars: {
        importance: 'During flash-sale autoscaling, Kubernetes must pull your container image onto brand-new nodes fast. Every 300 MB saved speeds recovery.',
        why: 'BuildKit `--mount=type=cache` keeps `~/.m2` cached across builds even when `pom.xml` changes slightly.',
        where: ['High-scale CI pipelines and security-hardened enterprise container platforms'],
        how: {
          intro: 'Combine BuildKit Maven cache mount with a shell-less Distroless Java 21 runtime:',
          file: 'Dockerfile.distroless',
          lang: 'dockerfile',
          code: `# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -q -B package -DskipTests

FROM gcr.io/distroless/java21-debian12:nonroot
COPY --from=build /app/target/*.jar /app/app.jar
ENTRYPOINT ["/app/app.jar"]`
        },
        conditions: {
          useWhen: ['Production images exposed behind public APIs and strict Trivy/SOC2 CVE gates'],
          avoidWhen: ['Debugging inside a running Distroless pod uses `kubectl debug --target=...` ephemeral containers (no bash inside)'],
          alternatives: 'Spring Boot layered JARs + Paketo Buildpacks.'
        }
      },
      practice: {
        task: 'Enable Spring Boot layered JAR extraction (`layertools`) so code edits only push a tiny ~2 MB application layer instead of the 60 MB dependencies layer.',
        solution: 'Use `java -Djarmode=layertools -jar app.jar extract` in the builder stage and `COPY` dependencies before `application/`.'
      },
      projectLink: { stage: 6, text: 'Shrink ShopStream EKS images and speed up Jenkins builds with BuildKit caching.' },
      quiz: {
        question: 'What is the main security benefit of a Distroless Java runtime image?',
        options: [
          'It strips shells, package managers, and unused OS tools, drastically shrinking both CVE count and post-exploit options.',
          'It disables TLS encryption.',
          'It prevents Java from connecting to PostgreSQL.'
        ],
        correctIndex: 0,
        explanation: 'If an attacker gains code execution, there is no shell or `curl` binary available to pivot further.'
      }
    }
  ],
  kubernetes: [
    {
      id: 'k8s-basics-architecture',
      title: 'Why Kubernetes? Control Plane, Nodes & First Pod',
      level: 'Beginner',
      duration: '12 min',
      summary: 'Start from zero: understand the difference between a single Docker host and a multi-node Kubernetes cluster running Pods across Worker Nodes.',
      animation: {
        mode: 'hub',
        title: 'Kubernetes Cluster: Control Plane + Worker Nodes',
        steps: [
          {
            center: { label: 'Control Plane', sub: 'API Server · Scheduler · etcd', color: '#e08244' },
            satellites: [
              { label: 'Worker Node 1', sub: 'kubelet + Pods', color: '#4cc38a' },
              { label: 'Worker Node 2', sub: 'kubelet + Pods', color: '#4cc38a' },
              { label: 'Worker Node 3', sub: 'kubelet + Pods', color: '#4cc38a' },
              { label: 'Desired YAML', sub: 'Declarative State', color: '#a2a7b3' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Schedule Pod',
            caption: 'Step 1 — You hand YAML to the API Server. The Scheduler picks the best Worker Node with free CPU/RAM, and kubelet runs the container.'
          }
        ]
      },
      pillars: {
        importance: 'Understanding Control Plane vs Worker Nodes removes the intimidation of Kubernetes and makes every debugging command logical.',
        why: 'If one physical VM dies running Docker alone, everything on it stays down. Kubernetes automatically reschedules Pods onto healthy sibling nodes.',
        where: ['AWS EKS, Google GKE, Azure AKS, local learning with `kind` or `minikube`'],
        how: {
          intro: 'Run a Pod declaratively using minimal YAML:',
          file: 'hello-pod.yaml',
          lang: 'yaml',
          code: `apiVersion: v1
kind: Pod
metadata:
  name: order-demo
  labels: { app: order }
spec:
  containers:
    - name: order
      image: myrepo/order-service:1.0
      ports: [{ containerPort: 8080 }]`
        },
        conditions: {
          useWhen: ['In production, wrap Pods inside a Deployment (never deploy bare Pods — bare Pods do not self-heal on node loss)'],
          avoidWhen: ['Small 1-service apps — consider ECS Fargate or App Runner before operating K8s'],
          alternatives: 'Local practice clusters: `kind` or `k3s`.'
        }
      },
      practice: {
        task: 'Sketch the 4 Control Plane components (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) and write one sentence for each.',
        solution: 'API Server = front door, etcd = cluster state DB, Scheduler = picks node, Controller Manager = reconciles desired vs actual.'
      },
      projectLink: { stage: 6, text: 'Stage 6 deploys ShopStream onto managed AWS EKS worker nodes.' },
      quiz: {
        question: 'Which Kubernetes Control Plane component stores the cluster’s desired and current state?',
        options: ['etcd', 'kube-proxy', 'Dockerfile'],
        correctIndex: 0,
        explanation: 'etcd is the consistent key-value store backing every Kubernetes object; all access goes through kube-apiserver.'
      }
    },
    {
      id: 'k8s-basics-kubectl',
      title: 'Namespaces, Labels & Essential kubectl Workflow',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master the 6 daily `kubectl` commands used to inspect broken pods, read logs, check startup events, and organize apps into namespaces.',
      animation: {
        mode: 'pipeline',
        title: 'Standard Kubernetes Debugging Loop',
        steps: [
          {
            nodes: [
              { id: 'k1', label: 'get pods', sub: 'Spot CrashLoop', color: '#e05b5b' },
              { id: 'k2', label: 'describe pod', sub: 'Read Events', color: '#e08244' },
              { id: 'k3', label: 'logs --previous', sub: 'Stack Trace', color: '#a2a7b3' },
              { id: 'k4', label: 'Fix & Rollout', sub: 'Healthy Running', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Find Root Cause' },
            caption: 'Step 1 — `describe pod` catches scheduling/OOM/image-pull errors; `logs --previous` shows the exact crash stack trace before restart.'
          }
        ]
      },
      pillars: {
        importance: 'Knowing where to look during `ImagePullBackOff`, `Pending`, or `CrashLoopBackOff` cuts outage recovery from hours to 2 minutes.',
        why: 'Namespaces isolate dev/staging/prod cleanly; labels link Deployments, Services, NetworkPolicies, and PDBs together.',
        where: ['Every day-to-day Kubernetes engineering and on-call shift'],
        how: {
          intro: 'The 6 commands that solve 90% of Kubernetes troubleshooting:',
          file: 'kubectl-daily.sh',
          lang: 'bash',
          code: `kubectl get pods -n prod
kubectl describe pod <pod-name> -n prod
kubectl logs -f <pod-name> -n prod
kubectl logs --previous <pod-name> -n prod
kubectl port-forward svc/order-service 8080:8080 -n prod
kubectl rollout status deploy/order-service -n prod`
        },
        conditions: {
          useWhen: ['Organize workloads into separate namespaces (`dev`, `staging`, `prod`, `monitoring`)'],
          avoidWhen: ['Do not deploy apps into the `default` namespace in shared production clusters'],
          alternatives: 'Visual cluster inspectors like `k9s` or Lens.'
        }
      },
      practice: {
        task: 'Match each status to its first command: (a) `Pending`, (b) `CrashLoopBackOff`, (c) `ImagePullBackOff`.',
        solution: '(a) `describe pod` (insufficient CPU/RAM or node selector), (b) `logs --previous`, (c) `describe pod` (wrong tag or missing ECR auth).'
      },
      projectLink: { stage: 6, text: 'Isolate ShopStream environments cleanly using Kubernetes namespaces.' },
      quiz: {
        question: 'Which command shows the logs from a container that JUST crashed and restarted in `CrashLoopBackOff`?',
        options: ['kubectl logs --previous <pod-name>', 'kubectl delete namespace prod', 'kubectl get nodes'],
        correctIndex: 0,
        explanation: '`--previous` fetches stdout/stderr from the terminated container instance before the current restart.'
      }
    }
  ],
  'cicd-jenkins': [
    {
      id: 'cicd-basics-concepts',
      title: 'CI vs Continuous Delivery vs Continuous Deployment',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Learn the exact difference between CI, Delivery, and Deployment from scratch — and why manual deploys break teams as codebases grow.',
      animation: {
        mode: 'pipeline',
        title: 'From Code Commit to Live Production (CI → CD)',
        steps: [
          {
            nodes: [
              { id: 'ci', label: 'CI', sub: 'Build + Test Every PR', color: '#a2a7b3' },
              { id: 'cd1', label: 'Cont. Delivery', sub: 'Ready + Manual Gate', color: '#e08244' },
              { id: 'cd2', label: 'Cont. Deployment', sub: 'Auto Ship to Prod', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Artifact Verified' },
            caption: 'Step 1 — CI verifies every commit automatically; Delivery keeps `main` always shippable with one click; Deployment ships automatically once checks pass.'
          }
        ]
      },
      pillars: {
        importance: 'CI/CD removes integration nightmares ("works on my branch, breaks on merge day") and turns releases into small, safe daily habits.',
        why: 'Deploying 1 huge batch once a month creates massive risk; deploying 10 tiny tested changes a day makes bugs trivial to spot and revert.',
        where: ['Every modern software team shipping web, API, or cloud services'],
        how: {
          intro: 'Start small — your very first CI pipeline only needs 3 clear stages:',
          file: 'minimal-ci.yml',
          lang: 'yaml',
          code: `# Stage 1: Compile & Lint
# Stage 2: Automated Unit & Integration Tests
# Stage 3: Build & Store Immutable Artifact (JAR or Docker SHA)`
        },
        conditions: {
          useWhen: [
            'CI: literally day 1 of any repo with 1+ developer',
            'Continuous Delivery: regulated apps needing a quick human release approval'
          ],
          avoidWhen: ['Do not turn on auto Continuous Deployment without strong automated tests and fast rollback monitoring'],
          alternatives: 'Feature flags so code merges daily while features turn on gradually.'
        }
      },
      practice: {
        task: 'Look at this JavaVerse repo’s live deployment: whenever `main` updates, GitHub Pages deploys automatically with no click. Is that Continuous Delivery or Continuous Deployment?',
        solution: 'Continuous Deployment — every commit on `main` goes straight to live production automatically.'
      },
      projectLink: { stage: 6, text: 'Stage 6 automates every gate from PR check through live EKS rollout.' },
      quiz: {
        question: 'What distinguishes Continuous Deployment from Continuous Delivery?',
        options: [
          'Continuous Deployment automatically releases every passing change to production with no manual approval click.',
          'Continuous Deployment skips automated tests.',
          'Continuous Delivery only works for Python.'
        ],
        correctIndex: 0,
        explanation: 'Both keep `main` release-ready; Deployment automates the final production promotion.'
      }
    },
    {
      id: 'cicd-ephemeral-agents',
      title: 'Ephemeral K8s Jenkins Agents & Safe Rollbacks',
      level: 'Advanced',
      duration: '12 min',
      summary: 'Stop bloating one static Jenkins server with stale caches! Spin up clean, isolated Kubernetes build pods per job and auto-rollback failed deploys.',
      animation: {
        mode: 'pipeline',
        title: 'Clean Ephemeral Jenkins Build Pod Lifecycle',
        steps: [
          {
            nodes: [
              { id: 'j1', label: 'PR Trigger', sub: 'Jenkins Controller', color: '#a2a7b3' },
              { id: 'j2', label: 'Spawn K8s Pod', sub: 'Maven + Trivy', color: '#e08244' },
              { id: 'j3', label: 'Run & Push', sub: 'Zero Cross-Leak', color: '#4cc38a' },
              { id: 'j4', label: 'Pod Deleted', sub: 'Pay Only While Busy', color: '#a2a7b3' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Isolated Build' },
            caption: 'Step 1 — Each pipeline spins up a fresh pod with exact tool versions, finishes the build, and vanishes — zero idle build VMs or dirty workspace bugs.'
          }
        ]
      },
      pillars: {
        importance: 'Static Jenkins agents accumulate conflicting JDK versions, leaked credentials, and runaway cloud costs when idle overnight.',
        why: 'Ephemeral build pods guarantee reproducible builds and auto-scale concurrency from 0 to 50 parallel PRs effortlessly.',
        where: ['Enterprise Jenkins Kubernetes plugin, self-hosted GitHub Actions ARC runners'],
        how: {
          intro: 'Add an automatic post-failure rollback step directly in a declarative `Jenkinsfile`:',
          file: 'rollback-stage.groovy',
          lang: 'groovy',
          code: `stage('Deploy') {
  steps {
    sh 'kubectl set image deploy/order-service order-service=\$ECR:\$TAG -n prod'
    sh 'kubectl rollout status deploy/order-service -n prod --timeout=180s'
  }
  post {
    failure {
      sh 'kubectl rollout undo deploy/order-service -n prod'
    }
  }
}`
        },
        conditions: {
          useWhen: ['Teams running many parallel PR builds across mixed Java/Node/Terraform toolchains'],
          avoidWhen: ['Never give build agents broad AWS AdministratorAccess — scope IAM permissions strictly to push ECR images'],
          alternatives: 'GitHub Actions hosted runners (ephemeral VMs out of the box).'
        }
      },
      practice: {
        task: 'Add a `post { failure { ... } }` rollback block to Stage 6’s `Jenkinsfile` and notify Slack/Teams on failure.',
        solution: '`kubectl rollout undo` immediately restores the previous healthy ReplicaSet if readiness probes time out.'
      },
      projectLink: { stage: 6, text: 'Harden ShopStream’s Stage 6 Jenkinsfile with automatic rollout rollback.' },
      quiz: {
        question: 'Why are ephemeral Kubernetes build agents preferred over one long-running shared Jenkins build VM?',
        options: [
          'Every build runs in a clean isolated environment with pinned tools and costs nothing when idle.',
          'Shared VMs cannot compile Java 21.',
          'Ephemeral pods bypass Docker image scanning.'
        ],
        correctIndex: 0,
        explanation: 'Disposable pods eliminate workspace pollution, version clashes, and idle compute waste.'
      }
    }
  ],
  aws: [
    {
      id: 'aws-iam-kms-security',
      title: 'IAM Policy Evaluation, KMS Encryption & Secrets',
      level: 'Advanced',
      duration: '13 min',
      summary: 'Think like a cloud security architect: master IAM explicit-deny evaluation, envelope encryption with AWS KMS, and automatic secret rotation.',
      animation: {
        mode: 'pipeline',
        title: 'AWS IAM Policy Evaluation Order',
        steps: [
          {
            nodes: [
              { id: 'i1', label: 'Start: Deny', sub: 'Default Deny All', color: '#a2a7b3' },
              { id: 'i2', label: 'Explicit Deny?', sub: 'Always Wins', color: '#e05b5b' },
              { id: 'i3', label: 'Explicit Allow?', sub: 'Least Privilege', color: '#4cc38a' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Check Policies' },
            caption: 'Step 1 — Any single explicit `Deny` (in IAM, SCP, or Bucket Policy) overrides EVERY `Allow`. No matching `Allow` defaults to Deny.'
          }
        ]
      },
      pillars: {
        importance: 'Broad `Action: "*"` IAM policies turn one small app vulnerability into full AWS account takeover.',
        why: 'Least-privilege IAM + KMS encryption-at-rest protect customer data even if a disk or snapshot is ever exposed.',
        where: ['AWS EKS IRSA / Pod Identity, RDS KMS encryption, S3 SSE-KMS, Secrets Manager rotation'],
        how: {
          intro: 'Grant an EKS pod permission ONLY to upload inside one S3 prefix — never full `AmazonS3FullAccess`:',
          file: 'invoice-iam-policy.json',
          lang: 'json',
          code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject", "s3:GetObject"],
    "Resource": "arn:aws:s3:::shopstream-invoices/invoices/*"
  }]
}`
        },
        conditions: {
          useWhen: ['Every single microservice IAM role, CI deploy role, and encrypted RDS/S3 resource'],
          avoidWhen: ['Never use the AWS root account for daily work — lock it with MFA and stop generating root access keys'],
          alternatives: 'IAM Access Analyzer to auto-generate tight policies from observed CloudTrail usage.'
        }
      },
      practice: {
        task: 'Narrow an overly broad `s3:*` policy down to only uploading/reading PDFs under `invoices/*` and list which actions disappear.',
        solution: 'Removing `s3:DeleteBucket`, `s3:ListAllMyBuckets`, and `s3:PutBucketPolicy` slashes blast radius immediately.'
      },
      projectLink: { stage: 6, text: 'Apply prefix-scoped IAM IRSA and KMS encryption to ShopStream S3 & RDS.' },
      quiz: {
        question: 'If an AWS identity has one policy allowing `s3:GetObject` and another policy explicitly denying `s3:*`, what is the final result?',
        options: ['DENIED — an explicit Deny always overrides every Allow.', 'ALLOWED because Allow is more specific.', 'Randomly chosen by AWS.'],
        correctIndex: 0,
        explanation: 'AWS evaluates explicit Deny first and immediately rejects matching requests.'
      }
    },
    {
      id: 'aws-multi-region-scale',
      title: 'High-Scale Architecture: Multi-Region & Failover',
      level: 'Advanced',
      duration: '14 min',
      summary: 'See when a global business outgrows Multi-AZ and moves to Active-Passive Warm Standby or Active-Active Multi-Region using Route 53 & Global DBs.',
      animation: {
        mode: 'hub',
        title: 'Multi-Region Warm Standby With Route 53 Health Failover',
        steps: [
          {
            center: { label: 'Route 53 DNS', sub: 'Health Check Failover', color: '#e08244' },
            satellites: [
              { label: 'us-east-1 (Primary)', sub: 'EKS + RDS Writer', color: '#4cc38a' },
              { label: 'eu-west-1 (Standby)', sub: 'Scaled Min + Replica', color: '#a2a7b3' },
              { label: 'S3 Cross-Region', sub: 'Async Replication', color: '#a2a7b3' },
              { label: 'CloudFront Edge', sub: 'Global Origin Group', color: '#4cc38a' }
            ],
            active: [0, 1, 4],
            packetLabel: 'Primary Healthy',
            caption: 'Step 1 — If an entire AWS region fails, Route 53 health checks detect 5xx/timeouts and shift global DNS traffic to the warm standby region.'
          }
        ]
      },
      pillars: {
        importance: 'Understanding Multi-AZ vs Multi-Region keeps you from under-protecting critical fintech systems or over-spending 3× on apps that only need Multi-AZ.',
        why: 'Multi-AZ protects against single data-center failure; Multi-Region protects against rare full-region outages and cuts global user latency.',
        where: ['Global payments, Tier-1 banking cores, worldwide SaaS meeting 99.99% SLAs'],
        how: {
          intro: 'Choose the simplest DR tier matching your SLA and budget:',
          file: 'dr-tiers.txt',
          lang: 'text',
          code: `Backup & Restore : RTO hours   | Cost $     (internal tools)
Pilot Light      : RTO ~15m    | Cost $$    (core DB replicated, scale app on DR)
Warm Standby     : RTO ~2–5m   | Cost $$$   (min prod running in 2nd region)
Active-Active    : RTO seconds | Cost $$$$  (99.99%+ global apps)`
        },
        conditions: {
          useWhen: ['Strict 99.99% SLAs, regulatory residency, or severe revenue loss during regional downtime'],
          avoidWhen: ['Most startups and SMB apps are well-served by Multi-AZ + tested automated backups until revenue requires Multi-Region'],
          alternatives: 'Aurora Global Database for sub-second cross-region Postgres read replication.'
        }
      },
      practice: {
        task: 'Pick the right DR tier for (a) an internal HR tool, (b) an e-commerce store earning $10k/hr, (c) a global payment rail with 99.99% SLA.',
        solution: '(a) Backup & Restore, (b) Multi-AZ + Pilot Light/Warm Standby, (c) Multi-Region Active-Active.'
      },
      projectLink: { stage: 6, text: 'Stage 6 completes ShopStream with Multi-AZ + documented regional DR upgrade path.' },
      quiz: {
        question: 'Which AWS DR strategy keeps a scaled-down live copy of your app and replicated database ready in a second region for fast failover?',
        options: ['Warm Standby', 'Backup and Restore only', 'Single-AZ EC2 instance'],
        correctIndex: 0,
        explanation: 'Warm Standby balances rapid RTO (minutes) with lower steady-state cost than full Active-Active.'
      }
    }
  ]
};
