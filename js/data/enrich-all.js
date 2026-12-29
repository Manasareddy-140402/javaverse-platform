// Enriches ALL 200 topics across all 14 tracks with:
// - Proper textbook Definition
// - Tailored Real-Life Analogy
// - Full spoken teacher Audio Script on every single animation step
// - Step-by-step Deep Guide, Quick Reference table & Common Mistakes
// Hand-authored fields on any topic are always preserved untouched.

const SPECIFIC_ANALOGIES = {
  // Core Java
  'java-jvm': 'Think of Java bytecode like sheet music. A composer writes it once, and any orchestra (Windows, Mac, or Linux JVM) can play the exact same sheet music on its own instruments.',
  'java-oop': 'Think of designing a car out of modular parts: a sealed engine (Encapsulation), a clean steering wheel (Abstraction), electric models reusing car basics (Inheritance), and one pedal working across petrol or EV engines (Polymorphism).',
  'java-collections': 'Think of HashMap like a coat-check desk with numbered hooks. Instead of searching every coat one by one, your ticket number takes the attendant straight to the exact hook in one step.',
  'java-streams': 'Think of a Java Stream like a factory conveyor belt. Raw items pass through stations that filter, transform, and group them—and the belt only switches on when you press the final ship button.',
  'java-concurrency': 'Think of Virtual Threads like a restaurant where waiters do not stand frozen at one table while food cooks. They take an order, serve another table while waiting, and return the instant the dish is ready.',
  'java-memory-gc': 'Think of the Stack like a desk notebook of quick scratch notes for the task in front of you, while the Heap is a warehouse where a cleanup crew (Garbage Collector) clears items nobody references anymore.',
  'java-generics-patterns': 'Think of a sealed interface like a fixed menu with only three combos. If a waiter adds a fourth combo later, the compiler immediately reminds every kitchen station to learn it.',
  'java-testing-junit': 'Think of unit tests like smoke detectors in a house. You install them once, and they warn you immediately the moment a small change causes trouble.',
  'java-syntax-basics': 'Think of data types like labeled kitchen jars: you store whole counts in an int jar, true or false flags in a boolean jar, and exact money values in a BigDecimal safe.',
  'java-strings-arrays-methods': 'Think of StringBuilder like writing on a whiteboard before printing one final poster, instead of printing a brand-new poster every time you add one word.',
  'java-profiling-tuning': 'Think of Java Flight Recorder like an airplane black box. It records what actually happened inside the engine with almost zero slowdown so engineers fix the real cause instead of guessing.',
  'java-datetime-api': 'Think of UTC Instant like one master airport clock shared around the world. Everyone logs events using that single clock and converts to local time only when showing the departure board.',
  'java-io-nio-jackson': 'Think of streaming a file line by line like drinking water through a straw instead of trying to pour an entire swimming pool into one small cup.',
  'java-enums-annotations-reflection': 'Think of annotations like sticky notes placed on office folders. At startup, frameworks like Spring read those sticky notes to know which folder handles web requests or tests.',
  'java-concurrency-advanced': 'Think of atomic updates like a bank teller stamping one complete ticket at a time so two customers never accidentally claim the same seat number.',
  'java-methods-overloading': 'Think of method overloading like a coffee machine button named brew: pressing it with one cup brews espresso, while pressing it with milk attached brews a latte.',
  'java-constructors-static-final': 'Think of a static field like the single scoreboard hanging inside a stadium shared by every player, while instance fields are each player own jersey number.',
  'java-abstract-vs-interface': 'Think of an interface like a wall power socket standard (any appliance can plug in), while an abstract class is a half-built car chassis shared by closely related models.',
  'java-access-modifiers': 'Think of access modifiers like building keycards: private opens only your own office, package-private opens your department floor, protected opens sister branches, and public is the lobby.',
  'java-wrapper-autoboxing': 'Think of a primitive int as a loose coin and an Integer wrapper as the same coin placed inside a gift box so it can sit inside collections that only accept boxes.',
  'java-regex-scanner-math': 'Think of a precompiled Pattern like a reusable cookie cutter. You forge the cutter shape once and stamp thousands of inputs cleanly without rebuilding it each time.',
  'java-comparable-comparator': 'Think of Comparable as a book default shelf order (by ISBN), while Comparator is a temporary custom sort (by price, rating, or newest release).',
  'java-hello-structure': 'Think of main() as the front door key of a building. When the JVM starts your program, it walks straight to that exact door first.',
  'java-variables-types-detail': 'Think of typed variables like shipping crates labeled fragile, liquid, or heavy so mistakes are caught at the warehouse gate before the truck leaves.',
  'java-operators-complete': 'Think of short-circuit AND like checking if the bridge exists before driving across it—if the first check fails, you stop safely right away.',
  'java-if-else-switch-detail': 'Think of a modern switch expression like a clean mail sorting chute where each letter drops straight into one matching bin without accidentally falling into the next.',
  'java-loops-break-continue': 'Think of continue as skipping one bruised apple in a basket, while break stops checking the basket the instant you find what you need.',
  'java-arrays-1d-2d': 'Think of an array like a row of post office boxes numbered from zero. Knowing the box number lets you jump straight to it without opening earlier boxes.',
  'java-strings-pool-methods': 'Think of the String Pool like a shared library reference shelf: identical string literals point to the same single copy instead of printing duplicates.',
  'java-solid-principles': 'Think of SOLID like clean kitchen station design: one chef chops, one grills, one plates—so changing the sauce recipe never breaks the oven.',
  'java-exceptions-hierarchy': 'Think of exceptions like hospital triage codes: minor missing-item errors get handled cleanly by staff, while catastrophic building power failures (Errors) should never be quietly ignored.',
  'java-list-arraylist-linkedlist': 'Think of ArrayList like numbered cinema seats side by side (instant jump to seat 42), while LinkedList is a scavenger hunt where each clue only points to the next stop.',
  'java-set-types-detail': 'Think of a Set like a guest-list bouncer who refuses duplicate names automatically—TreeSet also keeps the list alphabetized.',
  'java-map-types-detail': 'Think of a Map like a phone contacts directory: each unique name points straight to one value, and ConcurrentHashMap lets multiple operators update it safely at once.',
  'java-functional-interfaces': 'Think of functional interfaces like single-knob tools: a filter checks yes or no, a mapper transforms input to output, a consumer acts on an item, and a supplier creates one.',
  'java-generics-pecs': 'Think of PECS like labeled bins: a Producer bin lets you safely take items out to read, while a Consumer bin lets you safely put new items inside.',
  'java-design-patterns': 'Think of design patterns like proven architectural blueprints—builders construct complex houses step by step, strategies swap engines, and observers ring everyone when an event fires.',
  'java-classloader-jmm': 'Think of parent-delegation ClassLoaders like a bank asking headquarters to verify official currency before trusting a local branch copy.',

  // DSA
  'dsa-arrays-window': 'Think of a sliding window like looking through a moving train window: as you roll forward, one old tree leaves on the left and one new tree enters on the right.',
  'dsa-trees-bst': 'Think of a Binary Search Tree like the high-low guessing game: guessing the middle eliminates half the remaining numbers on every single question.',
  'dsa-graphs': 'Think of Breadth-First Search like ripples expanding across a pond—every place one hop away is reached before any place two hops away.',
  'dsa-dp': 'Think of Dynamic Programming like keeping a solved scratchpad beside you during an exam so you never waste time solving the exact same sub-question twice.',
  'dsa-stack-queue': 'Think of a Stack like a pile of dinner plates (last in, first out), while a Queue is a ticket counter line (first in, first out).',
  'dsa-linkedlist-lru': 'Think of an LRU cache like a tiny desk holding your three most recent notebooks. Each time you reuse one, it moves to the front; when a fourth arrives, the dustiest one goes back to the shelf.',
  'dsa-sorting-bsearch': 'Think of binary search like opening a thick dictionary right in the middle and immediately discarding the wrong half.',
  'dsa-trie-unionfind-dijkstra': 'Think of Dijkstra like GPS navigation always expanding the shortest known road first until it locks in the fastest route to your destination.',
  'dsa-twopointers-prefix': 'Think of prefix sums like an odometer on a highway: the distance between mile markers 10 and 30 is just 30 minus 10.',
  'dsa-recursion-backtracking': 'Think of backtracking like exploring a maze with a chalk trail: walk down a path, and if it hits a dead end, step back and erase your last mark.',
  'dsa-greedy-intervals': 'Think of merging intervals like combining overlapping calendar meetings into fewer solid busy blocks after sorting them by start time.',
  'dsa-two-heaps-bits': 'Think of two heaps like balancing a seesaw right at the median value so you can read the middle score immediately at any time.',
  'dsa-asymptotic-complexity': 'Think of Big-O like comparing travel modes as distance grows: walking, driving, and flying feel similar across the street, but wildly different across a country.',
  'dsa-sorting-algorithms': 'Think of Merge Sort like sorting a giant deck of cards by splitting it among friends and smoothly zipping sorted piles back together.',
  'dsa-hashing-collisions': 'Think of load factor resizing like opening a bigger parking lot once seventy-five percent of spaces fill up so drivers do not circle looking for spots.',
  'dsa-tree-traversals': 'Think of tree traversals like four different ways a tour guide can visit every room in a mansion—left-root-right, top-down, bottom-up, or floor by floor.',
  'dsa-toposort-cycles': 'Think of topological sort like getting dressed in the morning: socks must go on before shoes, and if two steps require each other you have an impossible loop.',
  'dsa-kmp-segment-tree': 'Think of a Fenwick or Segment Tree like keeping team subtotals on a scoreboard so changing one player score updates the grand total in just a few hops.',

  // SQL, PL/SQL, MongoDB, NoSQL & DynamoDB
  'db-indexing': 'Think of a database index like the index at the back of a textbook. Instead of flipping through all 1,000 pages, you jump straight to page 412.',
  'db-acid': 'Think of an ACID transaction like an escrow transfer: either the buyer pays AND gets the house keys, or both actions cancel cleanly with zero money lost.',
  'db-sql-vs-nosql': 'Think of choosing SQL versus NoSQL like choosing a filing cabinet versus labeled moving boxes—each shines for a different kind of organization.',
  'db-jpa': 'Think of the N plus 1 bug like driving to the grocery store 100 separate times to buy one item per trip instead of bringing one shopping list.',
  'db-schema-joins': 'Think of normalization like storing your home address in one profile card instead of rewriting it on every single receipt.',
  'db-isolation-deadlocks': 'Think of a deadlock like two cars entering a narrow one-lane bridge from opposite ends—sorting lock order acts like a traffic light preventing gridlock.',
  'db-flyway-hikari-replicas': 'Think of Flyway like a numbered logbook of every renovation made to a house, while HikariCP keeps a small ready fleet of delivery vans instead of buying 500.',
  'db-partitioning-sharding': 'Think of partitioning like keeping separate folders for each month of invoices so finding December orders ignores last year completely.',
  'db-sql-crud-basics': 'Think of SQL CRUD like managing a spreadsheet with explicit rules: always double-check your filter before editing or deleting rows.',
  'db-sql-joins-visualized': 'Think of LEFT JOIN like inviting every customer on your guest list and leaving order notes blank if they have not bought anything yet.',
  'db-union-case-coalesce': 'Think of COALESCE like a fallback contact number: if the mobile number is blank, automatically dial the office number.',
  'db-views-triggers-procs': 'Think of a Materialized View like printing a daily morning summary sheet instead of re-adding ten thousand receipts every time a manager asks.',
  'db-sql-sublanguages': 'Think of SQL sublanguages like building rules: DDL builds the rooms, DML moves the furniture, DCL hands out keys, and TCL locks changes safely.',
  'db-sql-functions-exists': 'Think of EXISTS like checking if at least one seat is open in a theater and stopping the moment you spot an empty chair.',
  'db-sql-recursive-selfjoin': 'Think of a recursive CTE like tracing a family tree downward generation by generation until there are no more children.',
  'db-constraints-types': 'Think of SQL constraints and column types like airport form rules: required fields stay filled, passport numbers stay unique, and dates fit the exact box so bad data never boards the system.',
  'db-aggregations-cte': 'Think of GROUP BY and HAVING like sorting grocery receipts into folders by store, totaling each folder, and then keeping only the folders above one hundred dollars.',
  'db-explain-vacuum': 'Think of EXPLAIN ANALYZE like putting a stopwatch on every turn of a delivery route, while VACUUM is the night crew clearing out old discarded slips so trucks move quickly again.',

  // PL/SQL
  'plsql-blocks-basics': 'Think of a PL/SQL block like giving a chef the whole recipe on one card instead of shouting one instruction across the street at a time.',
  'plsql-types-loops': 'Think of anchored %TYPE variables like buying a tailor-made cover that automatically resizes whenever the table itself expands.',
  'plsql-cursors-exceptions': 'Think of a cursor like a bookmark sliding down a long list of rows one entry at a time—and closing the book cleanly when finished.',
  'plsql-procs-funcs-pkgs': 'Think of a PL/SQL Package like a restaurant menu (spec) paired with a closed kitchen (body) where chefs can improve recipes without changing the menu.',
  'plsql-triggers-bulk': 'Think of BULK COLLECT like carrying a crate of 1,000 apples per trip instead of walking back and forth carrying one apple at a time.',

  // MongoDB
  'mongo-documents-bson': 'Think of a MongoDB document like a complete folder holding an item details, specs, and tags together in one single jacket.',
  'mongo-crud-operators': 'Think of atomic update operators like editing just one line on a form safely instead of erasing the entire page and rewriting it.',
  'mongo-schema-embedding': 'Think of embedding versus referencing like keeping a short shopping receipt inside your wallet, while storing years of bank statements in a separate archive drawer.',
  'mongo-aggregation-pipeline': 'Think of an aggregation pipeline like a coffee assembly line: filter beans first, grind, brew, then pour only the top cups.',
  'mongo-indexes-esr': 'Think of the ESR index rule like filing tax folders first by year (equality), then ordered by date (sort), then narrowing amounts (range).',
  'mongo-replicas-sharding': 'Think of a replica set like keeping three synchronized notebooks across separate buildings so losing one never loses your notes.',

  // NoSQL & DynamoDB
  'nosql-cap-models': 'Think of CAP like two bank branches whose phone line goes down: either both pause withdrawals to stay accurate (CP), or both stay open and reconcile later (AP).',
  'nosql-redis-structures': 'Think of Redis like a sticky-note board sitting right on your desk—you read and update counters in under a millisecond.',
  'ddb-core-capacity': 'Think of DynamoDB keys like apartment buildings (Partition Key) and floor numbers (Sort Key) so mail goes directly to the right door.',
  'ddb-gsi-lsi': 'Think of a GSI like keeping a second card catalog sorted by author alongside your main catalog sorted by book ID.',
  'ddb-single-table': 'Think of single-table design like storing a customer profile, orders, and receipts neatly pre-grouped inside one labeled pouch for instant retrieval.',
  'ddb-streams-tx-dax': 'Think of DynamoDB Streams like a carbon-copy receipt printer automatically notifying downstream departments every time a record changes.',

  // Spring Boot & REST
  'spring-ioc': 'Think of Spring IoC like a film director handing actors the props they need on set instead of asking every actor to build their own props.',
  'spring-autoconfig': 'Think of auto-configuration like checking into a smart hotel room where lights, Wi-Fi, and thermostat already work before you adjust your preferences.',
  'spring-security-jwt': 'Think of a JWT like a stamped festival wristband: security checks the authentic stamp at every gate without calling the ticket office every time.',
  'spring-actuator': 'Think of Actuator probes like a dashboard check-engine light telling Kubernetes whether a car is running and ready for passengers.',
  'spring-aop-proxies': 'Think of an AOP proxy like a security desk at the front entrance. Walking in from outside passes through security, while walking room to room inside bypasses it.',
  'spring-caching-profiles': 'Think of Redis caching like keeping your most-used recipe on the fridge door instead of opening the encyclopedia every evening.',
  'spring-testcontainers': 'Think of Testcontainers like rehearsing on the real concert stage with real microphones before opening night instead of humming in a closet.',
  'spring-custom-autoconfig-native': 'Think of custom starters like pre-packaged team toolkits so every new service starts with tracing, timeouts, and security wired identically.',
  'spring-mvc-filters-interceptors': 'Think of a Servlet Filter like airport security before you reach any gate, while an Interceptor runs right at your specific boarding gate.',
  'spring-config-properties': 'Think of validated ConfigurationProperties like a pre-flight checklist that stops takeoff immediately if a required gauge is missing.',
  'spring-events-batch': 'Think of AFTER_COMMIT events like mailing a receipt only after the bank transfer finishes, never before.',
  'spring-core-annotations': 'Think of @Qualifier like calling the exact plumber named Ravi when two plumbers stand in the hallway.',
  'spring-rest-clients': 'Think of RestClient like a polite courier who always knows when to hang up instead of waiting on hold forever.',
  'spring-jpa-relationships': 'Think of lazy fetching like opening a book table of contents first and reading only the chapters you actually need.',
  'spring-mongo-redis-data': 'Think of Spring Data like one universal TV remote whose buttons work smoothly whether you control Postgres, MongoDB, or Redis.',
  'spring-method-security': 'Think of @PreAuthorize like a lock right on the safe door itself, even after someone enters the building lobby.',
  'rest-lifecycle': 'Think of an Idempotency-Key like a unique order ticket number so pressing the submit button twice in a shaky elevator never charges you twice.',
  'rest-errors-dto': 'Think of DTOs like handing a customer a clean printed receipt instead of handing them your raw accounting ledger book.',
  'rest-pagination': 'Think of pagination like reading a novel chapter by chapter instead of trying to swallow the entire thousand-page book in one glance.',
  'rest-versioning-ratelimit': 'Think of a Token Bucket rate limiter like a turnstile allowing steady crowds plus brief bursts while blocking sudden stampedes.',
  'rest-webhooks-async': 'Think of HTTP 202 Accepted like getting a coffee buzzer: the barista takes your order quickly and buzzes you when your drink is ready.',
  'rest-vs-grpc-graphql': 'Think of REST as a universal postal parcel, gRPC as an ultra-fast pneumatic tube inside one office, and SSE as a live ticker board.',
  'rest-http-caching-etag': 'Think of an ETag like a library stamp version: if the book has not changed since your last visit, the librarian confirms you still have the current copy.',
  'rest-security-owasp': 'Think of checking resource ownership like a hotel clerk checking that your room key actually matches room 402—not just checking that you are a hotel guest.',
  'rest-http-fundamentals': 'Think of DNS and TLS like looking up an office address in a phonebook and driving there inside an armored tinted van.',
  'rest-file-uploads-s3': 'Think of a pre-signed S3 URL like giving a courier a temporary five-minute drop-off pass straight to the warehouse dock instead of carrying boxes through the front reception desk.',
  'rest-contract-testing': 'Think of contract testing like both sides signing a blueprint specification so nobody renames a door size without warning.',
  'rest-status-codes': 'Think of HTTP status codes like clear traffic signals: green 200 succeeds, yellow 400 says fix your request, and red 500 alerts mechanics immediately.',
  'rest-auth-oauth2': 'Think of OAuth2 with PKCE like letting a valet park your car with a restricted key that cannot open the glovebox or change the locks.',
  'rest-filtering-bulk-hateoas': 'Think of an allow-list for sorting like letting restaurant guests order only items actually printed on the menu.',

  // Microservices & Kafka
  'ms-monolith-vs-micro': 'Think of a monolith as one kitchen serving the whole restaurant, while microservices are specialized food stalls that can each scale independently on busy nights.',
  'ms-circuit-breaker': 'Think of a Circuit Breaker like a home electrical breaker: if one appliance shorts out, it trips immediately to save the entire house wiring.',
  'ms-saga': 'Think of a Saga like booking a flight, hotel, and rental car separately: if the hotel sells out, you explicitly cancel the flight and car to undo cleanly.',
  'ms-discovery-config': 'Think of service discovery like calling a company main reception number that automatically transfers you to whichever representative is currently on shift.',
  'ms-tracing-logging': 'Think of a distributed traceId like a barcode sticker placed on a suitcase so every airport scanner logs its exact journey.',
  'ms-cqrs-locks': 'Think of cache jitter like staggering store closing times slightly so ten thousand shoppers do not rush the exact same checkout lane at once.',
  'ms-basics-intro': 'Think of sync versus async like calling a friend on the phone (wait for an answer) versus leaving a text message (move on while they reply).',
  'ms-12factor-basics': 'Think of stateless pods like hotel rooms: guests leave their belongings in cloud storage (RDS/S3) so any room can be swapped or cleaned anytime.',
  'ms-bulkhead-backoff': 'Think of ship bulkheads like watertight compartments: if one section floods, sealed walls keep the rest of the vessel floating.',
  'ms-mtls-mesh-tenancy': 'Think of mTLS like two security officers checking each other official badges before exchanging sensitive folders.',
  'ms-strangler-fig': 'Think of Strangler Fig migration like remodeling a busy store one aisle at a time instead of shutting the doors for a full year.',
  'ms-bff-composition': 'Think of a BFF like a concierge gathering your dinner reservation, tickets, and taxi in one call instead of making you dial four desks yourself.',
  'ms-testing-chaos': 'Think of chaos testing like running fire drills so everyone knows the exit actually opens before a real emergency happens.',
  'ms-edge-idempotency-shadow': 'Think of shadow traffic like letting a trainee silently watch live orders without touching real customer payments.',
  'kafka-partitions': 'Think of Kafka partitions like parallel supermarket checkout lanes. Orders for the same customer stick to one lane so sequence stays strict, while many lanes run in parallel.',
  'kafka-dlq': 'Think of a Dead Letter Topic like moving a damaged parcel onto an inspection shelf so the rest of the conveyor belt keeps moving smoothly.',
  'kafka-replication-acks': 'Think of acks=all like requiring two witnesses to sign a receipt before confirming the package is safely stored.',
  'kafka-schema-registry': 'Think of Schema Registry like a customs inspector verifying every parcel fits the agreed box shape before entering the shipping network.',
  'kafka-streams-lag': 'Think of consumer lag like a growing stack of unread emails in an inbox—it tells you immediately when more helpers are needed.',
  'kafka-basics-why': 'Think of an event broker like a bulletin board where checkout posts OrderPlaced once and every interested team reads it on their own schedule.',
  'kafka-basics-components': 'Think of Kafka consumers like readers flipping through a newspaper at their own pace rather than having pages thrown at them nonstop.',
  'kafka-serialization-headers': 'Think of Kafka headers like the shipping label stuck outside the cardboard box—trackers read it without opening the item inside.',
  'kafka-kraft-rebalance': 'Think of cooperative rebalancing like shifting only one cashier between lanes instead of stopping every lane in the entire store.',
  'kafka-connect-cdc-debezium': 'Think of Debezium CDC like a security camera recording every committed entry directly from the bank ledger instead of trusting staff to remember making a second phone call.',
  'kafka-cli-ops': 'Think of Kafka CLI tools like a mechanic stethoscope plugged straight into the broker engine to verify messages and lag firsthand.',
  'kafka-batch-manual-ack': 'Think of manual acknowledgment like signing for a delivery only after opening the box and confirming everything arrived intact.',

  // Docker, Kubernetes, CI/CD & Jenkins, AWS
  'docker-layers': 'Think of a Docker container like a standardized steel shipping container. The exact same crate moves smoothly from ship to train to truck without repacking.',
  'docker-compose': 'Think of Docker Compose like an orchestra conductor sheet that brings up Java, Postgres, Redis, and Kafka together on one cue.',
  'docker-jvm-security': 'Think of MaxRAMPercentage like packing a suitcase at seventy percent capacity so there is always room left for coats and zippers.',
  'docker-debug-multiarch': 'Think of multi-arch buildx images like bilingual manuals packed inside one box so Intel and ARM servers both read their native instructions.',
  'docker-networking-volumes': 'Think of a named volume like plugging an external USB drive into a computer—replacing the computer never erases the files on the drive.',
  'docker-buildkit-distroless': 'Think of a Distroless image like a locked vending machine with only the product slot exposed and no extra doors for intruders.',
  'docker-basics-cli': 'Think of a Docker image as a waffle iron blueprint and each running container as a fresh waffle stamped from it.',
  'docker-instructions-ref': 'Think of RUN as steps executed when baking the cake, while ENTRYPOINT runs when a guest actually serves it.',
  'docker-security-rootless': 'Think of read-only container filesystems like museum glass cases: visitors can view everything inside, but nothing can scribble on the exhibit.',
  'docker-registry-lifecycle': 'Think of promoting one immutable image digest like sealing an inspected crate once and shipping that exact sealed crate through testing and production.',
  'docker-oci-overlayfs-profiles': 'Think of OverlayFS layers like transparent tracing sheets stacked over one master drawing so ten copies share the base ink.',
  'k8s-self-healing': 'Think of Kubernetes like a thermostat set to three healthy pods. If one crashes, the controller immediately starts a fresh replacement to stay at three.',
  'k8s-services-hpa': 'Think of a Kubernetes Service like one stable reception desk forwarding callers to whichever pods are currently healthy behind the curtain.',
  'k8s-helm-secrets-rbac': 'Think of Helm like a form-letter template where one blueprint stamps clean dev, staging, and production configurations.',
  'k8s-stateful-netpol': 'Think of NetworkPolicies like office hallway badge readers ensuring only approved services can knock on the payment room door.',
  'k8s-pdb-graceful': 'Think of graceful shutdown like politely finishing the customers already standing in line and locking the door before shutting off the lights.',
  'k8s-basics-architecture': 'Think of Kubernetes like a fleet dispatcher coordinating cargo ships across harbors—if one harbor closes, ships automatically re-route to healthy ports.',
  'k8s-basics-kubectl': 'Think of kubectl describe and logs as checking both the flight departure board and the cockpit voice recorder when a pod fails to start.',
  'k8s-configmaps-jobs': 'Think of a CronJob like an alarm clock task that wakes up at two AM, finishes one job cleanly, and goes right back to sleep.',
  'k8s-scheduling-qos': 'Think of zone spread constraints like refusing to put every backup generator inside the same single building.',
  'k8s-operators-karpenter': 'Think of Karpenter like calling in extra delivery vans only during holiday peaks and sending them home overnight to save fuel.',
  'k8s-daemonset-sidecar': 'Think of a DaemonSet like placing one fire extinguisher automatically on every single floor whenever a new floor gets built.',
  'k8s-storage-pv-pvc': 'Think of a PVC like submitting a locker request form while the StorageClass automatically builds and assigns your private disk.',
  'jenkins-pipeline': 'Think of a CI/CD pipeline like a car safety inspection line—every commit must pass tests, security scans, and packaging before hitting the highway.',
  'cicd-canary-bg': 'Think of a canary rollout like letting five percent of drivers test a freshly paved lane first before opening the entire highway.',
  'cicd-gitops-argocd': 'Think of GitOps like a housekeeper comparing every room against an approved photograph in Git and straightening anything moved out of place.',
  'cicd-devsecops': 'Think of shift-left DevSecOps like checking luggage at the airport entrance rather than discovering hazards mid-flight.',
  'cicd-jenkins-vs-gh': 'Think of Jenkins versus GitHub Actions like owning your own workshop versus renting a fully maintained studio with power tools included.',
  'cicd-basics-concepts': 'Think of CI as proofreading every page, Continuous Delivery as keeping the book ready to print, and Continuous Deployment as mailing each chapter straight to readers.',
  'cicd-ephemeral-agents': 'Think of ephemeral build pods like clean disposable lab tables—every experiment runs without leftover spills from yesterday.',
  'cicd-git-workflows': 'Think of branch protection like requiring two pilots to confirm a checklist before taking off.',
  'cicd-jenkins-creds-multibranch': 'Think of Jenkins Credentials Store like a locked safe that slips keys into an envelope briefly and blacks them out on every log sheet.',
  'cicd-semver-dora-flags': 'Think of a feature flag like installing a hidden wall switch: wiring ships dark on Tuesday and flips on safely whenever marketing is ready.',
  'cicd-jenkins-arch': 'Think of the Jenkins Controller as the air traffic tower and Agents as the planes actually flying the heavy cargo.',
  'cicd-jenkins-parallel-input': 'Think of parallel CI stages like washing clothes and dishes at the same time instead of waiting for one chore to finish before starting the next.',
  'cicd-artifacts-sonar': 'Think of an artifact repository like a private warehouse labeling every tested JAR version so teams never lose track of which build shipped.',
  'aws-vpc-architecture': 'Think of a VPC like a gated office campus: visitors only enter through the guarded reception lobby (ALB), while databases stay locked deep inside private rooms.',
  'aws-services-choice': 'Think of managed AWS services like renting a furnished apartment where the landlord handles plumbing backups (RDS) and fire alarms (CloudWatch).',
  'aws-messaging': 'Think of SQS like a simple ticket queue cleared once solved, whereas Kafka is a permanent ledger anyone can re-read from page one.',
  'aws-cdn-cache-dns': 'Think of CloudFront CDN like stocking copies of a bestseller at neighborhood bookstores instead of shipping every copy from one distant factory.',
  'aws-reliability-finops': 'Think of Multi-AZ and AWS Budgets like keeping both a backup power generator and a smart electric meter that texts you before bills surprise you.',
  'aws-iam-kms-security': 'Think of IAM policy evaluation like strict security rules: even one written Deny card overrides every Allow pass.',
  'aws-multi-region-scale': 'Think of Multi-Region Warm Standby like keeping a quiet second kitchen across town warmed up and ready if the main branch loses power.',
  'aws-basics-global-setup': 'Think of AWS Availability Zones like separate power-independent buildings inside one city region so one storm never blacks out the whole city.',
  'aws-lambda-serverless': 'Think of AWS Lambda like hiring a taxi only for the exact minutes you ride instead of paying for a parked car twenty-four hours a day.',
  'aws-terraform-iac': 'Think of Terraform like building from a versioned architectural blueprint where plan previews every wall change before swinging a hammer.',
  'aws-ec2-asg-alb': 'Think of an ALB like a smart lobby receptionist reading visitor floor requests, while an NLB is an express turnstile moving raw crowds at lightning speed.',
  'aws-cloudwatch-waf-trail': 'Think of CloudWatch as vital-signs monitors, CloudTrail as badge-swipe history logs, and WAF as the front-door bouncer blocking troublemakers.',
  'aws-dynamodb-nosql': 'Think of Amazon DynamoDB like a giant hotel key-card wall organized by building (Partition Key) and room number (Sort Key): you walk straight to the exact slot in single-digit milliseconds even with millions of rooms.'
};

function buildDefinition(topic, track) {
  if (topic.definition) return topic.definition;
  const cleanTitle = topic.title.replace(/^OOP\s+\d+\s*·\s*/i, '');
  const why = (topic.pillars?.why || '').replace(/\.$/, '').trim();
  const summary = (topic.summary || '').replace(/\.$/, '').trim();
  const sep = /[.!?]$/.test(summary) ? ' ' : '. ';
  const end = /[.!?]$/.test(why) ? '' : '.';
  return `${cleanTitle} is a core ${track.shortTitle} concept: ${summary}${sep}In practice, ${why.charAt(0).toLowerCase()}${why.slice(1)}${end}`;
}

function buildAnalogy(topic, track) {
  if (topic.analogy) return topic.analogy;
  if (SPECIFIC_ANALOGIES[topic.id]) return SPECIFIC_ANALOGIES[topic.id];
  return `Think of ${topic.title} inside ${track.shortTitle} like a dedicated specialist tool in a workshop: it solves one recurring engineering bottleneck cleanly so the rest of the system stays simple.`;
}

function buildTakeaway(topic) {
  const raw = (topic.pillars?.conditions?.useWhen?.[0] || '').replace(/\.$/, '').trim();
  if (!raw) return '';
  if (/^(in |when |if |whenever |always |never |use )/i.test(raw)) {
    return ` Key takeaway: ${raw}.`;
  }
  return ` Key takeaway: use this when ${raw.charAt(0).toLowerCase()}${raw.slice(1)}.`;
}

function buildAudioScript(step, idx, total, topic, definition, analogy) {
  if (step.audio) return step.audio;
  const baseCap = (step.caption || '').replace(/^Step\s+\d+\s*[—–-]\s*/i, '').trim();
  const cleanTitle = topic.title.replace(/^OOP\s+\d+\s*·\s*/i, '');
  if (idx === 0) {
    const defStartsWithTitle = definition.toLowerCase().startsWith(cleanTitle.toLowerCase());
    const intro = defStartsWithTitle ? definition : `${topic.title}. ${definition}`;
    const takeaway = total === 1 ? buildTakeaway(topic) : '';
    return `${intro} Real life analogy: ${analogy} Now let us trace the diagram. Step 1: ${baseCap}${takeaway}`;
  }
  if (idx === total - 1) {
    return `Step ${idx + 1}: ${baseCap}${buildTakeaway(topic)}`;
  }
  return `Step ${idx + 1}: ${baseCap}`;
}

function buildDeepGuide(topic) {
  const p = topic.pillars;
  const generatedSteps = [
    `**What it solves:** ${p.why}`,
    `**Why it matters:** ${p.importance}`,
    `**Where teams use it:** ${(p.where || []).slice(0, 2).join('; ')}.`,
    `**Best time to choose it:** ${(p.conditions?.useWhen || [])[0] || 'When it simplifies your architecture cleanly.'}`
  ];
  const rows = [
    ...(p.conditions?.useWhen || []).slice(0, 2).map(u => ['Use when', u]),
    ...(p.conditions?.avoidWhen || []).slice(0, 2).map(a => ['Avoid when', a])
  ];
  if (p.conditions?.alternatives) {
    rows.push(['Alternatives', p.conditions.alternatives]);
  }
  const generatedTable = rows.length ? { headers: ['Guideline', 'Detail'], rows } : null;
  const generatedMistakes = p.conditions?.avoidWhen || [];

  if (topic.deepGuide && topic.deepGuide.steps?.length) {
    return {
      ...topic.deepGuide,
      table: topic.deepGuide.table?.rows?.length ? topic.deepGuide.table : generatedTable,
      mistakes: topic.deepGuide.mistakes?.length ? topic.deepGuide.mistakes : generatedMistakes
    };
  }
  return {
    steps: generatedSteps,
    table: generatedTable,
    mistakes: generatedMistakes
  };
}

const ENGINE_META = {
  java: { engine: 'javac + JVM 21', sub: 'Bytecode → JIT Runtime', arrow1: 'compiles', arrow2: 'executes', resultTitle: 'Live Heap Objects', resultSub: 'Stack frames + output' },
  dsa: { engine: 'JVM Call Stack & Heap', sub: 'Step-by-step trace', arrow1: 'traces', arrow2: 'returns', resultTitle: 'Optimal Result', resultSub: 'Lower time / space' },
  database: { engine: 'SQL Query Planner', sub: 'Parser → Optimizer', arrow1: 'plans', arrow2: 'scans', resultTitle: 'Result Set / Table', resultSub: 'Indexed row pages' },
  plsql: { engine: 'Oracle PL/SQL Engine', sub: 'Procedural + SQL switch', arrow1: 'blocks', arrow2: 'commits', resultTitle: 'DB State Updated', resultSub: 'Fewer round-trips' },
  mongodb: { engine: 'MongoDB Wire Engine', sub: 'BSON + Aggregation', arrow1: 'parses', arrow2: 'streams', resultTitle: 'Matched Documents', resultSub: 'Projected JSON result' },
  'nosql-dynamodb': { engine: 'DynamoDB Request Router', sub: 'Partition hash lookup', arrow1: 'hashes', arrow2: 'reads', resultTitle: 'Single-Digit ms Item', resultSub: 'PK + SK slot lookup' },
  'spring-boot': { engine: 'Spring IoC Container', sub: 'Beans + AOP Proxies', arrow1: 'wires', arrow2: 'serves', resultTitle: 'Managed App Context', resultSub: 'Auto-injected beans' },
  'rest-api': { engine: 'DispatcherServlet + Jackson', sub: 'JSON ↔ Java DTO', arrow1: 'maps', arrow2: 'writes', resultTitle: 'HTTP Response JSON', resultSub: 'Status + payload' },
  microservices: { engine: 'Gateway + Service Mesh', sub: 'Resilience + Tracing', arrow1: 'routes', arrow2: 'guards', resultTitle: 'Isolated Service Call', resultSub: 'Traceable + fault-safe' },
  kafka: { engine: 'Kafka Broker Cluster', sub: 'Partitioned Commit Log', arrow1: 'appends', arrow2: 'fans out', resultTitle: 'Ordered Event Stream', resultSub: 'Durable offset log' },
  docker: { engine: 'Docker BuildKit & Engine', sub: 'Layers + Namespaces', arrow1: 'builds', arrow2: 'isolates', resultTitle: 'Running Container', resultSub: 'Immutable image layer' },
  kubernetes: { engine: 'K8s Control Plane', sub: 'API → Scheduler → kubelet', arrow1: 'schedules', arrow2: 'reconciles', resultTitle: 'Healthy Cluster Pods', resultSub: 'Desired = Actual' },
  'cicd-jenkins': { engine: 'Jenkins Controller + Agent', sub: 'Build → Test → Scan', arrow1: 'triggers', arrow2: 'ships', resultTitle: 'Verified Artifact', resultSub: 'Tagged image / JAR' },
  aws: { engine: 'AWS Control Plane & IaC', sub: 'IAM → VPC → Multi-AZ', arrow1: 'plans', arrow2: 'provisions', resultTitle: 'Managed Cloud Infra', resultSub: 'Replicated & secured' }
};

function cleanCodeLine(s) {
  return String(s ?? '').replace(/\s+$/, '');
}

function shortIdent(s, max = 30) {
  const clean = String(s ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean;
}

function analyzeCode(topic, track) {
  const how = topic.pillars?.how || {};
  const lang = (how.lang || 'text').toLowerCase();
  const file = how.file || 'Example';
  const rawLines = String(how.code || '').split('\n');

  // Keep meaningful non-empty lines (skip pure banner comments when picking display slice)
  const indexed = rawLines
    .map((text, idx) => ({ no: idx + 1, raw: cleanCodeLine(text), trimmed: text.trim() }))
    .filter(l => l.trimmed.length > 0);
  const display = indexed.slice(0, 8).map(l => ({ no: l.no, text: l.raw }));

  // Helper to find first line index matching regex
  const findIdx = (rx) => display.findIndex(l => rx.test(l.text));

  const code = String(how.code || '');
  const codeNoComments = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*(?:--|#).*$/gm, '')
    .replace(/\/\/.*$/gm, '');
  const searchSource = `${codeNoComments}\n${String(how.output || '')}`;
  const roles = [];
  const hi = new Set();
  const pairs = [];

  if (lang === 'java' || lang === 'groovy') {
    const classMatch = codeNoComments.match(/(?:public\s+|final\s+|sealed\s+|abstract\s+)?(class|interface|record|enum)\s+([A-Za-z_]\w*)/);
    const varNewMatch = searchSource.match(/\b(?:var|[A-Z][\w<>,\s]*)\s+([a-z_]\w*)\s*=\s*new\s+([A-Za-z_][\w<>]*)\s*\(/);
    const newOnlyMatch = searchSource.match(/new\s+([A-Za-z_][\w<>]*)\s*\(/);
    const methodMatch = codeNoComments.match(/(?:public|private|protected|static)\s+(?:[\w<>\[\],]+\s+)+([a-z_]\w*)\s*\(/);
    const annoMatch = codeNoComments.match(/@([A-Z]\w+)/);
    const stageMatch = codeNoComments.match(/stage\s*\(\s*['"]([^'"]+)['"]/);

    if (lang === 'groovy' && stageMatch) {
      roles.push({ label: 'Pipeline Blueprint', value: 'Jenkinsfile stages' });
      roles.push({ label: 'Stage Executed', value: stageMatch[1] });
      roles.push({ label: 'Environment / Var', value: (code.match(/([A-Z_]{3,})\s*=/) || [])[1] || 'agent any' });
      roles.push({ label: 'Result Artifact', value: 'Tested image / JAR' });
      const i0 = findIdx(/pipeline|stages/);
      const i1 = findIdx(/stage\s*\(/);
      if (i0 >= 0) hi.add(i0);
      if (i1 >= 0) hi.add(i1);
      pairs.push(
        { life: 'Recipe card / checklist', tag: 'blueprint', tech: 'Jenkinsfile pipeline' },
        { life: 'Inspection station', tag: 'object', tech: `stage("${stageMatch[1]}")` },
        { life: 'Pass / fail stamp', tag: 'action', tech: 'Test & security gate' },
        { life: 'Approved box shipped', tag: 'result', tech: 'Tagged artifact' }
      );
    } else {
      const blueprintName = classMatch ? `${classMatch[1]} ${classMatch[2]}` : (annoMatch ? `@${annoMatch[1]} bean` : file);
      const objectText = varNewMatch
        ? `${varNewMatch[1]} = new ${varNewMatch[2]}()`
        : (newOnlyMatch ? `new ${newOnlyMatch[1]}() object` : (annoMatch ? `Spring-managed @${annoMatch[1]}` : 'Runtime JVM instance'));
      const actionText = methodMatch ? `${methodMatch[1]}()` : 'Executes logic step by step';
      const outFirst = how.output ? how.output.split('\n')[0] : 'State updated / value returned';

      roles.push({ label: classMatch ? `${classMatch[1]} Blueprint` : 'Code Blueprint', value: shortIdent(blueprintName, 30) });
      roles.push({ label: 'Object / Instance', value: shortIdent(objectText, 30) });
      roles.push({ label: 'Action / Method', value: shortIdent(actionText, 30) });
      roles.push({ label: 'Output / Effect', value: shortIdent(outFirst, 30) });

      const iClass = findIdx(/\b(class|interface|record|enum)\s+\w+/);
      const iNew = findIdx(/\bnew\s+\w+|@Service|@RestController|@Bean|@KafkaListener/);
      const iMeth = findIdx(/\b(public|private|static)\s+[\w<>\[\]]+\s+[a-z]\w*\s*\(/);
      [iClass, iNew >= 0 ? iNew : iMeth].forEach(i => { if (i >= 0) hi.add(i); });

      pairs.push(
        { life: 'Blueprint / template', tag: 'class', tech: shortIdent(blueprintName, 32) },
        { life: 'Real thing built from it', tag: 'object', tech: shortIdent(objectText, 32) },
        { life: 'Action performed on it', tag: 'method', tech: shortIdent(actionText, 32) },
        { life: 'Visible outcome', tag: 'output', tech: shortIdent(outFirst, 32) }
      );
    }
  } else if (lang === 'sql' || track.id === 'database' || track.id === 'plsql') {
    const tblMatch = codeNoComments.match(/\b(?:FROM|INTO|UPDATE|TABLE)\s+(?:IF NOT EXISTS\s+|IF EXISTS\s+)?([a-zA-Z_][\w.]*)/i);
    const idxMatch = codeNoComments.match(/\bCREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:CONCURRENTLY\s+)?(?:IF NOT EXISTS\s+)?([a-zA-Z_]\w*)/i);
    const procMatch = codeNoComments.match(/\b(?:PROCEDURE|FUNCTION|TRIGGER|PACKAGE)\s+(?:OR REPLACE\s+)?([a-zA-Z_]\w*)/i);
    const varMatch = codeNoComments.match(/\b(v_[a-zA-Z_]\w*)\b/i);
    const whereMatch = codeNoComments.match(/\bWHERE\s+([^\n;]+)/i);
    const verb = (codeNoComments.match(/\b(CREATE TABLE|CREATE INDEX|SELECT|INSERT|UPDATE|DELETE|DECLARE|BEGIN|WITH)\b/i) || [])[1] || 'SQL';
    const target = procMatch ? procMatch[1] : (tblMatch ? tblMatch[1] : (idxMatch ? idxMatch[1] : (varMatch ? varMatch[1] : 'PL/SQL block')));
    const targetLabel = procMatch ? `Program ${procMatch[1]}` : (idxMatch ? `Index ${idxMatch[1]}` : (tblMatch ? `Table ${tblMatch[1]}` : (varMatch ? `Variable ${varMatch[1]}` : 'PL/SQL Block')));

    roles.push({ label: 'Command / Statement', value: shortIdent(`${verb.toUpperCase()} · ${target}`, 30) });
    roles.push({ label: 'Target DB Object', value: shortIdent(targetLabel, 30) });
    roles.push({ label: 'Rule / Filter', value: shortIdent(whereMatch ? whereMatch[1] : 'Procedural logic / constraints', 30) });
    roles.push({ label: 'DB Outcome', value: shortIdent(how.output ? how.output.split('\n')[0] : 'Rows returned or saved', 30) });

    const i0 = findIdx(/^\s*(CREATE|SELECT|INSERT|UPDATE|DELETE|DECLARE|WITH)\b/i);
    const i1 = findIdx(/\b(WHERE|INDEX|PRIMARY KEY|JOIN|GROUP BY|RETURN|EXCEPTION|IF)\b/i);
    if (i0 >= 0) hi.add(i0);
    if (i1 >= 0) hi.add(i1);

    pairs.push(
      { life: 'Filing cabinet / form', tag: tblMatch ? 'table' : 'block', tech: shortIdent(targetLabel, 32) },
      { life: 'Index tab / bookmark', tag: 'lookup', tech: shortIdent(idxMatch ? idxMatch[1] : 'Query plan / variables', 32) },
      { life: 'Instruction / filter rule', tag: 'query', tech: shortIdent(verb.toUpperCase(), 32) },
      { life: 'Matching folder pulled', tag: 'rows', tech: 'Result set / commit' }
    );
  } else if (lang === 'dockerfile' || track.id === 'docker') {
    const fromMatch = codeNoComments.match(/^FROM\s+([^\s]+)/im);
    const copyMatch = codeNoComments.match(/^COPY\s+(.+)$/im);
    const entryMatch = codeNoComments.match(/^(?:ENTRYPOINT|CMD)\s+(.+)$/im);
    roles.push({ label: 'Base Image Layer', value: shortIdent(fromMatch ? fromMatch[1] : 'OS + JRE base', 30) });
    roles.push({ label: 'Artifact Added', value: shortIdent(copyMatch ? copyMatch[1] : 'App JAR / config', 30) });
    roles.push({ label: 'Startup Command', value: shortIdent(entryMatch ? entryMatch[1] : 'java -jar app.jar', 30) });
    roles.push({ label: 'Runtime Object', value: 'Isolated container process' });
    const iFrom = findIdx(/^FROM\s/i);
    const iEntry = findIdx(/^(ENTRYPOINT|CMD|COPY)\s/i);
    if (iFrom >= 0) hi.add(iFrom);
    if (iEntry >= 0) hi.add(iEntry);
    pairs.push(
      { life: 'Blueprints / iron mold', tag: 'image', tech: shortIdent(fromMatch ? fromMatch[1] : 'Docker Image', 32) },
      { life: 'Packed sealed crate', tag: 'layer', tech: shortIdent(copyMatch ? copyMatch[1] : 'COPY app layers', 32) },
      { life: 'Running copy stamped', tag: 'object', tech: 'Container process' },
      { life: 'Works anywhere shipped', tag: 'result', tech: 'Same on laptop & EKS' }
    );
  } else if (lang === 'yaml' || track.id === 'kubernetes') {
    const kindMatch = codeNoComments.match(/kind:\s*([A-Za-z]+)/);
    const nameMatch = codeNoComments.match(/name:\s*([A-Za-z0-9\-_.]+)/);
    const repMatch = codeNoComments.match(/replicas:\s*(\d+)/);
    const kind = kindMatch ? kindMatch[1] : 'Resource';
    roles.push({ label: 'Spec Kind', value: shortIdent(kind, 30) });
    roles.push({ label: 'Named Object', value: shortIdent(nameMatch ? nameMatch[1] : 'order-service', 30) });
    roles.push({ label: 'Desired State', value: repMatch ? `${repMatch[1]} healthy replicas` : 'Declarative YAML rules' });
    roles.push({ label: 'Live Cluster Object', value: 'Running Pod(s) on Node' });
    const iK = findIdx(/kind:|replicas:|selector:|image:/);
    const iN = findIdx(/replicas:|ports:|readinessProbe:|limits:/);
    if (iK >= 0) hi.add(iK);
    if (iN >= 0) hi.add(iN);
    pairs.push(
      { life: 'Desired thermostat target', tag: 'spec', tech: shortIdent(`${kind} YAML`, 32) },
      { life: 'Named unit managed', tag: 'object', tech: shortIdent(nameMatch ? nameMatch[1] : 'order-service', 32) },
      { life: 'Auto-correcting loop', tag: 'engine', tech: 'K8s Reconciliation' },
      { life: 'Healthy rooms maintained', tag: 'pods', tech: repMatch ? `${repMatch[1]} Running Pods` : 'Healthy Pods' }
    );
  } else if (lang === 'hcl' || track.id === 'aws') {
    const resMatch = codeNoComments.match(/resource\s+"([^"]+)"\s+"([^"]+)"/);
    const labelVal = resMatch ? `${resMatch[1]}` : (file || 'AWS config');
    const nameVal = resMatch ? resMatch[2] : 'cloud_resource';
    roles.push({ label: 'Infra Blueprint', value: shortIdent(labelVal, 30) });
    roles.push({ label: 'Resource Object', value: shortIdent(nameVal, 30) });
    roles.push({ label: 'Policy / Boundary', value: 'IAM, VPC, or AZ rule' });
    roles.push({ label: 'Live AWS Outcome', value: 'Provisioned & auditable' });
    const i0 = findIdx(/resource|ingress|effect|statement|cidr/i);
    if (i0 >= 0) hi.add(i0);
    pairs.push(
      { life: 'Architectural blueprint', tag: 'iac', tech: shortIdent(file, 32) },
      { life: 'Room / lock built', tag: 'object', tech: shortIdent(nameVal, 32) },
      { life: 'Builder crew executes', tag: 'engine', tech: 'Terraform / AWS API' },
      { life: 'Live secured campus', tag: 'result', tech: 'Multi-AZ AWS resource' }
    );
  } else if (lang === 'json' || track.id === 'mongodb') {
    const idMatch = codeNoComments.match(/"(_id|sku|pk|PK)"\s*:\s*([^,\n]+)/);
    const keyCount = (codeNoComments.match(/"[^"]+"\s*:/g) || []).length;
    roles.push({ label: 'Document / Payload', value: shortIdent(file, 30) });
    roles.push({ label: 'Key Identifier', value: shortIdent(idMatch ? `${idMatch[1]}: ${idMatch[2]}` : 'ObjectId / Key', 30) });
    roles.push({ label: 'Fields / Shape', value: `${Math.max(1, keyCount)} structured fields` });
    roles.push({ label: 'Stored / Returned', value: 'BSON doc or JSON object' });
    const i0 = findIdx(/"_id"|"sku"|"\$|aggregate|match|group/i);
    if (i0 >= 0) hi.add(i0);
    pairs.push(
      { life: 'Labeled folder jacket', tag: 'doc', tech: shortIdent(file, 32) },
      { life: 'Folder ID sticker', tag: 'key', tech: shortIdent(idMatch ? idMatch[1] : '_id / PK', 32) },
      { life: 'Nested sheets inside', tag: 'fields', tech: 'Embedded JSON object' },
      { life: 'Single-trip fetch', tag: 'result', tech: 'No expensive joins' }
    );
  } else {
    roles.push({ label: 'Scenario Blueprint', value: shortIdent(file, 30) });
    roles.push({ label: 'Core Component', value: shortIdent(topic.title, 30) });
    roles.push({ label: 'Runtime Rule', value: shortIdent(topic.pillars?.conditions?.useWhen?.[0] || 'Design rule', 30) });
    roles.push({ label: 'Outcome', value: 'Cleaner scalable system' });
    hi.add(0);
    if (display.length > 2) hi.add(2);
    pairs.push(
      { life: 'Problem we face daily', tag: 'why', tech: shortIdent(topic.title, 32) },
      { life: 'Structure / blueprint', tag: 'spec', tech: shortIdent(file, 32) },
      { life: 'Component doing work', tag: 'object', tech: `${track.shortTitle} runtime` },
      { life: 'Payoff in production', tag: 'result', tech: `ShopStream Stage ${topic.projectLink?.stage || 1}` }
    );
  }

  return { file, lang, display, hi: [...hi], roles, pairs };
}

const TRACK_GLYPHS = {
  java: { left: 'blueprint', right: 'object', obj: 'object', src: 'code', res: 'object' },
  dsa: { left: 'blueprint', right: 'object', obj: 'object', src: 'code', res: 'object' },
  database: { left: 'blueprint', right: 'database', obj: 'database', src: 'code', res: 'database' },
  plsql: { left: 'blueprint', right: 'database', obj: 'database', src: 'code', res: 'database' },
  mongodb: { left: 'blueprint', right: 'database', obj: 'database', src: 'code', res: 'database' },
  'nosql-dynamodb': { left: 'blueprint', right: 'database', obj: 'database', src: 'code', res: 'database' },
  'spring-boot': { left: 'gear', right: 'object', obj: 'object', src: 'code', res: 'gear' },
  'rest-api': { left: 'code', right: 'shield', obj: 'shield', src: 'code', res: 'object' },
  microservices: { left: 'shield', right: 'cluster', obj: 'cluster', src: 'code', res: 'cluster' },
  kafka: { left: 'blueprint', right: 'stream', obj: 'stream', src: 'code', res: 'stream' },
  docker: { left: 'blueprint', right: 'container', obj: 'container', src: 'blueprint', res: 'container' },
  kubernetes: { left: 'gear', right: 'cluster', obj: 'cluster', src: 'blueprint', res: 'cluster' },
  'cicd-jenkins': { left: 'shield', right: 'container', obj: 'gear', src: 'code', res: 'container' },
  aws: { left: 'shield', right: 'cloud', obj: 'cloud', src: 'blueprint', res: 'cloud' }
};

function shortMetaphorLabel(analogy, fallback = 'Real-world model') {
  const m = String(analogy || '').match(/like\s+(?:a|an|the)?\s*([^.,:;—(]+)/i);
  if (!m) return fallback;
  let words = m[1].trim().split(/\s+/).slice(0, 3);
  while (words.length > 1 && /^(at|the|a|an|of|in|on|to|for|with|from|that|who|where|when|and|or)$/i.test(words[words.length - 1])) {
    words.pop();
  }
  const cleaned = words.join(' ').replace(/^(shared|single|giant|clean|smart|dedicated|temporary)\s+/i, '').trim();
  const label = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return label.length >= 3 ? label : fallback;
}

function stripMd(s) {
  return String(s ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildAnalogyMapStep(topic, track, analogy, analysis) {
  const glyphs = TRACK_GLYPHS[track.id] || TRACK_GLYPHS.java;
  const leftLabel = shortMetaphorLabel(analogy, 'Real-world model');
  const rightLabel = analysis.roles[1]?.value || analysis.file;
  const p0 = analysis.pairs[0];
  const p1 = analysis.pairs[1];
  const p2 = analysis.pairs[2];
  return {
    mode: 'analogy-map',
    scene: 'Metaphor',
    leftGlyph: glyphs.left,
    rightGlyph: glyphs.right,
    leftTitle: leftLabel,
    rightTitle: shortIdent(rightLabel, 22),
    bridgeLabel: 'becomes',
    pairs: analysis.pairs.slice(0, 3),
    caption: `Visual metaphor: ${leftLabel} maps directly to ${rightLabel}. Notice how the blueprint stays separate from the live runtime instance.`,
    audio: `Now picture how this feels in real life. On the left is ${leftLabel.toLowerCase()}. Follow the glowing dots moving across to the right. Each piece maps straight into your code. ${p0 ? `First, ${p0.life.toLowerCase()} becomes ${p0.tech}. ` : ''}${p1 ? `Second, ${p1.life.toLowerCase()} becomes ${p1.tech}. ` : ''}${p2 ? `And finally, ${p2.life.toLowerCase()} maps to ${p2.tech}. ` : ''}Holding that picture in mind makes every line of code click instantly.`
  };
}

function buildCodeAnatomyStep(topic, track, analysis) {
  const glyphs = TRACK_GLYPHS[track.id] || TRACK_GLYPHS.java;
  const firstRole = analysis.roles[0];
  const secondRole = analysis.roles[1];
  const thirdRole = analysis.roles[2];
  const fourthRole = analysis.roles[3];
  return {
    mode: 'code-anatomy',
    scene: 'Code→Obj',
    objectGlyph: glyphs.obj,
    file: analysis.file,
    lang: analysis.lang,
    lines: analysis.display,
    highlightLines: analysis.hi,
    roles: analysis.roles,
    caption: `Code to memory: the amber scanner highlights ${firstRole.value} in ${analysis.file}, which creates ${secondRole.value} live on the right to run ${thirdRole.value}.`,
    audio: `Look closely at the actual code in ${analysis.file}. Watch the amber scanner move down the lines. The highlighted part is your ${firstRole.label.toLowerCase()}: ${firstRole.value}. Now follow the glowing orb shooting across to the right side. At runtime, that turns into ${secondRole.value} living in memory. When called, it executes ${thirdRole.value}, producing ${fourthRole ? fourthRole.value : 'the updated state'}. That separation between what you write and what lives at runtime is the real secret to reading this code cleanly.`
  };
}

function buildConversionStep(topic, track, analysis) {
  const glyphs = TRACK_GLYPHS[track.id] || TRACK_GLYPHS.java;
  const meta = ENGINE_META[track.id] || ENGINE_META.java;
  const outLines = topic.pillars?.how?.output
    ? topic.pillars.how.output.split('\n').filter(Boolean).slice(0, 3)
    : analysis.roles.slice(1, 4).map(r => `${r.value}`);
  const whyDeep = stripMd(topic.pillars?.why || '').replace(/\.$/, '');
  return {
    mode: 'conversion',
    scene: 'Engine',
    srcGlyph: glyphs.src,
    resGlyph: glyphs.res,
    arrow1: meta.arrow1,
    arrow2: meta.arrow2,
    source: {
      title: analysis.file,
      sub: `${analysis.lang.toUpperCase()} source`,
      items: analysis.roles.slice(0, 3).map(r => `${r.value}`)
    },
    engine: {
      title: meta.engine,
      sub: meta.sub,
      items: [
        `Reads ${analysis.lang} rules`,
        `Applies ${track.shortTitle} checks`,
        'Produces live state'
      ]
    },
    result: {
      title: meta.resultTitle,
      sub: meta.resultSub,
      items: outLines
    },
    caption: `Inside the engine: ${analysis.file} rolls into ${meta.engine}, gets validated and transformed, and outputs ${outLines[0] || meta.resultTitle}.`,
    audio: `Now watch what happens under the hood when you actually run this. Follow the glowing packet on the conveyor belt. It starts as your plain text file, ${analysis.file}. Then it rolls straight into the rotating gears of ${meta.engine}. That engine ${meta.arrow1} your instructions, checks the rules, and transforms them into ${meta.resultTitle} on the right. Here, the live output is ${outLines[0] || 'your verified runtime result'}. ${whyDeep ? `Why did engineers build this step? Because ${whyDeep.charAt(0).toLowerCase()}${whyDeep.slice(1)}.` : ''}`
  };
}

function buildContrastStep(topic, track) {
  const avoidRaw = stripMd(topic.deepGuide?.mistakes?.[0] || topic.pillars?.conditions?.avoidWhen?.[0] || 'Using this pattern blindly when a simpler option fits better.');
  const bestRaw = stripMd(topic.pillars?.conditions?.useWhen?.[0] || 'When this matches your real workload and keeps code easier to change.');
  const altRaw = stripMd(topic.pillars?.conditions?.alternatives || 'Choose the simplest built-in tool first until scale demands more.');
  return {
    mode: 'contrast-flow',
    scene: 'Pitfall',
    leftFrom: 'Request',
    leftEnd: 'Breaks / Slow',
    rightFrom: 'Input',
    rightEnd: 'Clean & Fast',
    avoidText: avoidRaw,
    bestText: bestRaw,
    altText: altRaw,
    caption: `Avoid vs Best Practice: see why the wrong pattern blocks on the left while the right approach flows cleanly on the right.`,
    audio: `Before you use this in a real project, compare the two sides on screen. On the left in red is the common pitfall to avoid. ${avoidRaw.replace(/\.$/, '')}. That is why the red dot gets blocked before reaching the end. Now look at the right in green. Use this approach when ${bestRaw.charAt(0).toLowerCase()}${bestRaw.slice(1).replace(/\.$/, '')}. When it fits, the green packet flows straight through without friction. And if you need an alternative, consider this: ${altRaw.replace(/\.$/, '')}.`
  };
}

function buildTakeawayStep(topic, track) {
  const stage = topic.projectLink?.stage || 1;
  const useWhen = stripMd(topic.pillars?.conditions?.useWhen?.[0] || 'Your system needs this capability cleanly.');
  const projText = stripMd(topic.projectLink?.text || 'Applied inside the production codebase.');
  return {
    mode: 'pipeline',
    scene: 'Trace',
    nodes: [
      { id: 'def', label: 'Visual Flow', sub: track.shortTitle },
      { id: 'cod', label: topic.pillars?.how?.file || 'Code', sub: 'Blueprint' },
      { id: 'run', label: 'Live Runtime', sub: 'Verified output' },
      { id: 'prj', label: `ShopStream S${stage}`, sub: 'Real app' }
    ],
    activeIndex: 3,
    packet: { from: 0, to: 3, label: 'Ship it' },
    caption: `Real project trace: ${useWhen} Practiced inside ShopStream Stage ${stage}.`,
    audio: `Let us zoom out and watch everything connect end to end. Your visual design becomes clean code, runs inside the engine, and powers ShopStream Stage ${stage}. Specifically, ${projText.replace(/\.$/, '')}. ${buildTakeaway(topic).trim()}`
  };
}

function buildEnrichedAnimation(topic, track, analogy) {
  const anim = topic.animation;
  if (!anim || !anim.steps?.length) return anim;

  // Preserve hand-authored rich animations (like the 4 OOP pillars with 6 custom frames + scripts)
  const isHandRich = Boolean(topic.definition) && anim.steps.length >= 5 && anim.steps.every(s => Boolean(s.audio));
  if (isHandRich) {
    return {
      ...anim,
      steps: anim.steps.map((s, i) => ({
        ...s,
        scene: s.scene || (i === 0 ? 'Visual' : i === anim.steps.length - 1 ? 'Trace' : `Step ${i + 1}`)
      }))
    };
  }

  const analysis = analyzeCode(topic, track);
  const whyShort = stripMd(topic.pillars?.why || '').replace(/\.$/, '');
  const origSteps = anim.steps.map((st, idx) => {
    const cleanCap = stripMd((st.caption || '').replace(/^Step\s+\d+\s*[—–-]\s*/i, ''));
    const deeperIntro = idx === 0
      ? `Watch what is happening visually on screen. ${cleanCap}${whyShort ? ` This matters because ${whyShort.charAt(0).toLowerCase()}${whyShort.slice(1)}.` : ''}`
      : `Now follow the next stage in the diagram. ${cleanCap}`;
    return {
      ...st,
      caption: cleanCap || st.caption,
      mode: st.mode || anim.mode,
      ...(anim.steps[0]?.nodes && !st.nodes ? { nodes: anim.steps[0].nodes } : {}),
      ...(anim.steps[0]?.center && !st.center ? { center: anim.steps[0].center } : {}),
      ...(anim.steps[0]?.satellites && !st.satellites ? { satellites: anim.steps[0].satellites } : {}),
      ...(anim.steps[0]?.leftTitle && !st.leftTitle ? { leftTitle: anim.steps[0].leftTitle, rightTitle: anim.steps[0].rightTitle, leftItems: anim.steps[0].leftItems, rightItems: anim.steps[0].rightItems } : {}),
      scene: idx === 0 ? 'Visual' : 'Trace',
      audio: st.audio || deeperIntro
    };
  });

  // 6-scene deep animated explainer — ZERO definition repetition inside video narration!
  const steps = [
    origSteps[0],
    buildAnalogyMapStep(topic, track, analogy, analysis),
    buildCodeAnatomyStep(topic, track, analysis),
    buildConversionStep(topic, track, analysis),
    buildContrastStep(topic, track)
  ];

  if (origSteps.length > 1) {
    const extra = origSteps[1];
    const stage = topic.projectLink?.stage || 1;
    steps.push({
      ...extra,
      scene: 'Trace',
      audio: `${extra.audio} In our ShopStream project, you apply this directly in Stage ${stage}. ${buildTakeaway(topic).trim()}`.trim()
    });
  } else {
    steps.push(buildTakeawayStep(topic, track));
  }

  return { ...anim, steps };
}

export function enrichTopic(topic, track) {
  const definition = buildDefinition(topic, track);
  const analogy = buildAnalogy(topic, track);
  const topicWithDefs = { ...topic, definition, analogy };
  const animation = buildEnrichedAnimation(topicWithDefs, track, analogy);

  return {
    ...topicWithDefs,
    animation,
    deepGuide: buildDeepGuide(topicWithDefs)
  };
}
