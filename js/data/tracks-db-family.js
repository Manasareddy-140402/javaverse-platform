// Dedicated Database Family Tracks: PL/SQL, MongoDB, and NoSQL & DynamoDB
// All original concise explanations, code examples, practice labs, quizzes, and animated SVG diagrams.

export const DB_FAMILY_TRACKS = [
  {
    id: 'plsql',
    title: 'PL/SQL',
    shortTitle: 'PL/SQL',
    icon: 'code',
    color: '#e08244',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Procedural SQL for Oracle & PostgreSQL (PL/pgSQL): anonymous blocks, variables, loops, cursors, exception handling, procedures, functions, packages, triggers, and bulk processing.',
    topics: [
      {
        id: 'plsql-blocks-basics',
        title: 'PL/SQL Architecture, Blocks & Variables',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Learn how PL/SQL adds variables, loops, and error handling directly inside the database engine via `DECLARE / BEGIN / EXCEPTION / END` blocks.',
        animation: {
          mode: 'pipeline',
          title: 'PL/SQL Engine Reducing Network Round-Trips',
          steps: [
            {
              nodes: [
                { id: 'p1', label: 'DECLARE', sub: 'Variables & Types' },
                { id: 'p2', label: 'BEGIN', sub: 'SQL + Logic' },
                { id: 'p3', label: 'EXCEPTION', sub: 'Handle Errors' },
                { id: 'p4', label: 'END;', sub: 'Finish Block' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 1, label: 'Declare State' },
              caption: 'Step 1 — `DECLARE` defines local variables, constants, and `%TYPE` references before execution starts.'
            },
            {
              activeIndex: 1,
              packet: { from: 1, to: 2, label: 'Run Inside DB' },
              caption: 'Step 2 — `BEGIN` runs SQL queries and procedural logic right inside the database server with minimal network latency.'
            },
            {
              activeIndex: 2,
              packet: { from: 2, to: 3, label: 'Catch NO_DATA_FOUND' },
              caption: 'Step 3 — `EXCEPTION` handles runtime errors cleanly instead of aborting the calling client blindly.'
            }
          ]
        },
        pillars: {
          importance: 'Banking, telecom, and ERP systems run huge volumes of PL/SQL (Oracle) and PL/pgSQL (PostgreSQL) batch logic right beside the data.',
          why: 'Sending 10,000 individual SQL round-trips from a client adds massive network latency; one PL/SQL block executes them all server-side.',
          where: ['Oracle Banking/ERP backends, PostgreSQL migration/audit functions, legacy enterprise maintenance'],
          how: {
            intro: 'Clean anonymous PL/SQL block computing an order discount safely:',
            file: 'discount_block.sql',
            lang: 'sql',
            code: `DECLARE
  v_total     NUMBER(10,2) := 125.00;
  v_discount  NUMBER(10,2) := 0;
BEGIN
  IF v_total >= 100 THEN
    v_discount := v_total * 0.10;
  END IF;
  DBMS_OUTPUT.PUT_LINE('Net Total: ' || (v_total - v_discount));
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;
/`
          },
          conditions: {
            useWhen: ['Set-based data migrations, Oracle/Postgres server-side utilities, maintaining existing ERP logic'],
            avoidWhen: ['For greenfield microservice business rules, prefer unit-tested Java/Spring services for easy CI/CD and observability'],
            alternatives: 'PostgreSQL PL/pgSQL for Postgres-native functions; Java Spring Batch for large testable batch jobs.'
          }
        },
        practice: {
          task: 'Write an anonymous PL/SQL block that adds 18% tax when `v_region = \'IN\'` and 8% otherwise, printing the final invoice amount.',
          solution: 'Declare `v_tax NUMBER(10,2);` and branch with `IF v_region = \'IN\' THEN ... ELSIF ... ELSE ... END IF;` inside `BEGIN ... END;`.'
        },
        projectLink: { stage: 2, text: 'Understand when to keep invariants in SQL/PL/pgSQL vs Stage 2 Java services.' },
        quiz: {
          question: 'Which PL/SQL block section is mandatory in every block?',
          options: ['BEGIN ... END;', 'DECLARE', 'EXCEPTION'],
          correctIndex: 0,
          explanation: '`DECLARE` and `EXCEPTION` are optional; only the executable `BEGIN ... END;` section is mandatory.'
        }
      },
      {
        id: 'plsql-types-loops',
        title: '%TYPE, %ROWTYPE, Records, Conditions & Loops',
        level: 'Beginner',
        duration: '10 min',
        summary: 'Anchor PL/SQL variable types directly to live table columns (`orders.total%TYPE`) so column resize migrations never break your scripts.',
        animation: {
          mode: 'compare',
          title: 'Hardcoded Type vs Schema-Anchored %TYPE / %ROWTYPE',
          steps: [
            {
              leftTitle: 'Hardcoded VARCHAR2(20)',
              leftItems: ['Column widens to VARCHAR2(60)', 'Script crashes: Value Too Large', 'Silent drift risk'],
              rightTitle: 'products.sku%TYPE',
              rightItems: ['Inherits exact live column type', 'Auto-adapts after ALTER TABLE', 'Self-documenting code'],
              activeSide: 'right',
              metric: '%ROWTYPE captures an entire table row as one record',
              caption: 'Step 1 — Always anchor variables to real schema columns so DDL changes stay compatible.'
            }
          ]
        },
        pillars: {
          importance: 'Prevents brittle runtime truncation crashes after routine `ALTER TABLE` schema upgrades.',
          why: '`%TYPE` and `%ROWTYPE` couple variables dynamically to table metadata at compile time.',
          where: ['Oracle PL/SQL & PostgreSQL PL/pgSQL procedures, data-fix scripts, loops'],
          how: {
            intro: 'Loop cleanly through a numeric range and read a row into `%ROWTYPE`:',
            file: 'rowtype_loop.sql',
            lang: 'sql',
            code: `DECLARE
  v_prod products%ROWTYPE;
BEGIN
  SELECT * INTO v_prod FROM products WHERE sku = 'BK-101';
  FOR i IN 1..3 LOOP
    DBMS_OUTPUT.PUT_LINE(i || ': ' || v_prod.name);
  END LOOP;
END;
/`
          },
          conditions: {
            useWhen: ['Every PL/SQL variable referencing a database column'],
            avoidWhen: ['Prefer set-based SQL `UPDATE` over row-by-row `FOR` loops ("slow-by-slow") whenever possible!'],
            alternatives: 'PostgreSQL `FOR r IN SELECT ... LOOP` syntax in PL/pgSQL.'
          }
        },
        practice: {
          task: 'Declare `v_sku products.sku%TYPE` and write a `CASE` expression classifying price tiers (`LOW`, `MID`, `HIGH`).',
          solution: 'Use `CASE WHEN v_price < 20 THEN \'LOW\' WHEN v_price < 100 THEN \'MID\' ELSE \'HIGH\' END;`.'
        },
        projectLink: { stage: 2, text: 'Apply schema-safe scripts during Stage 2 database migrations.' },
        quiz: {
          question: 'Why is `v_name products.name%TYPE;` preferred over `v_name VARCHAR2(30);` in PL/SQL?',
          options: [
            'It inherits the exact data type and length of `products.name`, avoiding breakage if the column changes later.',
            'It disables indexing on `products`.',
            'It encrypts the variable automatically.'
          ],
          correctIndex: 0,
          explanation: 'Anchored types stay synchronized with table definitions automatically.'
        }
      },
      {
        id: 'plsql-cursors-exceptions',
        title: 'Cursors (Implicit/Explicit) & Exception Handling',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Process multi-row result sets row-by-row with Cursors (`OPEN / FETCH / CLOSE` or Cursor `FOR` loop) and catch `NO_DATA_FOUND` / `TOO_MANY_ROWS`.',
        animation: {
          mode: 'pipeline',
          title: 'Explicit Cursor Lifecycle Inside PL/SQL',
          steps: [
            {
              nodes: [
                { id: 'c1', label: 'DECLARE CURSOR', sub: 'Bind SELECT' },
                { id: 'c2', label: 'OPEN', sub: 'Execute Query' },
                { id: 'c3', label: 'FETCH Loop', sub: '%NOTFOUND exit' },
                { id: 'c4', label: 'CLOSE', sub: 'Free Memory' }
              ],
              activeIndex: 2,
              packet: { from: 1, to: 3, label: 'Auto in FOR Loop' },
              caption: 'Step 1 — Cursor `FOR` loops automatically OPEN, FETCH, exit on end-of-rows, and CLOSE even when an exception occurs!'
            }
          ]
        },
        pillars: {
          importance: 'Plain `SELECT ... INTO` crashes if 0 rows (`NO_DATA_FOUND`) or 2+ rows (`TOO_MANY_ROWS`) match. Cursors handle arbitrary row counts safely.',
          why: 'Forgetting to close explicit cursors leaks database session memory (`ORA-01000: maximum open cursors exceeded`).',
          where: ['Multi-row reconciliation reports, ETL batch scripts, Oracle PL/SQL maintenance jobs'],
          how: {
            intro: 'Prefer the concise Cursor `FOR` loop (auto-closes safely!):',
            file: 'cursor_example.sql',
            lang: 'sql',
            code: `DECLARE
  CURSOR c_pending IS
    SELECT id, total_cents FROM orders WHERE status = 'PENDING';
BEGIN
  FOR r IN c_pending LOOP
    DBMS_OUTPUT.PUT_LINE('Order #' || r.id || ' = ' || r.total_cents);
  END LOOP;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('No matching record');
  WHEN TOO_MANY_ROWS THEN
    DBMS_OUTPUT.PUT_LINE('Expected single row');
END;
/`
          },
          conditions: {
            useWhen: ['Cursor `FOR` loop when procedural per-row logic is truly unavoidable'],
            avoidWhen: ['Never do inside a cursor loop what a single set-based `UPDATE ... WHERE` SQL statement can do 50× faster!'],
            alternatives: '`BULK COLLECT` + `FORALL` for high-speed batch PL/SQL.'
          }
        },
        practice: {
          task: 'Raise a custom exception `e_invalid_stock` using `PRAGMA EXCEPTION_INIT` or `RAISE_APPLICATION_ERROR(-20001, \'Insufficient stock\')`.',
          solution: 'Check `IF v_stock < p_qty THEN RAISE_APPLICATION_ERROR(-20001, \'Insufficient stock\'); END IF;`.'
        },
        projectLink: { stage: 2, text: 'Map custom DB error codes cleanly to HTTP `409 Conflict` in Spring Boot.' },
        quiz: {
          question: 'Which predefined PL/SQL exception fires when `SELECT col INTO v_val` returns ZERO matching rows?',
          options: ['NO_DATA_FOUND', 'TOO_MANY_ROWS', 'ZERO_DIVIDE'],
          correctIndex: 0,
          explanation: '`SELECT ... INTO` expects strictly 1 row: 0 raises `NO_DATA_FOUND`, 2+ raises `TOO_MANY_ROWS`.'
        }
      },
      {
        id: 'plsql-procs-funcs-pkgs',
        title: 'Stored Procedures, Functions & Packages',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Organize reusable server-side routines cleanly: Procedures perform actions (`IN`/`OUT`/`IN OUT`), Functions return a value, and Packages group related APIs.',
        animation: {
          mode: 'hub',
          title: 'PL/SQL Package = Public Spec (Interface) + Private Body',
          steps: [
            {
              center: { label: 'ORDER_PKG', sub: 'Spec (Public API)' },
              satellites: [
                { label: 'create_order()', sub: 'PROCEDURE (Action)' },
                { label: 'calc_tax()', sub: 'FUNCTION (Returns $)' },
                { label: 'validate_sku()', sub: 'Private Helper (Body)' },
                { label: 'Package Body', sub: 'Hidden Implementation' }
              ],
              active: [0, 1, 2],
              packetLabel: 'Encapsulation',
              caption: 'Step 1 — Like a Java interface + class, a Package Spec exposes public signatures while the Body hides private helpers cleanly.'
            }
          ]
        },
        pillars: {
          importance: 'Knowing `IN`, `OUT`, `IN OUT` parameters and Packages is essential for enterprise Oracle interviews and maintenance.',
          why: 'Recompiling only a Package Body does not invalidate callers as long as the Package Spec stays unchanged.',
          where: ['Oracle enterprise payroll/banking cores, calling stored procs from Java `JdbcClient` / `@Procedure`'],
          how: {
            intro: 'Define a clean PL/SQL Package Spec + Body:',
            file: 'order_pkg.sql',
            lang: 'sql',
            code: `CREATE OR REPLACE PACKAGE order_pkg AS
  FUNCTION calc_tax(p_amount NUMBER) RETURN NUMBER;
  PROCEDURE cancel_order(p_order_id IN NUMBER, p_status OUT VARCHAR2);
END order_pkg;
/
CREATE OR REPLACE PACKAGE BODY order_pkg AS
  FUNCTION calc_tax(p_amount NUMBER) RETURN NUMBER IS
  BEGIN RETURN ROUND(p_amount * 0.18, 2); END;

  PROCEDURE cancel_order(p_order_id IN NUMBER, p_status OUT VARCHAR2) IS
  BEGIN
    UPDATE orders SET status = 'CANCELLED' WHERE id = p_order_id;
    p_status := CASE WHEN SQL%ROWCOUNT = 1 THEN 'OK' ELSE 'NOT_FOUND' END;
  END;
END order_pkg;
/`
          },
          conditions: {
            useWhen: ['Functions for pure calculations callable inside `SELECT`; Procedures for actions modifying state'],
            avoidWhen: ['Avoid calling Procedures with heavy side effects hidden from application logs/tracing'],
            alternatives: 'PostgreSQL `CREATE FUNCTION ... LANGUAGE plpgsql` and `CREATE PROCEDURE`.'
          }
        },
        practice: {
          task: 'Compare a PL/SQL Function vs Procedure on 3 traits: return requirement, use inside `SELECT`, and `DML` side effects.',
          solution: 'Function MUST return a value and (if pure/no DML) can run inside `SELECT`; Procedure does actions and uses `OUT` params.'
        },
        projectLink: { stage: 2, text: 'Call server-side DB routines safely from Spring Data JPA when migrating legacy Oracle/Postgres schemas.' },
        quiz: {
          question: 'Why does Oracle PL/SQL separate a Package Specification from a Package Body?',
          options: [
            'To expose a stable public API while hiding private helpers and avoiding cascading recompilations when only implementation changes.',
            'Because Oracle forbids writing two functions in one file.',
            'To disable SQL indexing.'
          ],
          correctIndex: 0,
          explanation: 'It provides the same interface/implementation separation as OOP classes.'
        }
      },
      {
        id: 'plsql-triggers-bulk',
        title: 'Triggers, BULK COLLECT & FORALL Performance',
        level: 'Advanced',
        duration: '13 min',
        summary: 'Speed up massive PL/SQL batch updates 10–30× by eliminating context switches between the PL/SQL and SQL engines using `BULK COLLECT` + `FORALL`.',
        animation: {
          mode: 'compare',
          title: 'Row-by-Row Context Switching vs BULK COLLECT + FORALL',
          steps: [
            {
              leftTitle: 'Row-by-Row Loop',
              leftItems: ['100,000 SQL <-> PL/SQL hops', 'Slow per-row redo overhead', 'Minutes for batch jobs'],
              rightTitle: 'BULK COLLECT + FORALL',
              rightItems: ['Fetch 1,000 rows per chunk (LIMIT)', 'Send whole array to SQL engine', 'Finishes in seconds!'],
              activeSide: 'right',
              metric: 'Always use LIMIT to bound PGA memory!',
              caption: 'Step 1 — Batching arrays between PL/SQL and SQL engines eliminates thousands of expensive engine context switches.'
            }
          ]
        },
        pillars: {
          importance: 'Unbounded `BULK COLLECT` on 10M rows blows out Oracle PGA memory; row-by-row triggers trigger mutating-table errors (`ORA-04091`).',
          why: 'Every switch between PL/SQL and SQL engines has overhead. `FORALL` binds entire arrays in a single trip.',
          where: ['High-volume Oracle ETL, nightly financial adjustments, lightweight `BEFORE UPDATE` audit triggers'],
          how: {
            intro: 'Chunk safely with `LIMIT 1000` inside `BULK COLLECT` + `FORALL`:',
            file: 'bulk_update.sql',
            lang: 'sql',
            code: `DECLARE
  TYPE t_ids IS TABLE OF orders.id%TYPE;
  v_ids t_ids;
  CURSOR c_old IS SELECT id FROM orders WHERE status = 'EXPIRED';
BEGIN
  OPEN c_old;
  LOOP
    FETCH c_old BULK COLLECT INTO v_ids LIMIT 1000;
    EXIT WHEN v_ids.COUNT = 0;
    FORALL i IN 1..v_ids.COUNT
      UPDATE orders SET status = 'ARCHIVED' WHERE id = v_ids(i);
  END LOOP;
  CLOSE c_old;
END;
/`
          },
          conditions: {
            useWhen: ['Use `LIMIT 1000` with `BULK COLLECT` for huge PL/SQL batch jobs'],
            avoidWhen: ['Never query the same table inside its own row-level trigger (causes `ORA-04091` mutating table error)'],
            alternatives: 'Pure set-based SQL `UPDATE` is still faster than even `FORALL` when logic fits in SQL.'
          }
        },
        practice: {
          task: 'Write a lightweight `BEFORE UPDATE` trigger setting `:NEW.updated_at := SYSTIMESTAMP;` automatically on every row edit.',
          solution: 'In PostgreSQL PL/pgSQL, create a `TRIGGER` function setting `NEW.updated_at = now(); RETURN NEW;`.'
        },
        projectLink: { stage: 2, text: 'Keep `updated_at` timestamps consistent automatically in Postgres.' },
        quiz: {
          question: 'Why must you add `LIMIT 1000` (or similar chunk size) when using `BULK COLLECT` on a large table?',
          options: [
            'To prevent loading millions of rows into session RAM (PGA) at once and crashing with out-of-memory.',
            'Because Oracle cannot fetch more than 1000 rows ever.',
            'To disable transactions.'
          ],
          correctIndex: 0,
          explanation: 'Chunked processing balances maximum speed with predictable, bounded memory usage.'
        }
      }
    ]
  },
  {
    id: 'mongodb',
    title: 'MongoDB',
    shortTitle: 'MongoDB',
    icon: 'database',
    color: '#4cc38a',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Master document databases from scratch: BSON documents, CRUD & query operators, embedding vs referencing schema design, aggregation pipelines, indexes, replica sets, and sharding.',
    topics: [
      {
        id: 'mongo-documents-bson',
        title: 'Documents, BSON Types & Collections',
        level: 'Beginner',
        duration: '10 min',
        summary: 'Map SQL concepts cleanly to MongoDB: Database -> Database, Table -> Collection, Row -> JSON/BSON Document with flexible nested fields.',
        animation: {
          mode: 'compare',
          title: 'Relational Rows (3 Joined Tables) vs Single MongoDB Document',
          steps: [
            {
              leftTitle: 'SQL (Normalized Tables)',
              leftItems: ['products table', 'product_specs table', 'product_tags table (JOIN)'],
              rightTitle: 'MongoDB (BSON Document)',
              rightItems: ['{ sku, name, specs: {...},', '  tags: ["java", "book"],', '  priceCents: 2900 }'],
              activeSide: 'both',
              metric: '16 MB max size per BSON document',
              caption: 'Step 1 — Data read together stays together in a single nested document — fast reads with zero JOINs!'
            }
          ]
        },
        pillars: {
          importance: 'Product catalogs with wildly varying attributes (shoes have size/color, laptops have CPU/RAM) fit document models effortlessly.',
          why: 'BSON extends JSON with native `ObjectId`, `ISODate`, `Decimal128`, and binary types for compact typed storage.',
          where: ['E-commerce product catalogs, CMS content, user profiles, mobile JSON sync backends'],
          how: {
            intro: 'Inspect how one self-contained MongoDB document replaces multiple join rows:',
            file: 'product-doc.json',
            lang: 'json',
            code: `{
  "_id": "ObjectId('65f1a...')",
  "sku": "LP-2026",
  "name": "Ultrabook 14",
  "price": { "amount": 129900, "currency": "USD" },
  "specs": { "cpu": "M4", "ramGb": 32, "storageGb": 1000 },
  "tags": ["laptop", "dev"]
}`
          },
          conditions: {
            useWhen: ['Polymorphic documents (catalogs, forms, CMS), rapid schema iteration, hierarchical records read as a unit'],
            avoidWhen: ['Heavy multi-table ad-hoc joins and strict multi-row accounting ledgers (PostgreSQL excels there!)'],
            alternatives: 'PostgreSQL `JSONB` columns offer document flexibility inside an ACID relational DB.'
          }
        },
        practice: {
          task: 'Design a MongoDB document for a Book vs a Laptop sharing `sku`, `name`, `priceCents`, and differing inside `attributes`.',
          solution: 'Keep common indexed fields at top level and vary nested `attributes` cleanly without sparse NULL columns.'
        },
        projectLink: { stage: 3, text: 'Store ShopStream’s flexible product catalog attributes cleanly in MongoDB.' },
        quiz: {
          question: 'What is the maximum size allowed for a single MongoDB BSON document?',
          options: ['16 MB (use GridFS or S3 for larger files)', '1 KB', 'Unlimited'],
          correctIndex: 0,
          explanation: 'MongoDB caps documents at 16 MB; avoid unbounded growing arrays inside one document!'
        }
      },
      {
        id: 'mongo-crud-operators',
        title: 'CRUD & Query Operators ($in, $gt, $set, $inc, $push)',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Query, filter, project, and atomically update nested fields and arrays using MongoDB’s expressive JSON operator syntax.',
        animation: {
          mode: 'pipeline',
          title: 'Atomic Single-Document Stock Update Without Race Conditions',
          steps: [
            {
              nodes: [
                { id: 'm1', label: 'Filter', sub: 'sku & stock >= 1' },
                { id: 'm2', label: 'Atomic $inc', sub: 'stock: -1' },
                { id: 'm3', label: 'Single Doc Lock', sub: 'Safe Concurrent' }
              ],
              activeIndex: 1,
              packet: { from: 0, to: 2, label: 'No Overselling' },
              caption: 'Step 1 — Combining filter condition (`stock >= 1`) with `$inc: { stock: -1 }` runs atomically on that document!'
            }
          ]
        },
        pillars: {
          importance: 'Knowing update operators (`$set`, `$inc`, `$push`, `$addToSet`) prevents accidentally replacing an entire document during a partial update.',
          why: 'Atomic operators modify just the target field safely under concurrent writes.',
          where: ['Spring Data MongoDB `MongoTemplate` queries, `mongosh` debugging, catalog search filters'],
          how: {
            intro: 'Essential CRUD & atomic update commands in `mongosh`:',
            file: 'mongo_crud.js',
            lang: 'javascript',
            code: `db.products.insertOne({ sku: "BK-1", priceCents: 2900, stock: 10, tags: ["java"] });

// Filter + Projection (return only needed fields!)
db.products.find(
  { priceCents: { $lte: 5000 }, tags: { $in: ["java", "spring"] } },
  { sku: 1, priceCents: 1, _id: 0 }
);

// Safe atomic decrement preventing negative stock
db.products.updateOne(
  { sku: "BK-1", stock: { $gte: 1 } },
  { $inc: { stock: -1 }, $addToSet: { tags: "bestseller" } }
);`
          },
          conditions: {
            useWhen: ['Use `$addToSet` to append unique tags; always pass projections to avoid fetching huge unused fields'],
            avoidWhen: ['Remember `$set` updates only listed fields — omitting it in `replaceOne` overwrites the whole document!'],
            alternatives: 'Spring Data `Query` + `Update` builder in Java.'
          }
        },
        practice: {
          task: 'Write a `mongosh` command incrementing `views` by 1 and setting `lastViewedAt` to current date for `sku: "LP-2026"`.',
          solution: '`db.products.updateOne({ sku: "LP-2026" }, { $inc: { views: 1 }, $currentDate: { lastViewedAt: true } });`'
        },
        projectLink: { stage: 3, text: 'Run atomic stock decrements and catalog tag updates with `MongoTemplate`.' },
        quiz: {
          question: 'Which MongoDB update operator adds an item to an array ONLY if it is not already present?',
          options: ['$addToSet', '$push', '$inc'],
          correctIndex: 0,
          explanation: '`$push` always appends (allowing duplicates), while `$addToSet` enforces uniqueness.'
        }
      },
      {
        id: 'mongo-schema-embedding',
        title: 'Schema Design: Embedding vs Referencing',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Avoid the #1 MongoDB trap (unbounded arrays hitting 16 MB!). Know exactly when to embed subdocuments vs reference by ID.',
        animation: {
          mode: 'compare',
          title: 'Embed (Bounded & Read Together) vs Reference (Unbounded / Shared)',
          steps: [
            {
              leftTitle: 'Embed Inside Document',
              leftItems: ['1:1 / 1:Few (shipping address)', 'Order line items (fixed snapshot)', 'Read in 1 single query'],
              rightTitle: 'Reference by ObjectId',
              rightItems: ['1:Millions (comments, IoT logs)', 'Frequently updated independently', 'Prevents 16 MB doc overflow'],
              activeSide: 'both',
              metric: 'Rule: Model for how your app reads, avoid unbounded arrays!',
              caption: 'Step 1 — Embedding snapshots order items cleanly; referencing saves giant review/log lists from exploding past 16 MB.'
            }
          ]
        },
        pillars: {
          importance: 'Blindly porting SQL 3NF tables into MongoDB creates slow `$lookup` chains; blindly embedding millions of reviews blows up the 16 MB limit.',
          why: 'Document schema design optimizes for your hottest read path while keeping document sizes bounded.',
          where: ['Product reviews (separate collection!), order line items (embedded snapshot!)'],
          how: {
            intro: 'Subset pattern: embed only the latest 3 reviews on the product doc while storing ALL reviews in `reviews`:',
            file: 'subset-pattern.json',
            lang: 'json',
            code: `{
  "sku": "LP-2026",
  "reviewCount": 4820,
  "avgRating": 4.7,
  "recentReviews": [ /* Only latest 3 embedded for fast page load! */ ]
}`
          },
          conditions: {
            useWhen: ['Embed bounded child items read/updated together (addresses, order items)'],
            avoidWhen: ['Never grow an array without a cap (logs, likes, followers, orders per user)'],
            alternatives: 'Bucket pattern for time-series sensor/analytics writes.'
          }
        },
        practice: {
          task: 'Decide Embed vs Reference for: (a) shipping address on an Order, (b) 500,000 logs on a User, (c) top 5 order items.',
          solution: '(a) Embed (immutable snapshot), (b) Reference separate collection, (c) Embed.'
        },
        projectLink: { stage: 3, text: 'Apply Subset pattern for fast ShopStream product detail pages.' },
        quiz: {
          question: 'Why should you NEVER embed every product review into the product document on a popular e-commerce store?',
          options: [
            'Unbounded arrays keep growing, hurt write performance, and eventually hit MongoDB’s 16 MB document limit.',
            'MongoDB forbids arrays of objects.',
            'Embedding stops indexing on `sku`.'
          ],
          correctIndex: 0,
          explanation: 'Store unbounded `1:many` children in their own collection referencing the parent ID.'
        }
      },
      {
        id: 'mongo-aggregation-pipeline',
        title: 'Aggregation Pipeline ($match, $group, $lookup, $unwind)',
        level: 'Intermediate',
        duration: '13 min',
        summary: 'Transform and summarize millions of documents inside MongoDB like an assembly line — putting `$match` and `$project` FIRST to use indexes.',
        animation: {
          mode: 'pipeline',
          title: 'MongoDB Aggregation Pipeline Assembly Line',
          steps: [
            {
              nodes: [
                { id: 'a1', label: '$match', sub: 'Filter FIRST (Index)' },
                { id: 'a2', label: '$unwind', sub: 'Flatten Items[]' },
                { id: 'a3', label: '$group', sub: 'Sum Revenue' },
                { id: 'a4', label: '$sort / $limit', sub: 'Top 10 SKUs' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 3, label: 'Shrinking Stream' },
              caption: 'Step 1 — Always place `$match` as stage 1 so MongoDB uses indexes and discards irrelevant documents before grouping!'
            }
          ]
        },
        pillars: {
          importance: 'Aggregation Pipelines replace slow client-side loops and SQL `GROUP BY` / `JOIN` reports inside MongoDB.',
          why: 'Each stage streams transformed output into the next stage inside MongoDB’s optimized C++ execution engine.',
          where: ['Top-selling SKU dashboards, cohort funnels, Spring Data `MongoTemplate.aggregate()`'],
          how: {
            intro: 'Top 5 paid revenue categories using MongoDB aggregation:',
            file: 'top_categories.js',
            lang: 'javascript',
            code: `db.orders.aggregate([
  { $match: { status: "PAID" } },                 // Uses index FIRST!
  { $unwind: "$items" },
  { $group: { _id: "$items.category", revenue: { $sum: "$items.totalCents" } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 }
]);`
          },
          conditions: {
            useWhen: ['In-DB grouping, flattening arrays, facet search counts (`$facet`)'],
            avoidWhen: ['Avoid heavy frequent `$lookup` joins across giant collections — embed or rethink schema / use Postgres'],
            alternatives: 'Pre-aggregated daily rollup collections for instant analytics.'
          }
        },
        practice: {
          task: 'Add a `$project` stage renaming `_id` to `category` and hiding `_id` from the final output.',
          solution: 'Append `{ $project: { _id: 0, category: "$_id", revenue: 1 } }` after `$limit`.'
        },
        projectLink: { stage: 3, text: 'Build category sales analytics using MongoDB Aggregation Pipeline.' },
        quiz: {
          question: 'Which stage should almost always appear FIRST in a MongoDB aggregation pipeline for best performance?',
          options: ['$match (to filter early using indexes and shrink data)', '$sort', '$unwind'],
          correctIndex: 0,
          explanation: 'Early `$match` engages collection indexes and drastically reduces documents flowing into downstream stages.'
        }
      },
      {
        id: 'mongo-indexes-esr',
        title: 'MongoDB Indexes (ESR Rule, TTL & Multikey)',
        level: 'Advanced',
        duration: '12 min',
        summary: 'Order compound MongoDB index fields perfectly with the **ESR rule** (Equality → Sort → Range), auto-expire docs with TTL indexes, and verify `IXSCAN`.',
        animation: {
          mode: 'pipeline',
          title: 'The ESR Compound Index Ordering Rule',
          steps: [
            {
              nodes: [
                { id: 'e', label: 'E · Equality', sub: 'status: "PAID"' },
                { id: 's', label: 'S · Sort', sub: 'createdAt: -1' },
                { id: 'r', label: 'R · Range', sub: 'total: { $gt: 50 }' }
              ],
              activeIndex: 0,
              packet: { from: 0, to: 2, label: 'No In-Mem Sort!' },
              caption: 'Step 1 — Following Equality → Sort → Range lets MongoDB jump straight to matching docs in pre-sorted order (`IXSCAN`, zero `COLLSCAN`!).'
            }
          ]
        },
        pillars: {
          importance: 'A single `COLLSCAN` or in-memory sort limit error (32 MB) halts dashboards instantly under production growth.',
          why: 'ESR eliminates expensive sorting passes while TTL indexes delete expired sessions/carts automatically with zero cron job.',
          where: ['Production MongoDB Atlas Performance Advisor, session TTL cleanup, array tag multikey indexes'],
          how: {
            intro: 'Create an ESR compound index and an auto-expiring TTL index:',
            file: 'mongo_indexes.js',
            lang: 'javascript',
            code: `// ESR order: Equality (status), Sort (createdAt), Range (totalCents)
db.orders.createIndex({ status: 1, createdAt: -1, totalCents: 1 });

// Auto-delete sessions 24h after expiresAt!
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Always verify IXSCAN (never COLLSCAN!)
db.orders.find({ status: "PAID", totalCents: { $gt: 5000 } }).sort({ createdAt: -1 }).explain("executionStats");`
          },
          conditions: {
            useWhen: ['Verify every hot query uses `IXSCAN` via `explain("executionStats")`'],
            avoidWhen: ['You cannot create a single multikey compound index across TWO separate array fields (parallel arrays error)'],
            alternatives: 'MongoDB Atlas Search (Lucene) for fuzzy full-text search.'
          }
        },
        practice: {
          task: 'Order the compound index for `find({ tenantId: "t1", price: { $gte: 100 } }).sort({ rating: -1 })`.',
          solution: 'By ESR: `{ tenantId: 1, rating: -1, price: 1 }` (Equality, Sort, Range).'
        },
        projectLink: { stage: 3, text: 'Index ShopStream’s Mongo catalog + TTL cart expiration.' },
        quiz: {
          question: 'In MongoDB compound index tuning, what does the acronym **ESR** stand for?',
          options: ['Equality, Sort, Range', 'Encrypt, Shard, Replicate', 'Error, Scan, Retry'],
          correctIndex: 0,
          explanation: 'Placing Equality fields first, Sort fields next, and Range filters last minimizes scanned keys and avoids in-memory sorts.'
        }
      },
      {
        id: 'mongo-replicas-sharding',
        title: 'Replica Sets, Sharding & Write Concerns',
        level: 'Advanced',
        duration: '13 min',
        summary: 'Scale MongoDB safely across Availability Zones with 3-node Replica Sets (`w: "majority"`), horizontal Sharding keys, and multi-document ACID transactions.',
        animation: {
          mode: 'hub',
          title: '3-Node MongoDB Replica Set (Automatic Election on Primary Loss)',
          steps: [
            {
              center: { label: 'Primary', sub: 'Accepts Writes' },
              satellites: [
                { label: 'Secondary 1', sub: 'Oplog Sync' },
                { label: 'Secondary 2', sub: 'Oplog Sync' },
                { label: 'w: "majority"', sub: 'Durable Commit' },
                { label: 'Auto Election', sub: '~10s Failover' }
              ],
              active: [0, 1, 2],
              packetLabel: 'Zero Rollback',
              caption: 'Step 1 — Writing with `w: "majority"` ensures a committed order survives even if Primary crashes before syncing the 3rd node.'
            }
          ]
        },
        pillars: {
          importance: 'Poor shard keys create "hot shards" where 95% of writes hit one server while 9 other shards sit idle.',
          why: 'Replica Sets give high availability; Sharding partitions massive collections horizontally once one Primary runs out of disk/write capacity.',
          where: ['MongoDB Atlas HA clusters, global multi-terabyte event stores'],
          how: {
            intro: 'Always use majority write concern for important transactional writes:',
            file: 'mongo_tx.js',
            lang: 'javascript',
            code: `const session = db.getMongo().startSession();
session.startTransaction({ readConcern: { level: "majority" }, writeConcern: { w: "majority" } });
// Run multi-doc updates using session...
session.commitTransaction();`
          },
          conditions: {
            useWhen: ['Use high-cardinality shard keys (`{ tenantId: 1, _id: 1 }` or hashed key) evenly distributing writes'],
            avoidWhen: ['Avoid monotonically increasing shard keys like `timestamp` alone (all new writes hammer the last chunk!)'],
            alternatives: 'Keep related data in ONE document so you rarely need expensive multi-document transactions.'
          }
        },
        practice: {
          task: 'Explain why `createdAt` alone is a poor MongoDB shard key for an insert-heavy orders collection.',
          solution: 'Every new order has "now" as its timestamp, routing 100% of writes to one single hot shard.'
        },
        projectLink: { stage: 6, text: 'Run MongoDB Atlas Replica Set with `w: "majority"` in production.' },
        quiz: {
          question: 'What does `writeConcern: { w: "majority" }` guarantee in a 3-node MongoDB Replica Set?',
          options: [
            'The write is acknowledged only after at least 2 of 3 voting nodes persist it, preventing rollback on primary failure.',
            'The write skips disk completely.',
            'The collection is automatically sharded.'
          ],
          correctIndex: 0,
          explanation: 'Majority acknowledgment prevents committed data from disappearing during automatic failover elections.'
        }
      }
    ]
  },
  {
    id: 'nosql-dynamodb',
    title: 'NoSQL & DynamoDB',
    shortTitle: 'NoSQL & DDB',
    icon: 'zap',
    color: '#e08244',
    phase: 'Phase 2 · Data & Backend',
    phaseNum: 2,
    description:
      'Master distributed NoSQL fundamentals: CAP/PACELC theorem, Redis data structures, and Amazon DynamoDB (Keys, GSIs/LSIs, Single-Table Design, Streams, TTL & DAX).',
    topics: [
      {
        id: 'nosql-cap-models',
        title: 'NoSQL Families & CAP / PACELC Theorem',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Understand the 4 NoSQL database types (Key-Value, Document, Wide-Column, Graph) and why distributed DBs must trade Consistency vs Availability during network partitions.',
        animation: {
          mode: 'hub',
          title: 'Four NoSQL Families Mapped to Real-World Workloads',
          steps: [
            {
              center: { label: 'CAP Theorem', sub: 'Partition => C or A' },
              satellites: [
                { label: 'Key-Value', sub: 'Redis · DynamoDB' },
                { label: 'Document', sub: 'MongoDB · Firestore' },
                { label: 'Wide-Column', sub: 'Cassandra · Scylla' },
                { label: 'Graph', sub: 'Neo4j · Neptune' }
              ],
              active: [0, 1, 2, 3],
              packetLabel: 'Match Access Pattern',
              caption: 'Step 1 — During a network partition (`P`), choose CP (reject stale writes, e.g. bank ledger) or AP (stay online, resolve later, e.g. shopping cart).'
            }
          ]
        },
        pillars: {
          importance: 'Prevents misusing a cache/analytics NoSQL store as a strongly consistent financial ledger (or vice versa).',
          why: 'Real networks drop packets. CAP/PACELC explains the fundamental trade-off between latency, consistency, and availability.',
          where: ['System design interviews, polyglot architectures pairing Postgres + Redis + DynamoDB/Neo4j'],
          how: {
            intro: 'Quick cheat-sheet choosing the right database family:',
            file: 'nosql-selector.txt',
            lang: 'text',
            code: `Orders / Billing / Strict Joins  -> PostgreSQL (SQL, ACID)
Sub-ms Cache / Rate Limits / Cart-> Redis (In-Memory Key-Value)
Product Catalog / Variable JSON  -> MongoDB (Document)
Serverless Massive Key-Value     -> DynamoDB (Key-Value / Wide)
Time-Series / Huge Write Firehose-> Cassandra / TimescaleDB
Deep Social / Fraud Link Queries -> Neo4j (Graph)`
          },
          conditions: {
            useWhen: ['Always pick based on your dominant query patterns, consistency needs, and team ops maturity'],
            avoidWhen: ['Do not adopt 4 databases on day 1 — start with PostgreSQL and add NoSQL only for a proven bottleneck'],
            alternatives: 'Polyglot persistence once distinct scaling pressures emerge.'
          }
        },
        practice: {
          task: 'Classify 3 features as CP or AP during a network split: (a) ATM cash withdrawal, (b) product view counter, (c) social media feed.',
          solution: '(a) CP (never double-dispense cash), (b) AP (eventual count is fine), (c) AP (stay fast and online).'
        },
        projectLink: { stage: 3, text: 'Stage 3 pairs Postgres (CP truth) with Redis (fast caching).' },
        quiz: {
          question: 'When a network partition (`P`) splits a distributed database, what trade-off does the CAP theorem require?',
          options: [
            'Choose between Consistency (reject writes to avoid stale data) or Availability (keep serving possibly stale reads).',
            'Disable encryption to stay fast.',
            'Switch from JSON to XML.'
          ],
          correctIndex: 0,
          explanation: 'Network partitions are unavoidable in distributed systems, forcing a CP vs AP design choice.'
        }
      },
      {
        id: 'nosql-redis-structures',
        title: 'Redis Data Structures (Hash, Set, Sorted Set) & TTL',
        level: 'Beginner',
        duration: '11 min',
        summary: 'Redis is far more than a string cache! Visualize how `HASH`, `SET`, `ZSET` (leaderboards!), and atomic `INCR` power real-time backends.',
        animation: {
          mode: 'hub',
          title: 'Core Redis Structures Running at Sub-Millisecond Speed',
          steps: [
            {
              center: { label: 'Redis RAM', sub: 'Single-Thread Fast' },
              satellites: [
                { label: 'STRING + INCR', sub: 'Rate Limits & Cache' },
                { label: 'HASH', sub: 'User Cart Fields' },
                { label: 'SET', sub: 'Unique Online IDs' },
                { label: 'SORTED SET', sub: 'Live Leaderboards' }
              ],
              active: [0, 1, 2, 3],
              packetLabel: '<1ms Atomic Ops',
              caption: 'Step 1 — Redis processes commands in RAM atomically — `ZADD` + `ZREVRANGE` computes Top-10 trending SKUs instantaneously.'
            }
          ]
        },
        pillars: {
          importance: 'Knowing native Redis structures cuts hundreds of lines of brittle JSON serialize/deserialize locking code.',
          why: 'Updating one field in a Redis `HASH` takes O(1) without pulling/rewriting an entire user object.',
          where: ['ElastiCache Redis, API rate limiting, trending products, shopping carts, session stores'],
          how: {
            intro: 'Build a real-time Top-3 trending products leaderboard in 3 Redis commands:',
            file: 'redis_examples.txt',
            lang: 'text',
            code: `# Trending SKUs leaderboard (Sorted Set)
ZINCRBY trending:skus 1 "LP-2026"
ZINCRBY trending:skus 1 "BK-101"
ZREVRANGE trending:skus 0 2 WITHSCORES

# Atomic fixed-window rate limiter (100 req / 60s)
INCR ratelimit:user42:17000
EXPIRE ratelimit:user42:17000 60`
          },
          conditions: {
            useWhen: ['Ephemeral hot state, atomic counters, leaderboards, pub/sub signals'],
            avoidWhen: ['Remember Redis is RAM-bounded — always configure TTL and `maxmemory-policy` (`allkeys-lru` for caches)'],
            alternatives: 'Valkey (open-source Redis-compatible fork supported by AWS ElastiCache).'
          }
        },
        practice: {
          task: 'Design a Redis `HASH` key `cart:user42` storing `{ "SKU-1": 2, "SKU-9": 1 }` with a 7-day TTL.',
          solution: 'Use `HINCRBY cart:user42 SKU-1 1` and `EXPIRE cart:user42 604800`.'
        },
        projectLink: { stage: 3, text: 'Stage 3 uses Redis for both catalog caching and API Gateway rate limiting.' },
        quiz: {
          question: 'Which Redis data structure is ideal for maintaining a live Top-10 bestselling products leaderboard sorted by score?',
          options: ['Sorted Set (ZSET)', 'Plain STRING', 'Pub/Sub channel only'],
          correctIndex: 0,
          explanation: '`ZINCRBY` and `ZREVRANGE` keep scores ordered automatically in O(log n) time.'
        }
      },
      {
        id: 'ddb-core-capacity',
        title: 'DynamoDB Keys, RCU/WCU, On-Demand & Conditional Writes',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Understand DynamoDB Partition Key + Sort Key, On-Demand vs Provisioned capacity, and race-free conditional writes (`attribute_not_exists`).',
        animation: {
          mode: 'buckets',
          title: 'DynamoDB Composite Primary Key (PK + SK) Partition Routing',
          steps: [
            {
              caption: 'Step 1 — Partition Key (`PK`) picks the storage partition; Sort Key (`SK`) orders related items inside that partition for fast range queries!',
              buckets: [
                { idx: 'ORD#100', items: ['META', 'ITEM#1', 'ITEM#2'] },
                { idx: 'ORD#101', items: ['META', 'ITEM#1'] }
              ],
              incoming: 'Query PK=ORD#100',
              highlightIdx: 'ORD#100'
            }
          ]
        },
        pillars: {
          importance: 'DynamoDB guarantees consistent ~2–5ms latency from 10 RPS to 1,000,000 RPS when keys are designed cleanly.',
          why: 'Conditional expressions (`attribute_not_exists(pk)`) enforce idempotency and prevent double-inserts without external locks.',
          where: ['Serverless AWS apps, idempotency tables, carts, feature flags, gaming state'],
          how: {
            intro: 'Prevent duplicate order creation with DynamoDB Conditional Put:',
            file: 'DynamoIdempotency.java',
            lang: 'java',
            code: `PutItemRequest req = PutItemRequest.builder()
  .tableName("idempotency-keys")
  .item(Map.of(
    "pk", AttributeValue.fromS(idempotencyKey),
    "expiresAt", AttributeValue.fromN(String.valueOf(ttlEpoch))
  ))
  .conditionExpression("attribute_not_exists(pk)") // Fails safely if duplicate!
  .build();`
          },
          conditions: {
            useWhen: ['Start with **On-Demand** billing until traffic becomes steady & predictable (then switch to Provisioned + Savings Plan)'],
            avoidWhen: ['Avoid low-cardinality hot Partition Keys (e.g., `PK = "ACTIVE"`) which throttle one partition at 1,000 WCU'],
            alternatives: 'RDS Aurora Serverless v2 when you need SQL joins.'
          }
        },
        practice: {
          task: 'Add a `ConditionExpression` decrementing `stock` only when `stock >= :qty`.',
          solution: 'Use `UpdateExpression: "SET stock = stock - :qty"` with `ConditionExpression: "stock >= :qty"`.'
        },
        projectLink: { stage: 6, text: 'Protect ShopStream checkout with serverless DynamoDB idempotency keys.' },
        quiz: {
          question: 'Which DynamoDB billing mode is best when traffic is unpredictable or spiky and you want zero capacity planning?',
          options: ['On-Demand capacity mode', 'Manual fixed RCU/WCU guessing', 'Single-node EC2'],
          correctIndex: 0,
          explanation: 'On-Demand scales instantly up/down and bills purely per request.'
        }
      },
      {
        id: 'ddb-gsi-lsi',
        title: 'DynamoDB GSIs vs LSIs & Avoiding Hot Partitions',
        level: 'Intermediate',
        duration: '12 min',
        summary: 'Add alternate query paths safely with Global Secondary Indexes (GSIs) vs Local Secondary Indexes (LSIs) without ever running a costly table `Scan`.',
        animation: {
          mode: 'compare',
          title: 'Local Secondary Index (LSI) vs Global Secondary Index (GSI)',
          steps: [
            {
              leftTitle: 'LSI (Same PK, New SK)',
              leftItems: ['Created at table creation ONLY', 'Shares base partition (10GB cap)', 'Supports strong consistency'],
              rightTitle: 'GSI (New PK + New SK)',
              rightItems: ['Add or remove anytime!', 'Own independent partition scaling', 'Eventually consistent reads'],
              activeSide: 'right',
              metric: 'GSIs are the default choice in ~95% of designs',
              caption: 'Step 1 — Use a GSI whenever you need to query by another attribute like `email` or `orderStatus`.'
            }
          ]
        },
        pillars: {
          importance: 'DynamoDB only lets you query by Primary Key or an Index. Without a GSI, finding an order by `trackingNumber` forces a full-table `Scan`.',
          why: 'Sparse GSIs include only items that possess the indexed attribute (e.g. `pendingOrderDate`), making "find all pending orders" tiny and cheap!',
          where: ['Lookup by email/orderId/status, sparse pending-job queues'],
          how: {
            intro: 'Define a sparse GSI returning ONLY unpaid/pending orders:',
            file: 'sparse-gsi.txt',
            lang: 'text',
            code: `Base Table: PK = USER#42, SK = ORDER#2026-12-29
Attribute : pendingSince (present ONLY while status = PENDING!)
            -> Removed automatically once order becomes PAID!

GSI1 (Sparse): PK = pendingSince  -> Lists ONLY active pending orders!`
          },
          conditions: {
            useWhen: ['Use GSIs for extra access patterns; project only needed attributes (`INCLUDE`/`KEYS_ONLY`) to cut storage & write cost'],
            avoidWhen: ['Remember: writing to a base item ALSO incurs WCU on every GSI containing that item’s key'],
            alternatives: 'Stream DynamoDB -> OpenSearch for arbitrary multi-field search.'
          }
        },
        practice: {
          task: 'Design a GSI allowing fast lookup of orders by `customerEmail` sorted newest-first.',
          solution: 'GSI1PK = `EMAIL#<email>`, GSI1SK = `ORDER#<isoTimestamp>` with `ScanIndexForward = false`.'
        },
        projectLink: { stage: 6, text: 'Add secondary query patterns cleanly without expensive table Scans.' },
        quiz: {
          question: 'Which DynamoDB index type can be added AFTER a table is already created and scales its own independent partition key?',
          options: ['Global Secondary Index (GSI)', 'Local Secondary Index (LSI)', 'Primary Key rename'],
          correctIndex: 0,
          explanation: 'LSIs can only be defined at table creation and share the base partition key (10 GB collection cap).'
        }
      },
      {
        id: 'ddb-single-table',
        title: 'DynamoDB Single-Table Design (Access-Pattern First)',
        level: 'Advanced',
        duration: '14 min',
        summary: 'Store Users, Orders, and OrderItems inside ONE DynamoDB table using overloaded `PK`/`SK` prefixes so one `Query` fetches an entire order screen in 4ms.',
        animation: {
          mode: 'buckets',
          title: 'Item Collection Fetching Order Header + Items in 1 Query',
          steps: [
            {
              caption: 'Step 1 — Co-locating related entity types under the same `PK` returns the Order AND all its Line Items in ONE network round-trip!',
              buckets: [
                { idx: 'ORDER#901', items: ['PROFILE (total, status)', 'ITEM#BK-1', 'ITEM#LP-9'] },
                { idx: 'USER#42', items: ['PROFILE (email)', 'ORDER#901', 'ORDER#905'] }
              ],
              incoming: '1 Query -> All Joined!',
              highlightIdx: 'ORDER#901'
            }
          ]
        },
        pillars: {
          importance: 'Replaces SQL multi-table JOINs with pre-joined item collections executing in constant single-digit milliseconds.',
          why: 'Fewer tables reduce monitoring, backups, and round-trips while keeping hot serverless reads ultra-predictable.',
          where: ['High-scale AWS serverless backends, Amazon retail services, SaaS APIs with known access patterns'],
          how: {
            intro: 'Standard Single-Table prefix layout:',
            file: 'single-table.txt',
            lang: 'text',
            code: `Entity        PK            SK                GSI1PK
-------------------------------------------------------------
User Profile  USER#42       PROFILE           EMAIL#a@b.com
Order Summary ORDER#901     META              USER#42
Order Item    ORDER#901     ITEM#SKU-BK1      -`
          },
          conditions: {
            useWhen: ['Access patterns are well-understood and extreme low-latency scale matters'],
            avoidWhen: ['If product requirements change every week or analysts run ad-hoc SQL, multi-table DynamoDB or PostgreSQL is far easier for teams!'],
            alternatives: 'Export DynamoDB tables to S3 + Athena for ad-hoc SQL analytics.'
          }
        },
        practice: {
          task: 'Trace the exact `Query` parameters to fetch Order #901 AND all its items in a single round-trip from the table above.',
          solution: '`KeyConditionExpression: "PK = :pk"` with `:pk = "ORDER#901"` returns `META` + all `ITEM#*` rows in one call.'
        },
        projectLink: { stage: 6, text: 'Contrast Stage 2’s normalized Postgres schema with Stage 6 serverless DynamoDB.' },
        quiz: {
          question: 'Why do Single-Table DynamoDB designs store different entity types (e.g., Order metadata + Order items) under the same Partition Key?',
          options: [
            'So one single `Query` fetches pre-joined related entities in a few milliseconds without JOINs.',
            'Because AWS charges per table limit of 1 table per account.',
            'To bypass IAM security policies.'
          ],
          correctIndex: 0,
          explanation: 'Item collections emulate SQL joins at read time with predictable O(result size) speed.'
        }
      },
      {
        id: 'ddb-streams-tx-dax',
        title: 'DynamoDB Streams, TransactWriteItems, Global Tables & DAX',
        level: 'Advanced',
        duration: '13 min',
        summary: 'React to item changes in real time with DynamoDB Streams -> Lambda, run atomic multi-item transactions, replicate globally, and cache reads in microseconds with DAX.',
        animation: {
          mode: 'pipeline',
          title: 'DynamoDB Streams Driving Event-Driven Side Effects',
          steps: [
            {
              nodes: [
                { id: 'd1', label: 'DynamoDB Write', sub: 'TransactWriteItems' },
                { id: 'd2', label: 'DDB Stream', sub: 'Ordered 24h Log' },
                { id: 'd3', label: 'AWS Lambda', sub: 'Sync OpenSearch / Email' }
              ],
              activeIndex: 1,
              packet: { from: 0, to: 2, label: 'CDC Built-In' },
              caption: 'Step 1 — Built-in DynamoDB Streams act like serverless CDC — triggering Lambda cleanly whenever items change with zero dual writes!'
            }
          ]
        },
        pillars: {
          importance: 'Unlocks atomic multi-item invariants (`TransactWriteItems`), microsecond reads (DAX), and Active-Active Multi-Region replication.',
          why: 'Streams decouple search indexing, audit logs, and email triggers directly from core write latency.',
          where: ['Global e-commerce carts, serverless event-driven architectures, financial idempotency'],
          how: {
            intro: 'Execute all-or-nothing multi-item writes atomically with `TransactWriteItems`:',
            file: 'ddb-tx.txt',
            lang: 'text',
            code: `TransactWriteItems (up to 100 items, atomic all-or-nothing):
  1. Put    Order#901 (condition: attribute_not_exists(PK))
  2. Update Product#BK1 SET stock = stock - 1 (condition: stock >= 1)
  -> If stock == 0, BOTH actions roll back atomically!`
          },
          conditions: {
            useWhen: [
              'Streams -> Lambda for zero-dual-write CDC',
              'DAX for read-heavy microsecond key lookups',
              'Global Tables for Multi-Region Active-Active apps'
            ],
            avoidWhen: ['Remember `TransactWriteItems` costs 2× WCU and caps at 100 items / 4 MB'],
            alternatives: 'DynamoDB Streams + EventBridge Pipes for direct SNS/SQS routing.'
          }
        },
        practice: {
          task: 'Design a DynamoDB Stream -> Lambda pipeline syncing product changes into OpenSearch for fuzzy search.',
          solution: 'Enable `NEW_AND_OLD_IMAGES` view on the table Stream and upsert/delete documents inside Lambda idempotently.'
        },
        projectLink: { stage: 6, text: 'Connect serverless DynamoDB Streams directly to ShopStream notifications.' },
        quiz: {
          question: 'Which DynamoDB feature acts as a built-in ordered change-data-capture (CDC) log for triggering AWS Lambda automatically?',
          options: ['DynamoDB Streams', 'TTL expiration only', 'DAX cache'],
          correctIndex: 0,
          explanation: 'DynamoDB Streams emits ordered item-level insert/modify/remove records retained for 24 hours.'
        }
      }
    ]
  }
];
