# JavaVerse — Interactive Animated Java-to-Cloud Learning Platform

**Live Site (GitHub Pages):** https://manasareddy-140402.github.io/javaverse-platform/

Learn **Core Java, DSA, Databases, Spring Boot, REST APIs, Microservices, Apache Kafka, Docker, Kubernetes, CI/CD & Jenkins, and AWS** from scratch — every topic explained with **step-by-step interactive animations**, the **5-Pillar method**, real code examples, quizzes, and a **6-stage progressive capstone project (`ShopStream`)**.

## Quick Start (Zero Dependencies)

```bash
npm start
# or directly:
node server.js
```

Then open **http://localhost:3456** in your browser.

## What's Inside (End-to-End 4-Phase Curriculum)

- **11 Dedicated Technology Tracks · 65 Real-Time Topics:**
  - **Phase 1 · Core & DSA (15 topics)**
    1. **Core Java (8):** JVM/JDK/JRE, OOP & SOLID, Collections/HashMap, Streams/Optional, Virtual Threads, Memory Model (Stack/Heap/GC/Exceptions), Generics/Sealed/Pattern Matching, JUnit 5 & Mockito Testing
    2. **DSA (7):** Big-O & Sliding Window, Trees/BST/Heaps, Graphs/BFS/DFS, Dynamic Programming, Stacks/Queues & Monotonic Stack, Linked Lists & O(1) LRU Cache, Binary Search & Sorting
  - **Phase 2 · Data, Spring Boot & REST (20 topics)**
    3. **Databases & SQL (7):** B-Tree Indexing, ACID Transactions, SQL vs NoSQL, JPA/Hibernate N+1, Schema Design/3NF/Window SQL, Isolation Levels/MVCC/Deadlocks, Flyway/HikariCP/Read Replicas
    4. **Spring Boot (7):** IoC & DI, Auto-Config, Spring Security + JWT, Actuator & Probes, Bean Lifecycle & AOP Proxies, Redis `@Cacheable` & Profiles, Testcontainers Integration Testing
    5. **REST API Design (6):** HTTP & Idempotency, DTOs & RFC 9457 Errors, Cursor Pagination, Versioning/Rate Limiting/OpenAPI, CORS/HMAC Webhooks/Async 202, REST vs gRPC vs GraphQL vs SSE
  - **Phase 3 · Distributed Systems (11 topics)**
    6. **Microservices (6):** Monolith vs Microservices, API Gateway & Circuit Breaker, Saga & Outbox Pattern, Service Discovery & Timeouts, Distributed Tracing & MDC Logs, CQRS/Cache Stampede/ShedLock
    7. **Apache Kafka (5):** Topics/Partitions/Consumer Groups, Retries/Idempotency/DLT, Replication/ISR/`acks=all`, Schema Registry (Avro), Kafka Streams & Consumer Lag
  - **Phase 4 · Cloud, Containers & DevOps (19 topics)**
    8. **Docker (4):** Containers vs VMs & Multi-Stage Dockerfile, Docker Compose, JVM Container Memory (`MaxRAMPercentage`) & Hardening, Debugging & Multi-Arch `buildx`
    9. **Kubernetes (5):** Pods/Deployments/Self-Healing, Services/Ingress/HPA, Helm/External Secrets/RBAC, StatefulSets & NetworkPolicies, Graceful Shutdown/PDB/KEDA
    10. **CI/CD & Jenkins (5):** Jenkinsfile Pipeline, Blue-Green & Canary Deploys, GitOps (ArgoCD), DevSecOps (SAST/Trivy/SBOM), Jenkins vs GitHub Actions
    11. **AWS Cloud (5):** VPC/ALB/Security Groups, EC2 vs ECS vs EKS & RDS/S3/IAM, SQS/SNS/EventBridge vs MSK, ElastiCache/CloudFront/Route 53, Multi-AZ DR (RTO/RPO) & FinOps Budgets
- **5-Pillar Learning Framework** on every single topic:
  1. Importance
  2. Why It Is Used
  3. Where It Is Used
  4. How To Use (with copyable Java / SQL / YAML / Dockerfile / Jenkinsfile code)
  5. What Conditions It Is Used (When to use vs Avoid + Alternatives)
- **Interactive Animation Player** (Play/Pause, Prev/Next, Reset, Step dots, Speed `0.5× / 1× / 2×`)
- **ShopStream Progressive Project Builder** (Stage 1 Mini CLI → Stage 6 Production AWS EKS + Jenkins + Kafka) with persisted checklists (`localStorage`)
- **Global Search** (`Cmd/Ctrl + K`) and **Progress Tracking**

## Installing Java 21 & Maven Locally (for coding ShopStream)

When you're ready to execute the Java & Spring Boot code examples on macOS:

```bash
brew install --cask temurin@21
brew install maven
java -version
mvn -version
```

## Design Credit

Interface refined following [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed under CC BY 4.0.
