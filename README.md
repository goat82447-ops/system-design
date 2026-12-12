# System Design — an interactive course

An interactive system design course: each idea is an animated diagram you step through — load balancing, caching, sharding, consensus, queues and whole-system designs, from one server to millions of users.

## Run it
npm install
npm start   # http://localhost:4200

## Build for deploy (Vercel / any static host)
npm run build

## Topics covered (all 40, matching the original course)

Foundations: Request Lifecycle, Vertical vs Horizontal Scaling, Stateless Services, Latency vs Throughput, Napkin Math (Estimation), HLD vs LLD.
Scaling & Data: Load Balancing, Caching, CDN/Edge, Sharding, Consistent Hashing, Replication, SQL vs NoSQL, Indexes, Storage Engines, File Storage, Unique IDs.
Reliability: Redundancy & Failover, Queues, Pub/Sub, Batch vs Streaming, Realtime Systems.
Distributed Systems: CAP Theorem, Consensus (Raft), Transactions & ACID, Saga Pattern, Service Discovery, Microservices.
APIs & Security: API Design, Authentication, Authorization, Encryption, Rate Limiting, Timeouts & Retries.
Case Studies: Design a URL Shortener, Design a Chat System, Design a News Feed.
Engineering: Observability, Testing Distributed Systems, CI/CD & Deployment.

Features: advanced responsive UI, light/dark theme, search + category/level filters, stepped animated SVG diagrams per lesson, keyboard navigation, saved progress (localStorage), live load-balancer simulator, 12-question quiz, learning roadmap, about section.

## Run
npm install && npm start   (http://localhost:4200)
## Deploy
npm run build, then deploy dist/system-design-course/browser to Vercel (vercel.json included).
