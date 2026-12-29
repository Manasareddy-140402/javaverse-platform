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

## What's Inside

- **11 Dedicated Technology Tracks** (separate deep dives with animations):
  1. Core Java (JVM/JDK/JRE, OOP & SOLID, Collections/HashMap, Streams/Optional, Virtual Threads)
  2. DSA (Big-O & Sliding Window, Trees/BST/Heaps, Graphs/BFS/DFS, Dynamic Programming)
  3. Databases & SQL (Indexing & B-Trees, ACID Transactions, SQL vs NoSQL, JPA/Hibernate N+1)
  4. Spring Boot (IoC & DI, Auto-Config, Spring Security + JWT, Actuator & Probes)
  5. REST API Design (HTTP & Idempotency, DTOs & RFC 9457 Errors, Cursor Pagination)
  6. Microservices (Monolith vs Microservices, API Gateway & Circuit Breaker, Saga Pattern)
  7. Apache Kafka (Topics/Partitions/Consumer Groups, Retries/Idempotency/DLT)
  8. Docker (Containers vs VMs, Multi-Stage Dockerfile, Docker Compose)
  9. Kubernetes (Pods/Deployments/Self-Healing, Services/Ingress/HPA)
  10. CI/CD & Jenkins (Jenkinsfile Pipeline, Blue-Green & Canary Deploys)
  11. AWS Cloud (VPC/ALB/Security Groups, EC2 vs ECS vs EKS, RDS/S3/IAM)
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
