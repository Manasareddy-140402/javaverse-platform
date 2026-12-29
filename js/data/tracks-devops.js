export const DEVOPS_TRACKS = [
  {
    id: 'docker',
    title: 'Docker & Containers',
    shortTitle: 'Docker',
    icon: '🐳',
    color: '#0ea5e9',
    phase: 'Phase 4 · Cloud & DevOps',
    phaseNum: 4,
    description:
      'Kill "It works on my machine!" forever: container internals, layered multi-stage Dockerfiles for lean Java images, networking, volumes, and Docker Compose.',
    topics: [
      {
        id: 'docker-layers',
        title: 'Containers vs VMs & Multi-Stage Dockerfile',
        level: 'Beginner',
        duration: '12 min',
        summary: 'Compare heavy Virtual Machines to lightweight containers — and shrink a 650 MB Java image down to ~180 MB using a multi-stage build.',
        animation: {
          mode: 'compare',
          title: 'Virtual Machines vs Docker Containers (Shared Host Kernel)',
          steps: [
            {
              leftTitle: 'Virtual Machine (Heavy)',
              leftItems: ['Own full Guest OS (GBs)', 'Boots in 30–90 seconds', 'High RAM overhead'],
              rightTitle: 'Docker Container (Lean)',
              rightItems: ['Shares Host Linux Kernel', 'Starts in ~0.5–2 seconds', 'Exact same image everywhere'],
              activeSide: 'right',
              metric: '10× higher density per server!',
              caption: 'Step 1 — Docker packages your JAR + JRE + configs into an immutable image while sharing the host OS kernel via namespaces & cgroups.'
            },
            {
              leftItems: ['Single-stage image: 680 MB', 'Includes Maven + JDK + source!'],
              rightItems: ['Stage 1: Build JAR (JDK)', 'Stage 2: Runtime only (JRE)', 'Final image: ~185 MB + non-root!'],
              activeSide: 'right',
              metric: 'Faster CI builds + smaller attack surface',
              caption: 'Step 2 — Multi-stage builds discard Maven and source code from the final production image, keeping it small, fast, and secure.'
            }
          ]
        },
        pillars: {
          importance: 'Docker guarantees your Spring Boot app runs identically on a Mac laptop, a Jenkins build agent, and an AWS EKS cluster.',
          why: 'Manual server setup drifts over time (wrong Java version, missing env vars). Immutable container images make deployments repeatable and instant to roll back.',
          where: ['Local dev stacks (Postgres + Kafka + Redis), CI builds, ECS/EKS production clusters'],
          how: {
            intro: 'Production-grade multi-stage Dockerfile for Java 21 Spring Boot (runs as non-root user!):',
            file: 'Dockerfile',
            lang: 'dockerfile',
            code: `# Stage 1: Build JAR with Maven (cached dependency layer!)
FROM maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q clean package -DskipTests

# Stage 2: Minimal JRE runtime only (no compiler/source inside!)
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseZGC", "-jar", "app.jar"]`
          },
          conditions: {
            useWhen: ['Packaging any backend service, worker, or local DB dependency cleanly'],
            avoidWhen: [
              'Never bake DB passwords or AWS keys into a Dockerfile (pass them at runtime via Env/Secrets!)',
              'Never run containers as root in production!'
            ],
            alternatives: 'Cloud Native Buildpacks (`mvn spring-boot:build-image`), Podman.'
          }
        },
        projectLink: { stage: 5, text: 'Stage 5 writes multi-stage Dockerfiles for all ShopStream Java microservices.' },
        quiz: {
          question: 'Why do we copy pom.xml and run dependency:go-offline BEFORE copying src/ in a Dockerfile?',
          options: [
            'So Docker caches downloaded Maven dependencies and doesn’t re-download them on every small code edit.',
            'Because Docker cannot copy Java files unless pom.xml runs first.',
            'To skip compiling tests.'
          ],
          correctIndex: 0,
          explanation: 'Docker layer caching invalidates downstream layers only when inputs change. Dependencies change rarely compared to source code.'
        }
      },
      {
        id: 'docker-compose',
        title: 'Docker Compose (Local Full-Stack Cloud)',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Spin up Spring Boot, PostgreSQL, Redis, and Kafka together with ONE command (`docker compose up`) on an isolated virtual bridge network.',
        animation: {
          mode: 'hub',
          title: 'Docker Compose Bridge Network (DNS by Service Name)',
          steps: [
            {
              center: { label: 'shopstream-net', sub: 'Docker DNS', color: '#0ea5e9' },
              satellites: [
                { label: 'order-service', sub: ':8080', color: '#4ade80' },
                { label: 'postgres', sub: ':5432 + Volume', color: '#34d399' },
                { label: 'redis', sub: ':6379 Cache', color: '#fb7185' },
                { label: 'kafka', sub: ':9092 Broker', color: '#fbbf24' }
              ],
              active: [0, 1, 2, 3, 4],
              packetLabel: 'postgres:5432',
              caption: 'Step 1 — Compose gives every container automatic DNS! order-service connects to jdbc:postgresql://postgres:5432 instead of fragile IPs.'
            }
          ]
        },
        pillars: {
          importance: 'New engineers join the team and boot the entire distributed backend in 60 seconds instead of spending 2 days installing databases manually.',
          why: 'Managing 5 `docker run` commands with volumes, ports, and env vars by hand is error-prone. Compose declares the whole stack as version-controlled YAML.',
          where: ['Local developer machines and automated integration test environments'],
          how: {
            intro: 'Boot Postgres + Redis + Order Service with healthchecks and persistent volumes:',
            file: 'docker-compose.yml',
            lang: 'yaml',
            code: `services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: shopstream
      POSTGRES_PASSWORD: devpassword
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s

  order-service:
    build: ./order-service
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/shopstream
    depends_on:
      postgres:
        condition: service_healthy
volumes:
  pgdata:`
          },
          conditions: {
            useWhen: ['Local dev environments, demos, single-host staging stacks'],
            avoidWhen: ['Multi-node auto-scaling HA production clusters — use Kubernetes (EKS) or AWS ECS!'],
            alternatives: 'Testcontainers (spin up real Postgres/Kafka automatically inside JUnit tests!).'
          }
        },
        projectLink: { stage: 5, text: 'Stage 5 creates docker-compose.yml running all 4 ShopStream services + Postgres + Redis + Kafka.' },
        quiz: {
          question: 'Why do we attach a named volume (`pgdata:/var/lib/postgresql/data`) to the PostgreSQL container?',
          options: [
            'So database tables survive when the container is stopped, recreated, or upgraded.',
            'To make SQL queries bypass disk completely.',
            'To expose port 5432 publicly to the internet.'
          ],
          correctIndex: 0,
          explanation: 'Container filesystems are ephemeral; named volumes persist state outside the container lifecycle.'
        }
      }
    ]
  },
  {
    id: 'kubernetes',
    title: 'Kubernetes (K8s)',
    shortTitle: 'Kubernetes',
    icon: '☸️',
    color: '#6366f1',
    phase: 'Phase 4 · Cloud & DevOps',
    phaseNum: 4,
    description:
      'Run containers at massive scale with zero downtime: Pods, Deployments, self-healing reconciliation, Services, Ingress, ConfigMaps/Secrets, and HPA autoscaling.',
    topics: [
      {
        id: 'k8s-self-healing',
        title: 'Pods, Deployments & Self-Healing Loop',
        level: 'Intermediate',
        duration: '15 min',
        summary: 'Watch Kubernetes continuously compare Desired State (replicas: 3) against Actual State — instantly replacing crashed pods and rolling out zero-downtime updates.',
        animation: {
          mode: 'k8s',
          title: 'Kubernetes Reconciliation Loop & Rolling Update',
          steps: [
            {
              desired: 3,
              pods: [
                { name: 'order-a1', ver: 'v1', status: 'Running' },
                { name: 'order-b2', ver: 'v1', status: 'Running' },
                { name: 'order-c3', ver: 'v1', status: 'Running' }
              ],
              caption: 'Step 1 — Deployment declares replicas: 3 (Desired State). Control Plane keeps 3 healthy v1 pods behind the ClusterIP Service.'
            },
            {
              desired: 3,
              pods: [
                { name: 'order-a1', ver: 'v1', status: 'Running' },
                { name: 'order-b2', ver: 'v1', status: 'Crashed' },
                { name: 'order-c3', ver: 'v1', status: 'Running' }
              ],
              caption: 'Step 2 — Pod order-b2 crashes (OutOfMemoryError)! Actual state (2) ≠ Desired state (3).'
            },
            {
              desired: 3,
              pods: [
                { name: 'order-a1', ver: 'v1', status: 'Running' },
                { name: 'order-d4', ver: 'v1', status: 'Starting' },
                { name: 'order-c3', ver: 'v1', status: 'Running' }
              ],
              caption: 'Step 3 — Self-Healing! ReplicaSet automatically schedules replacement pod order-d4 with zero manual intervention.'
            },
            {
              desired: 3,
              pods: [
                { name: 'order-x1', ver: 'v2', status: 'Running' },
                { name: 'order-y2', ver: 'v2', status: 'Running' },
                { name: 'order-z3', ver: 'v2', status: 'Running' }
              ],
              caption: 'Step 4 — Rolling Update swaps v1 → v2 one pod at a time AFTER readiness probes pass — zero downtime for shoppers!'
            }
          ]
        },
        pillars: {
          importance: 'Kubernetes eliminates 3 AM manual server restarts and lets you ship dozens of zero-downtime releases per day across multi-zone cloud nodes.',
          why: 'Plain `docker run` on one VM has a single point of failure. K8s schedules pods across multiple nodes, restarts failures, routes traffic, and autoscales CPU bursts.',
          where: ['AWS EKS, Google GKE, Azure AKS running production microservices'],
          how: {
            intro: 'Declarative Deployment + Service YAML with resource limits & Actuator probes:',
            file: 'order-deployment.yaml',
            lang: 'yaml',
            code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  selector:
    matchLabels: { app: order-service }
  template:
    metadata:
      labels: { app: order-service }
    spec:
      containers:
        - name: order-service
          image: 123456789.dkr.ecr.us-east-1.amazonaws.com/order-service:v2.4
          ports: [{ containerPort: 8080 }]
          resources:
            requests: { cpu: "250m", memory: "512Mi" }
            limits: { memory: "768Mi" }
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            initialDelaySeconds: 15
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            initialDelaySeconds: 30`
          },
          conditions: {
            useWhen: [
              'Multiple microservices needing HA, rolling deploys, autoscaling, and multi-cloud portability'
            ],
            avoidWhen: [
              'Small single-app projects — Kubernetes has real operational complexity! Use AWS ECS Fargate, App Runner, or Render instead.'
            ],
            alternatives: 'AWS ECS Fargate (simpler AWS-native containers), Cloud Run, Railway.'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 deploys all ShopStream microservices onto AWS EKS with rolling updates & HPA.' },
        quiz: {
          question: 'Why does a Kubernetes Deployment set `readinessProbe` pointing to `/actuator/health/readiness`?',
          options: [
            'So K8s waits until the new Spring Boot pod is fully connected and ready before shifting live user traffic to it.',
            'To increase the container CPU limit automatically.',
            'To expose database passwords inside pod logs.'
          ],
          correctIndex: 0,
          explanation: 'Without a readiness probe, K8s sends requests the instant the container starts—before Spring Boot finishes booting.'
        }
      },
      {
        id: 'k8s-services-hpa',
        title: 'Services, Ingress, Secrets & HPA Autoscaling',
        level: 'Intermediate',
        duration: '13 min',
        summary: 'Learn why Pod IPs change constantly, how Services give stable DNS names, how Ingress terminates HTTPS, and how HPA scales pods under traffic spikes.',
        animation: {
          mode: 'pipeline',
          title: 'External HTTPS Request Through AWS ALB Ingress → Service → Pods',
          steps: [
            {
              nodes: [
                { id: 'usr', label: 'Shopper', sub: 'HTTPS api.shop.com', color: '#22d3ee' },
                { id: 'ing', label: 'Ingress (ALB)', sub: 'TLS + Path Rule', color: '#fb923c' },
                { id: 'svc', label: 'K8s Service', sub: 'Stable Virtual IP', color: '#6366f1' },
                { id: 'hpa', label: 'HPA Autoscaler', sub: '3 → 10 Pods!', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'TLS :443' },
              caption: 'Step 1 — User hits https://api.shop.com/orders. Ingress Controller terminates HTTPS and routes `/orders` to order-service.'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'DNS Route' },
              caption: 'Step 2 — Because Pod IPs are ephemeral, the K8s Service provides a permanent internal DNS name (`http://order-service:8080`).'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'CPU > 70%!' },
              caption: 'Step 3 — Flash sale hits! HPA detects average CPU > 70% and automatically scales replicas from 3 up to 10 pods—then scales back down at night!'
            }
          ]
        },
        pillars: {
          importance: 'Pods die and get new IPs every deploy. Stable Service discovery + externalized Secrets + HPA autoscaling keep cloud costs low and uptime high.',
          why: 'Hardcoding container IPs breaks instantly on restart. Hardcoding secrets into images leaks credentials.',
          where: ['Production EKS / GKE traffic routing, TLS termination, and flash-sale autoscaling'],
          how: {
            intro: 'Attach a HorizontalPodAutoscaler (HPA) to scale pods automatically on CPU load:',
            file: 'order-hpa.yaml',
            lang: 'yaml',
            code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`
          },
          conditions: {
            useWhen: ['Traffic spikes unpredictably (e-commerce sales, morning peaks, campaigns)'],
            avoidWhen: ['Plain K8s Secrets are only Base64-encoded! Use AWS Secrets Manager + External Secrets Operator in prod.'],
            alternatives: 'KEDA (autoscale pods directly based on Kafka consumer lag!).'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 connects AWS ALB Ingress, Secrets Manager, and HPA to ShopStream.' },
        quiz: {
          question: 'Why do microservices talk to a Kubernetes Service name instead of connecting directly to a Pod IP?',
          options: [
            'Pod IPs change every time a pod restarts or scales; a Service gives a stable DNS name and load-balances across healthy pods.',
            'Pod IPs are blocked from using HTTP inside Kubernetes.',
            'Services automatically encrypt SQL queries.'
          ],
          correctIndex: 0,
          explanation: 'A Service dynamically tracks healthy pod endpoints matching its label selector behind one stable DNS address.'
        }
      }
    ]
  },
  {
    id: 'cicd-jenkins',
    title: 'CI/CD & Jenkins',
    shortTitle: 'CI/CD & Jenkins',
    icon: '🚀',
    color: '#fb7185',
    phase: 'Phase 4 · Cloud & DevOps',
    phaseNum: 4,
    description:
      'Automate everything from `git push` to production: Continuous Integration, automated JUnit/Testcontainers tests, security scanning, Jenkinsfiles, and safe Canary rollouts.',
    topics: [
      {
        id: 'jenkins-pipeline',
        title: 'CI/CD Pipeline Stages & Jenkinsfile',
        level: 'Intermediate',
        duration: '13 min',
        summary: 'Trace every automated gate between a developer’s git push and a live Kubernetes rollout — catching broken code before customers ever see it.',
        animation: {
          mode: 'pipeline',
          title: 'Automated Jenkins CI/CD Pipeline (Git Push → EKS)',
          steps: [
            {
              nodes: [
                { id: 'j1', label: 'Git Push', sub: 'PR / Main', color: '#22d3ee' },
                { id: 'j2', label: 'Build & Test', sub: 'mvn verify', color: '#6366f1' },
                { id: 'j3', label: 'Scan (SAST)', sub: 'Sonar + Trivy', color: '#fbbf24' },
                { id: 'j4', label: 'Docker → ECR', sub: 'Tag Git SHA', color: '#fb923c' },
                { id: 'j5', label: 'Deploy EKS', sub: 'Rollout + Smoke', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'Webhook' },
              caption: 'Step 1 — Developer pushes code to GitHub. A webhook immediately triggers the declarative Jenkinsfile pipeline.'
            },
            {
              activeIndex: 1,
              packet: { from: 1, to: 2, label: 'Tests ✓' },
              caption: 'Step 2 — Maven compiles Java 21 code and runs unit + Testcontainers integration tests. Any failure STOPS the deploy!'
            },
            {
              activeIndex: 2,
              packet: { from: 2, to: 3, label: '0 CVEs' },
              caption: 'Step 3 — SonarQube checks code quality/bugs and Trivy scans the Docker image for high-severity CVEs.'
            },
            {
              activeIndex: 3,
              packet: { from: 3, to: 4, label: 'sha:9f3c2a' },
              caption: 'Step 4 — Image is tagged with immutable Git SHA (never `:latest`!) and pushed to AWS ECR.'
            },
            {
              activeIndex: 4,
              packet: { from: 4, to: 4, label: 'Live ✓' },
              caption: 'Step 5 — Deploy stage updates EKS Deployment YAML, waits for rollout status, and runs smoke checks automatically.'
            }
          ]
        },
        pillars: {
          importance: 'Manual SSH deploys cause typos, skipped tests, and stressful late-night releases. CI/CD turns shipping into a boring, repeatable 5-minute pipeline.',
          why: 'Every change is tested, scanned, built once as an immutable Docker image, and promoted identically from Dev → Staging → Prod.',
          where: ['Enterprise Java shops using Jenkins, GitHub Actions, GitLab CI, and ArgoCD'],
          how: {
            intro: 'Keep your pipeline **as code** in a version-controlled `Jenkinsfile` inside the Git repo:',
            file: 'Jenkinsfile',
            lang: 'groovy',
            code: `pipeline {
  agent any
  environment {
    ECR_REPO = '123456789.dkr.ecr.us-east-1.amazonaws.com/order-service'
    IMAGE_TAG = "\${GIT_COMMIT.take(7)}"
  }
  stages {
    stage('Build & Test') {
      steps { sh 'mvn -B clean verify' }
    }
    stage('Docker Build & Push') {
      steps {
        sh "docker build -t \$ECR_REPO:\$IMAGE_TAG ."
        sh "docker push \$ECR_REPO:\$IMAGE_TAG"
      }
    }
    stage('Deploy to EKS') {
      when { branch 'main' }
      steps {
        sh "kubectl set image deployment/order-service order-service=\$ECR_REPO:\$IMAGE_TAG"
        sh 'kubectl rollout status deployment/order-service --timeout=180s'
      }
    }
  }
}`
          },
          conditions: {
            useWhen: ['Every team project — automate builds & tests from day one!'],
            avoidWhen: [
              'Never use `:latest` image tags in production (impossible to trace or roll back safely!)',
              'Starting greenfield on GitHub? GitHub Actions is much lower maintenance than self-hosted Jenkins.'
            ],
            alternatives: 'GitHub Actions, GitLab CI, ArgoCD (GitOps continuous delivery for Kubernetes).'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 includes a complete Jenkinsfile building, scanning, pushing to ECR, and deploying ShopStream.' },
        quiz: {
          question: 'Why should CI/CD pipelines tag Docker images with the Git commit SHA instead of `:latest`?',
          options: [
            'Immutable tags guarantee exact traceability and reliable instant rollbacks to any previous build.',
            'Docker refuses to push images named :latest.',
            'Git SHA tags compress Java bytecode by 50%.'
          ],
          correctIndex: 0,
          explanation: 'Mutable tags like :latest hide which code version is actually running and break deterministic rollbacks.'
        }
      },
      {
        id: 'cicd-canary-bg',
        title: 'Blue-Green & Canary Deployments',
        level: 'Advanced',
        duration: '12 min',
        summary: 'Ship risky checkout changes to just 5% of real users first — watch error rates — then promote to 100% or roll back in 2 seconds.',
        animation: {
          mode: 'compare',
          title: 'Blue-Green Switch vs Progressive Canary Rollout',
          steps: [
            {
              leftTitle: 'Blue-Green (2 Identical Envs)',
              leftItems: ['Blue = live v1 (100%)', 'Green = idle v2 (tested)', 'Flip router 100% instantly'],
              rightTitle: 'Canary (Gradual Blast Radius)',
              rightItems: ['v2 starts at 5% traffic', 'Monitor p99 latency & 5xx', '5% → 25% → 100% safely'],
              activeSide: 'both',
              metric: 'Instant rollback in seconds if error rate spikes!',
              caption: 'Step 1 — Blue-Green trades double compute cost for instant cutover; Canary limits bugs to a tiny slice of users first.'
            }
          ]
        },
        pillars: {
          importance: 'Tests never catch every real-world edge case. Progressive delivery limits blast radius so a bad release never hurts 100% of customers.',
          why: 'In-place restarts cause downtime and expose everyone to bugs simultaneously.',
          where: ['Amazon, Stripe, Netflix, and high-revenue e-commerce checkout APIs'],
          how: {
            intro: 'Remember the **Expand-and-Contract** rule for database migrations during zero-downtime deploys:',
            file: 'zero-downtime-migration.sql',
            lang: 'sql',
            code: `-- Release 1 (Expand): add new nullable column while v1 & v2 both run
ALTER TABLE orders ADD COLUMN discount_cents INT;

-- Release 2: app writes BOTH old & new columns, backfills history

-- Release 3 (Contract): drop old column ONLY after v1 pods are 100% gone!`
          },
          conditions: {
            useWhen: ['High-traffic payment, checkout, or auth services where downtime costs revenue'],
            avoidWhen: ['Internal low-risk scripts or dev sandboxes where simple rolling updates suffice'],
            alternatives: 'Feature flags (LaunchDarkly / Unleash) decouple code deploy from feature release!'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 explains safe rollout + Flyway expand-and-contract steps for ShopStream updates.' },
        quiz: {
          question: 'During a Canary rollout, why do we send only 5% of traffic to v2 first?',
          options: [
            'To verify real error rates and latency while minimizing user impact if a bug slips past tests.',
            'Because Kubernetes cannot run more than 5% of pods on v2.',
            'To avoid running unit tests in CI.'
          ],
          correctIndex: 0,
          explanation: 'A small canary catches production issues early before exposing all customers.'
        }
      }
    ]
  },
  {
    id: 'aws',
    title: 'AWS Cloud',
    shortTitle: 'AWS',
    icon: '☁️',
    color: '#f59e0b',
    phase: 'Phase 4 · Cloud & DevOps',
    phaseNum: 4,
    description:
      'Architect secure, scalable production infrastructure on AWS: VPC public/private subnets, ALB, IAM least privilege, EKS/ECS, RDS, S3, SQS, and CloudWatch.',
    topics: [
      {
        id: 'aws-vpc-architecture',
        title: 'VPC, Subnets, ALB & Security Groups',
        level: 'Intermediate',
        duration: '14 min',
        summary: 'Design a classic 3-tier secure AWS architecture where browsers hit only the Load Balancer while Java apps and RDS databases stay hidden inside private subnets.',
        animation: {
          mode: 'pipeline',
          title: 'Production AWS 3-Tier Network Traffic Flow',
          steps: [
            {
              nodes: [
                { id: 'w1', label: 'Internet', sub: 'HTTPS :443', color: '#22d3ee' },
                { id: 'w2', label: 'ALB (Public)', sub: 'Public Subnet', color: '#fb923c' },
                { id: 'w3', label: 'EKS Pods', sub: 'Private Subnet', color: '#6366f1' },
                { id: 'w4', label: 'RDS Postgres', sub: 'DB Private Subnet', color: '#34d399' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'TLS :443' },
              caption: 'Step 1 — Public Internet can ONLY reach the Application Load Balancer (ALB) inside the public subnet. Direct SSH/DB access is blocked!'
            },
            {
              activeIndex: 2,
              packet: { from: 1, to: 2, label: 'SG Allow :8080' },
              caption: 'Step 2 — ALB forwards HTTP :8080 to Spring Boot pods in private subnets across 2 Availability Zones (AZ-a & AZ-b) for high availability.'
            },
            {
              activeIndex: 3,
              packet: { from: 2, to: 3, label: 'SG Allow :5432' },
              caption: 'Step 3 — RDS PostgreSQL accepts port 5432 ONLY from the app Security Group—never from the public internet!'
            }
          ]
        },
        pillars: {
          importance: 'A single misconfigured Security Group (`0.0.0.0/0` on port 5432 or an open S3 bucket) leads to instant data breaches.',
          why: 'Defense-in-depth isolates public entry points from private compute and databases so attackers cannot directly scan your servers.',
          where: ['Virtually every production Java backend deployed on AWS'],
          how: {
            intro: 'Keep AWS infrastructure repeatable with **Infrastructure as Code** (Terraform example):',
            file: 'security-groups.tf',
            lang: 'hcl',
            code: `# Database SG allows port 5432 ONLY from the app Security Group (never 0.0.0.0/0!)
resource "aws_security_group" "rds_sg" {
  name   = "shopstream-rds-sg"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.app_sg.id]
  }
}`
          },
          conditions: {
            useWhen: ['Every production AWS workload — isolate databases & EKS nodes in private subnets!'],
            avoidWhen: ['Never attach a public IP to RDS PostgreSQL in production!'],
            alternatives: 'AWS CDK (TypeScript/Java IaC) or CloudFormation.'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 places ShopStream’s ALB in public subnets and EKS + RDS + MSK in private subnets.' },
        quiz: {
          question: 'Which subnet should host your production RDS PostgreSQL database?',
          options: [
            'A private subnet whose Security Group allows port 5432 ONLY from the application layer Security Group.',
            'A public subnet open to 0.0.0.0/0 for convenience.',
            'Inside the developer laptop’s Wi-Fi network.'
          ],
          correctIndex: 0,
          explanation: 'Keeping databases in private subnets with least-privilege Security Groups blocks direct internet attacks.'
        }
      },
      {
        id: 'aws-services-choice',
        title: 'EC2 vs ECS vs EKS, S3, RDS & IAM',
        level: 'Beginner',
        duration: '13 min',
        summary: 'Stop getting lost in 200+ AWS services — master the core 8 services every Java engineer uses and when to choose each.',
        animation: {
          mode: 'hub',
          title: 'Core AWS Building Blocks Around a Java Microservice',
          steps: [
            {
              center: { label: 'EKS / ECS', sub: 'Java Compute', color: '#f59e0b' },
              satellites: [
                { label: 'RDS Multi-AZ', sub: 'Managed Postgres', color: '#34d399' },
                { label: 'Amazon S3', sub: 'Images & PDFs', color: '#38bdf8' },
                { label: 'IAM Role (IRSA)', sub: 'Zero Static Keys', color: '#fb7185' },
                { label: 'CloudWatch', sub: 'Logs & Alarms', color: '#a78bfa' }
              ],
              active: [0, 1, 2, 3, 4],
              packetLabel: 'Least Privilege',
              caption: 'Step 1 — Use IAM Roles instead of hardcoded AWS access keys! S3 stores product images/invoices; RDS automates DB backups & failover; CloudWatch alerts on 5xx spikes.'
            }
          ]
        },
        pillars: {
          importance: 'Picking managed AWS services (RDS, S3, SQS, EKS) saves months of undifferentiated ops work like patching disks and configuring backups.',
          why: 'Managing raw EC2 databases and self-hosted file servers manually increases outage risk compared to managed Multi-AZ cloud primitives.',
          where: ['Production SaaS, fintech, e-commerce, and enterprise migrations'],
          how: {
            intro: 'Upload order invoices securely to S3 using AWS SDK v2 (credentials come automatically from IAM Role — zero secrets in code!):',
            file: 'InvoiceStorageService.java',
            lang: 'java',
            code: `@Service
public class InvoiceStorageService {
  private final S3Client s3 = S3Client.create(); // Uses pod IAM role automatically!

  public void uploadInvoice(String bucket, String orderId, byte[] pdfBytes) {
    s3.putObject(
      PutObjectRequest.builder()
        .bucket(bucket)
        .key("invoices/" + orderId + ".pdf")
        .contentType("application/pdf")
        .build(),
      RequestBody.fromBytes(pdfBytes)
    );
  }
}`
          },
          conditions: {
            useWhen: [
              'EC2: full OS control or legacy non-containerized workloads',
              'ECS Fargate: simplest managed Docker on AWS (great default for small-medium teams!)',
              'EKS: Kubernetes ecosystem, multi-cloud portability, large microservice platforms'
            ],
            avoidWhen: ['Never store binary images/PDFs inside PostgreSQL BLOBs — store them in S3 and save only the S3 URL in Postgres!'],
            alternatives: 'AWS Lambda for rare event-driven glue tasks; AWS MSK (managed Kafka) or SQS (zero-ops queues).'
          }
        },
        projectLink: { stage: 6, text: 'Stage 6 completes ShopStream with AWS EKS, RDS Postgres, S3 invoices, ECR, IAM IRSA, and CloudWatch.' },
        quiz: {
          question: 'How should a Java microservice running on AWS EKS authenticate to upload PDF invoices to Amazon S3?',
          options: [
            'Attach a least-privilege IAM Role (via IRSA / Pod Identity) — never hardcode AWS access keys.',
            'Paste AWS_ACCESS_KEY_ID into GitHub inside application.yml.',
            'Make the S3 bucket completely public for write access.'
          ],
          correctIndex: 0,
          explanation: 'IAM Roles provide short-lived, auto-rotated credentials with minimal permissions and zero leaked static secrets.'
        }
      }
    ]
  }
];
