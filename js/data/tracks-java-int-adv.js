// Complete Core Java — Separate Deeply Explained Intermediate & Advanced Chapters (+9 topics)

export const JAVA_COMPLETE_INT_ADV = [
  {
    id: 'java-solid-principles',
    title: 'All 5 SOLID Principles (With Bad vs Good Java)',
    level: 'Intermediate',
    duration: '16 min',
    summary: 'Understand S, O, L, I, D one by one with concrete Java examples — why each prevents brittle code in growing engineering teams.',
    animation: {
      mode: 'pipeline',
      title: 'Five Guardrails Keeping Java Classes Clean & Change-Safe',
      steps: [
        {
          nodes: [
            { id: 's', label: 'S · Single Resp', sub: '1 Reason to Change' },
            { id: 'o', label: 'O · Open/Closed', sub: 'Extend, Don’t Edit' },
            { id: 'l', label: 'L · Liskov Sub', sub: 'Safe Subtypes' },
            { id: 'i', label: 'I · Interface Seg', sub: 'Small Interfaces' },
            { id: 'd', label: 'D · Dep Inversion', sub: 'Depend on Abstractions' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 4, label: 'Clean Architecture' },
          caption: 'Step 1 — SRP splits God classes (`OrderService` doing SQL + PDF + Email) into focused collaborating classes.'
        },
        {
          activeIndex: 4,
          packet: { from: 1, to: 4, label: 'Inject Interfaces' },
          caption: 'Step 2 — Dependency Inversion lets high-level business rules depend on interfaces injected by Spring Boot, making unit tests trivial.'
        }
      ]
    },
    pillars: {
      importance: 'SOLID is the shared vocabulary senior engineers use in every pull-request review and system-design interview.',
      why: 'Prevents fragile God classes where editing email formatting accidentally breaks tax calculation.',
      where: ['Spring Boot layered services, Strategy plugins, Hexagonal/Clean Architecture'],
      how: {
        intro: 'Apply **S + O + D** together: small focused classes wired through an interface:',
        file: 'SolidOrder.java',
        lang: 'java',
        code: `interface DiscountRule { int apply(int cents); }          // O + D: extend safely
class VipDiscount implements DiscountRule {
  public int apply(int cents) { return (int) (cents * 0.90); }
}

class PriceCalculator {                                      // S: ONLY computes price!
  private final DiscountRule rule;
  PriceCalculator(DiscountRule rule) { this.rule = rule; }   // D: constructor DI
  public int finalTotal(int subtotal) { return rule.apply(subtotal); }
}`,
        output: `new PriceCalculator(new VipDiscount()).finalTotal(1000) -> 900`
      },
      conditions: {
        useWhen: ['Growing codebases with multiple contributors and frequent feature additions'],
        avoidWhen: ['Apply pragmatically — do not over-split a 20-line script into 12 files'],
        alternatives: 'Keep it simple first (KISS/YAGNI), refactor toward SOLID when change friction appears.'
      }
    },
    deepGuide: {
      steps: [
        'S — Single Responsibility: a class should have one clear job (`InvoicePdfBuilder` builds PDFs; `EmailSender` sends emails).',
        'O — Open/Closed: add new behaviors via new classes implementing an interface rather than editing huge `if/else` blocks.',
        'L — Liskov Substitution: a subclass must honor its parent contract (classic violation: `Square extends Rectangle` breaking independent `setWidth`).',
        'I — Interface Segregation: split fat interfaces into small focused ones so classes never throw `UnsupportedOperationException`.',
        'D — Dependency Inversion: depend on abstractions (`OrderRepository`), not low-level concrete drivers.'
      ],
      table: {
        headers: ['Letter', 'Principle', 'Smell It Fixes'],
        rows: [
          ['S', 'Single Responsibility', '2,000-line God class'],
          ['O', 'Open / Closed', 'Endless if/else type checks'],
          ['L', 'Liskov Substitution', 'Subclass breaks parent contract'],
          ['I', 'Interface Segregation', 'Stubbed unused overrides'],
          ['D', 'Dependency Inversion', 'new ConcreteDb() inside logic']
        ]
      },
      mistakes: [
        'Forcing classes to implement huge interfaces and leaving `throw new UnsupportedOperationException()` inside half the methods.'
      ]
    },
    practice: {
      task: 'Refactor a `ReportManager` class that queries SQL, formats CSV, and emails via SMTP into 3 cohesive SRP classes coordinated by a tiny service.',
      solution: 'Create `ReportRepository`, `CsvExporter`, and `EmailNotifier`, injected via constructor into `ReportCoordinator`.'
    },
    projectLink: { stage: 2, text: 'Stage 2’s Controller / Service / Repository layout directly embodies S + D.' },
    quiz: {
      question: 'A `ReadOnlyRepository` implements `CrudRepository` but throws `UnsupportedOperationException` on `delete()`. Which SOLID principle does this violate?',
      options: ['Interface Segregation & Liskov Substitution (ISP / LSP)', 'Only Single Responsibility', 'None — that is recommended'],
      correctIndex: 0,
      explanation: 'Clients should not be forced to implement methods they cannot honor; split into `ReadRepository` and `WriteRepository`.'
    }
  },
  {
    id: 'java-exceptions-hierarchy',
    title: 'Exception Hierarchy: Checked vs Unchecked, throw & finally',
    level: 'Intermediate',
    duration: '13 min',
    summary: 'Master the full `Throwable` tree (`Error` vs `Exception` vs `RuntimeException`), `try / catch / finally`, multi-catch, and custom exceptions.',
    animation: {
      mode: 'hub',
      title: 'Java Throwable Hierarchy',
      steps: [
        {
          center: { label: 'Throwable', sub: 'Root Class' },
          satellites: [
            { label: 'Error (Do NOT catch)', sub: 'OutOfMemory · StackOverflow' },
            { label: 'Checked Exception', sub: 'IOException · SQLException' },
            { label: 'RuntimeException', sub: 'NPE · IllegalArgument' },
            { label: 'Custom Domain Ex', sub: 'OrderNotFoundException' }
          ],
          active: [0, 2, 3],
          packetLabel: 'Order Matters',
          caption: 'Step 1 — Catch specific subclasses FIRST and `Exception` last. Never try to swallow fatal JVM `Error`s like `OutOfMemoryError`.'
        }
      ]
    },
    pillars: {
      importance: 'Clean exception handling turns cryptic `500 Internal Server Error` crashes into clear actionable diagnostics and `404/409` responses.',
      why: 'Separates normal happy-path code from error-recovery code and preserves the root-cause stack trace.',
      where: ['Spring `@RestControllerAdvice`, JDBC/file I/O wrappers, validation guards'],
      how: {
        intro: 'Define a clean unchecked domain exception and trace `try / catch / finally`:',
        file: 'ExceptionDemo.java',
        lang: 'java',
        code: `class OrderNotFoundException extends RuntimeException {
  OrderNotFoundException(String id) { super("Order not found: " + id); }
}

public class ExceptionDemo {
  public static void main(String[] args) {
    try {
      throw new OrderNotFoundException("ORD-99");
    } catch (OrderNotFoundException ex) {
      System.out.println("Handled: " + ex.getMessage());
    } finally {
      System.out.println("Cleanup ALWAYS runs!");
    }
  }
}`,
        output: `Handled: Order not found: ORD-99
Cleanup ALWAYS runs!`
      },
      conditions: {
        useWhen: ['Extend `RuntimeException` for modern Spring/domain exceptions (keeps Lambdas & Streams clean!)'],
        avoidWhen: ['Never return inside `finally` (silently swallows thrown exceptions!) and never catch `Throwable` / `Error`'],
        alternatives: '`try-with-resources` replaces manual `finally { stream.close(); }` boilerplate.'
      }
    },
    deepGuide: {
      steps: [
        '`throw` actually raises an exception object inside a method body.',
        '`throws` declares on a method signature that a checked exception may propagate to the caller.',
        'Multi-catch syntax: `catch (IOException | SQLException ex)` handles unrelated exceptions cleanly.',
        'Always chain the original cause: `throw new StorageException("Upload failed", ioEx);`.'
      ],
      table: {
        headers: ['Type', 'Compiler Enforces?', 'Typical Examples'],
        rows: [
          ['Error', 'No (fatal JVM)', 'OutOfMemoryError, StackOverflowError'],
          ['Checked Exception', 'Yes (catch/throws)', 'IOException, SQLException'],
          ['Unchecked (Runtime)', 'No', 'NullPointerException, IllegalArgument']
        ]
      },
      mistakes: [
        'Logging `ex.getMessage()` without passing `ex` — throws away the stack trace needed for debugging!',
        'Empty `catch (Exception e) {}` hiding bugs silently.'
      ]
    },
    practice: {
      task: 'Write a method wrapping a checked `IOException` into a custom unchecked `ConfigLoadException(msg, cause)` preserving the root cause.',
      solution: 'Pass `cause` into `super(msg, cause)` inside `ConfigLoadException extends RuntimeException`.'
    },
    projectLink: { stage: 2, text: 'Stage 2 maps custom unchecked exceptions directly to RFC 9457 HTTP responses.' },
    quiz: {
      question: 'Which exception class should modern Spring Boot custom business exceptions usually extend?',
      options: ['RuntimeException (unchecked)', 'Error', 'Throwable'],
      correctIndex: 0,
      explanation: 'Unchecked exceptions integrate cleanly with Lambdas, Streams, Spring `@Transactional` rollback, and `@RestControllerAdvice`.'
    }
  },
  {
    id: 'java-list-arraylist-linkedlist',
    title: 'List Interface: ArrayList vs LinkedList Internals',
    level: 'Intermediate',
    duration: '12 min',
    summary: 'Trace `ArrayList` 1.5× dynamic array resizing vs `LinkedList` doubly-linked node pointers — and know why `ArrayList` wins 95% of real benchmarks.',
    animation: {
      mode: 'compare',
      title: 'ArrayList (Contiguous Cache-Friendly) vs LinkedList (Node Pointers)',
      steps: [
        {
          leftTitle: 'ArrayList (Default Choice)',
          leftItems: ['get(i): O(1) instant jump', 'add(end): amortized O(1)', 'Grows 1.5× on full array'],
          rightTitle: 'LinkedList (Doubly-Linked)',
          rightItems: ['get(i): O(n) pointer chase', 'Extra 24B+ per node (prev/next)', 'Poor CPU cache locality'],
          activeSide: 'left',
          metric: 'Default to ArrayList (or ArrayDeque for Queue/Stack)',
          caption: 'Step 1 — Even for insertions, `ArrayList` frequently beats `LinkedList` in real CPU timing due to contiguous memory caching.'
        }
      ]
    },
    pillars: {
      importance: 'Using `LinkedList.get(i)` inside a `for` loop silently turns a linear O(n) loop into a brutal O(n²) freeze.',
      why: 'Both implement `List<E>` preserving insertion order and allowing duplicates, with very different memory layouts.',
      where: ['REST JSON response lists (`ArrayList`), ordered line items, shopping cart items'],
      how: {
        intro: 'Program to `List` interface and use immutable `List.of(...)` for constants:',
        file: 'ListDemo.java',
        lang: 'java',
        code: `import java.util.*;

public class ListDemo {
  public static void main(String[] args) {
    List<String> cart = new ArrayList<>();
    cart.add("Book");
    cart.add("Mouse");
    cart.add("Book");
    System.out.println("Size=" + cart.size() + " Second=" + cart.get(1));

    List<String> fixed = List.of("PENDING", "PAID", "SHIPPED");
    System.out.println("Statuses: " + fixed);
  }
}`,
        output: `Size=3 Second=Mouse
Statuses: [PENDING, PAID, SHIPPED]`
      },
      conditions: {
        useWhen: ['`ArrayList`: default List everywhere; `List.of(...)`: immutable non-null constant lists'],
        avoidWhen: ['Never pass `null` into `List.of(...)` (throws NPE); avoid legacy `Vector`'],
        alternatives: '`ArrayDeque` for FIFO queues or LIFO stacks; `CopyOnWriteArrayList` for rare-write listener lists.'
      }
    },
    deepGuide: {
      steps: [
        'Default `ArrayList` allocates a backing array of size 10 on the first `add()`.',
        'When full, it grows 1.5× (`old + (old >> 1)`) using fast `System.arraycopy`.',
        'Removing from the middle shifts remaining elements left — O(n).'
      ],
      table: {
        headers: ['Operation', 'ArrayList', 'LinkedList'],
        rows: [
          ['get(index)', 'O(1)', 'O(n)'],
          ['add(end)', 'O(1) amortized', 'O(1)'],
          ['add(front)', 'O(n) shift', 'O(1)'],
          ['Memory / elem', 'Compact ref', 'Node + prev + next']
        ]
      },
      mistakes: ['Looping `for (int i = 0; i < linkedList.size(); i++) linkedList.get(i)` — O(n²)!']
    },
    practice: {
      task: 'Trace adding 100,000 items to `new ArrayList<>()` vs `new ArrayList<>(100_000)` and count resizing copies saved.',
      solution: 'Pre-sizing skips ~20 array reallocations and copies.'
    },
    projectLink: { stage: 1, text: 'Stage 1 stores ordered `OrderItem` line items inside `ArrayList`.' },
    quiz: {
      question: 'What is the time complexity of `linkedList.get(5000)` in Java?',
      options: ['O(n) — it walks pointers node by node from head or tail.', 'O(1)', 'O(log n)'],
      correctIndex: 0,
      explanation: 'Only random-access lists like `ArrayList` support O(1) index jumps.'
    }
  },
  {
    id: 'java-set-types-detail',
    title: 'Set Interface: HashSet, LinkedHashSet & TreeSet',
    level: 'Intermediate',
    duration: '11 min',
    summary: 'Deduplicate collections cleanly and pick exact ordering guarantees: unordered O(1) (`HashSet`), insertion order (`LinkedHashSet`), or sorted O(log n) (`TreeSet`).',
    animation: {
      mode: 'compare',
      title: 'Three Java Set Implementations (All Guarantee Uniqueness)',
      steps: [
        {
          leftTitle: 'HashSet / LinkedHashSet',
          leftItems: ['HashSet: O(1), random order', 'LinkedHashSet: O(1), insertion order', 'Needs hashCode() + equals()'],
          rightTitle: 'TreeSet (Red-Black Tree)',
          rightItems: ['Always sorted ascending', 'add/contains: O(log n)', 'Supports floor / ceiling / subSet'],
          activeSide: 'both',
          metric: 'Duplicates are silently ignored (add() returns false)',
          caption: 'Step 1 — Pick `HashSet` for fastest deduplication, `LinkedHashSet` for insertion order, or `TreeSet` when sorted range queries matter.'
        }
      ]
    },
    pillars: {
      importance: 'Guarantees zero duplicates without manual `if (!list.contains(x))` O(n) scans.',
      why: 'Each Set wraps a matching Map internally (`HashSet` -> `HashMap`, `TreeSet` -> `TreeMap`).',
      where: ['Unique SKU tags, visited nodes in BFS/DFS graphs, sorted leaderboards'],
      how: {
        intro: 'See identical input `[30, 10, 20, 10]` produce 3 distinct behaviors:',
        file: 'SetCompareDemo.java',
        lang: 'java',
        code: `import java.util.*;

public class SetCompareDemo {
  public static void main(String[] args) {
    List<Integer> raw = List.of(30, 10, 20, 10);
    System.out.println("LinkedHashSet: " + new LinkedHashSet<>(raw));
    System.out.println("TreeSet:       " + new TreeSet<>(raw));
    System.out.println("Added dup?     " + new HashSet<>(raw).add(10));
  }
}`,
        output: `LinkedHashSet: [30, 10, 20]
TreeSet:       [10, 20, 30]
Added dup?     false`
      },
      conditions: {
        useWhen: ['`HashSet` for visited checks; `EnumSet` for compact ultra-fast enum flags'],
        avoidWhen: ['Never mutate a field used in `hashCode()` / `compareTo()` while the object sits inside a Set!'],
        alternatives: '`Set.of(...)` for small immutable unique sets.'
      }
    },
    deepGuide: {
      steps: [
        '`set.add(x)` returns `true` if inserted, `false` if already present — clean for BFS visited sets.',
        '`TreeSet` rejects `null` and requires elements to be `Comparable` or given a `Comparator`.',
        'Set math: union (`addAll`), intersection (`retainAll`), difference (`removeAll`).'
      ],
      mistakes: ['Storing custom objects inside `HashSet` without overriding `equals()` + `hashCode()`.']
    },
    practice: {
      task: 'Find the intersection of two tag sets `a` and `b` without mutating either original set.',
      solution: '`Set<String> common = new HashSet<>(a); common.retainAll(b);`'
    },
    projectLink: { stage: 1, text: 'Stage 1 deduplicates product tags with `LinkedHashSet` preserving display order.' },
    quiz: {
      question: 'Which `Set` implementation keeps unique elements in the exact order they were first inserted?',
      options: ['LinkedHashSet', 'HashSet', 'TreeSet'],
      correctIndex: 0,
      explanation: '`LinkedHashSet` adds a doubly-linked list over hash buckets to preserve insertion order.'
    }
  },
  {
    id: 'java-map-types-detail',
    title: 'Map Family: HashMap, LinkedHashMap, TreeMap & Concurrent',
    level: 'Intermediate',
    duration: '13 min',
    summary: 'Compare every everyday Java `Map` side by side — plus modern helpers (`computeIfAbsent`, `merge`, `getOrDefault`, `Map.of`).',
    animation: {
      mode: 'hub',
      title: 'Choosing the Right Java Map Implementation',
      steps: [
        {
          center: { label: 'Map<K, V>', sub: 'Key -> Value' },
          satellites: [
            { label: 'HashMap', sub: 'O(1) unordered' },
            { label: 'LinkedHashMap', sub: 'Insertion / LRU order' },
            { label: 'TreeMap', sub: 'Sorted O(log n) keys' },
            { label: 'ConcurrentHashMap', sub: 'Thread-safe O(1)' }
          ],
          active: [0, 1, 2, 3],
          packetLabel: 'No Duplicate Keys',
          caption: 'Step 1 — Use `ConcurrentHashMap` whenever multiple threads share a map; plain `HashMap` corrupts under concurrent writes.'
        }
      ]
    },
    pillars: {
      importance: 'Frequency counters, grouping indexes, and caches are built with Maps in almost every Java service and interview.',
      why: 'Modern `merge()` and `computeIfAbsent()` eliminate verbose `if (map.containsKey(k))` boilerplate.',
      where: ['Counters (`merge`), grouping (`computeIfAbsent`), LRU caches (`LinkedHashMap`), thread-safe registries'],
      how: {
        intro: 'Count occurrences and group items cleanly using Java 8+ Map helpers:',
        file: 'MapHelpersDemo.java',
        lang: 'java',
        code: `import java.util.*;

public class MapHelpersDemo {
  public static void main(String[] args) {
    Map<String, Integer> counts = new HashMap<>();
    for (String s : List.of("PAID", "PENDING", "PAID")) {
      counts.merge(s, 1, Integer::sum);
    }
    System.out.println("Counts: " + counts);

    Map<String, List<String>> byCat = new HashMap<>();
    byCat.computeIfAbsent("BOOKS", k -> new ArrayList<>()).add("Clean Java");
    System.out.println("Grouped: " + byCat);
  }
}`,
        output: `Counts: {PAID=2, PENDING=1}
Grouped: {BOOKS=[Clean Java]}`
      },
      conditions: {
        useWhen: ['`HashMap` single-thread default; `ConcurrentHashMap` shared across threads; `TreeMap` sorted range lookups'],
        avoidWhen: ['Never pass `null` key/value into `ConcurrentHashMap` or `Map.of(...)`'],
        alternatives: 'Caffeine cache for bounded TTL concurrent in-memory caching.'
      }
    },
    deepGuide: {
      steps: [
        'Loop entries cleanly with `for (var entry : map.entrySet())`.',
        '`map.getOrDefault(key, 0)` avoids returning `null` for missing keys.',
        '`ConcurrentHashMap` uses fine-grained bucket locking, scaling far better than `Hashtable`.'
      ],
      table: {
        headers: ['Map Class', 'Ordering', 'Thread-Safe?', 'Null Keys?'],
        rows: [
          ['HashMap', 'None', 'No', '1 null key'],
          ['LinkedHashMap', 'Insertion / Access', 'No', '1 null key'],
          ['TreeMap', 'Sorted keys', 'No', 'No'],
          ['ConcurrentHashMap', 'None', 'Yes', 'No']
        ]
      },
      mistakes: ['Using plain `HashMap` inside a Spring Singleton `@Service` written by concurrent HTTP requests.']
    },
    practice: {
      task: 'Build a thread-safe per-SKU view counter using `ConcurrentHashMap<String, LongAdder>` and `computeIfAbsent`.',
      solution: '`counters.computeIfAbsent(sku, k -> new LongAdder()).increment();`'
    },
    projectLink: { stage: 1, text: 'Stage 1 uses `ConcurrentHashMap` for safe SKU lookup.' },
    quiz: {
      question: 'Which Map helper lets you count frequencies in one line without checking `containsKey` first?',
      options: ['map.merge(key, 1, Integer::sum)', 'map.clear()', 'map.keySet()'],
      correctIndex: 0,
      explanation: '`merge` inserts `1` if absent or sums `old + 1` if present.'
    }
  },
  {
    id: 'java-functional-interfaces',
    title: 'Functional Interfaces & Method References (::)',
    level: 'Intermediate',
    duration: '11 min',
    summary: 'Master the 4 core built-in interfaces (`Predicate`, `Function`, `Consumer`, `Supplier`) that power every Java Lambda and Stream pipeline.',
    animation: {
      mode: 'pipeline',
      title: 'The Four Built-In Functional Interfaces',
      steps: [
        {
          nodes: [
            { id: 'f1', label: 'Predicate<T>', sub: 'T -> boolean' },
            { id: 'f2', label: 'Function<T,R>', sub: 'T -> R' },
            { id: 'f3', label: 'Consumer<T>', sub: 'T -> void' },
            { id: 'f4', label: 'Supplier<T>', sub: '() -> T' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 3, label: 'SAM (1 Method)' },
          caption: 'Step 1 — Any interface with one abstract method can be written as a Lambda `x -> ...` or Method Reference `String::length`.'
        }
      ]
    },
    pillars: {
      importance: 'Demystifies Stream signatures (`filter(Predicate)`, `map(Function)`, `forEach(Consumer)`, `orElseGet(Supplier)`).',
      why: 'Pass behavior directly as values without verbose anonymous inner classes.',
      where: ['Java Streams, `Optional.orElseGet`, Spring Security lambdas, Mockito callbacks'],
      how: {
        intro: 'See all 4 interfaces + method reference `::` in action:',
        file: 'FuncDemo.java',
        lang: 'java',
        code: `import java.util.function.*;

public class FuncDemo {
  public static void main(String[] args) {
    Predicate<Integer> isBig = n -> n >= 100;
    Function<String, Integer> len = String::length;
    Consumer<String> log = System.out::println;
    Supplier<Double> rand = Math::random;

    log.accept("len=" + len.apply("JavaVerse") + " big=" + isBig.test(150));
    log.accept("rand=" + (rand.get() >= 0));
  }
}`,
        output: `len=9 big=true
rand=true`
      },
      conditions: {
        useWhen: ['Use `orElseGet(() -> expensiveCall())` instead of `orElse(expensiveCall())`'],
        avoidWhen: ['Variables captured inside lambdas must be `final` or effectively final'],
        alternatives: 'Named helper method referenced via `ClassName::helper` when a lambda exceeds 3 lines.'
      }
    },
    deepGuide: {
      steps: [
        'Chain Predicates: `isPaid.and(isHighValue).negate()`.',
        'Chain Functions: `trim.andThen(String::toUpperCase)`.',
        '`@FunctionalInterface` lets the compiler guard against adding a second abstract method.'
      ],
      table: {
        headers: ['Interface', 'Signature', 'Used In'],
        rows: [
          ['Predicate<T>', 'boolean test(T)', 'Stream.filter()'],
          ['Function<T,R>', 'R apply(T)', 'Stream.map()'],
          ['Consumer<T>', 'void accept(T)', 'forEach() / ifPresent()'],
          ['Supplier<T>', 'T get()', 'Optional.orElseGet()']
        ]
      },
      mistakes: ['Writing `opt.orElse(createDefaultInDb())` — runs eagerly even when `opt` already has a value.']
    },
    practice: {
      task: 'Compose two `Predicate<String>` rules (`notBlank.and(startsWithSku)`) and filter a list of SKUs.',
      solution: '`Predicate<String> valid = s -> !s.isBlank(); valid = valid.and(s -> s.startsWith("SKU-"));`'
    },
    projectLink: { stage: 2, text: 'Stage 2 uses lazy `Optional.orElseThrow(OrderNotFoundException::new)`.' },
    quiz: {
      question: 'Which `Optional` method avoids running an expensive fallback query when the value is already present?',
      options: ['orElseGet(() -> loadFromDb())', 'orElse(loadFromDb())', 'get()'],
      correctIndex: 0,
      explanation: '`orElseGet` accepts a lazy `Supplier` invoked only when empty.'
    }
  },
  {
    id: 'java-generics-pecs',
    title: 'Generics Deep Dive: Type Erasure & PECS Wildcards',
    level: 'Intermediate',
    duration: '13 min',
    summary: 'Demystify Java’s famous **PECS rule** (*Producer Extends, Consumer Super*) and understand Type Erasure so wildcard errors finally make sense.',
    animation: {
      mode: 'compare',
      title: 'PECS Rule: Reading vs Writing Generic Collections',
      steps: [
        {
          leftTitle: '<? extends Number> (Producer)',
          leftItems: ['Safe to READ as Number', 'Cannot add items (except null)', 'sum(List<? extends Number>)'],
          rightTitle: '<? super Integer> (Consumer)',
          rightItems: ['Safe to WRITE Integer into it', 'Reads back only as Object', 'fill(List<? super Integer>)'],
          activeSide: 'both',
          metric: 'Producer Extends · Consumer Super',
          caption: 'Step 1 — Generics are invariant (`List<Integer>` is NOT a `List<Number>`). PECS wildcards make generic APIs flexible and type-safe.'
        }
      ]
    },
    pillars: {
      importance: 'Prevents cryptic `incompatible types: List<Integer> cannot be converted to List<Number>` compiler errors.',
      why: 'Type Erasure checks types at compile time and replaces type params with `Object` / bounds in bytecode.',
      where: ['`Collections.copy(dest, src)`, `Stream.map`, reusable `ApiResponse<T>` & `Page<T>` DTOs'],
      how: {
        intro: 'Sum any numeric list (`List<Integer>`, `List<Double>`, `List<BigDecimal>`) using `? extends Number`:',
        file: 'PecsDemo.java',
        lang: 'java',
        code: `import java.util.*;

public class PecsDemo {
  public static double sumAll(List<? extends Number> producer) {
    double sum = 0;
    for (Number n : producer) sum += n.doubleValue();
    return sum;
  }

  public static void main(String[] args) {
    System.out.println(sumAll(List.of(10, 20, 30)));
    System.out.println(sumAll(List.of(1.5, 2.5)));
  }
}`,
        output: `60.0
4.0`
      },
      conditions: {
        useWhen: ['`? extends T` when reading; `? super T` when writing; exact `<T>` when doing both'],
        avoidWhen: ['Due to Type Erasure, cannot write `new T()`, `T[].class`, or `obj instanceof List<String>`'],
        alternatives: 'Pass `Class<T>` token when libraries need runtime type metadata.'
      }
    },
    deepGuide: {
      steps: [
        'Invariance: `Dog extends Animal`, yet `List<Dog>` is NOT a subtype of `List<Animal>`.',
        'Bounded type parameter: `<T extends Comparable<T>> T max(T a, T b)`.',
        'At runtime, `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` is `true`.'
      ],
      mistakes: ['Using raw `List` without type parameters — turns off compile-time type safety completely.']
    },
    practice: {
      task: 'Fix `void addDefaults(List<Number> target)` so callers can pass `List<Object>` or `List<Number>` to insert integers safely.',
      solution: 'Change signature to `void addDefaults(List<? super Integer> target)`.'
    },
    projectLink: { stage: 2, text: 'Build generic `ApiPage<T>(List<T> items, int page, long total)` DTOs.' },
    quiz: {
      question: 'According to PECS, which wildcard fits a method that only READS `Number` values from a parameter list?',
      options: ['List<? extends Number> (Producer Extends)', 'List<? super Number>', 'Raw List'],
      correctIndex: 0,
      explanation: 'A collection you read from produces values — use `? extends`.'
    }
  },
  {
    id: 'java-design-patterns',
    title: 'Core Java Design Patterns: Builder, Factory, Strategy & Observer',
    level: 'Advanced',
    duration: '15 min',
    summary: 'Recognize and apply the 5 patterns used daily inside JDK & Spring Boot — without over-engineering simple code.',
    animation: {
      mode: 'hub',
      title: 'Classic Patterns Powering Spring Boot & Real Java Systems',
      steps: [
        {
          center: { label: 'Java Patterns', sub: 'Practical GoF' },
          satellites: [
            { label: 'Builder', sub: 'Fluent Object Setup' },
            { label: 'Factory', sub: 'Hide Creation Logic' },
            { label: 'Strategy', sub: 'Swappable Behavior' },
            { label: 'Observer', sub: 'Events & Listeners' }
          ],
          active: [0, 1, 2, 3],
          packetLabel: 'Spring Uses All 4',
          caption: 'Step 1 — Spring Boot’s `RestClient.builder()`, `ApplicationEvent`, and injected interfaces are literally Builder, Observer, and Strategy.'
        }
      ]
    },
    pillars: {
      importance: 'Gives engineers shared concise names ("use a Strategy map") instead of debating 50 lines of `if/else`.',
      why: 'Each pattern captures a battle-tested fix for a recurring OOP coupling or construction problem.',
      where: ['`RestClient.builder()`, `HttpSecurity`, `PaymentGateway` Strategy, `OrderPlacedEvent` Observer, Enum Singleton'],
      how: {
        intro: 'Clean **Builder** pattern + **Enum Singleton**:',
        file: 'PatternsDemo.java',
        lang: 'java',
        code: `public class PatternsDemo {
  enum AppConfig { INSTANCE; final String region = "us-east-1"; }

  record SearchQuery(String text, int page, int size) {
    static Builder builder() { return new Builder(); }
    static class Builder {
      private String text = ""; private int page = 0, size = 20;
      Builder text(String t) { text = t; return this; }
      Builder page(int p) { page = p; return this; }
      SearchQuery build() { return new SearchQuery(text, page, Math.min(size, 100)); }
    }
  }

  public static void main(String[] args) {
    var q = SearchQuery.builder().text("java").page(1).build();
    System.out.println(q + " | " + AppConfig.INSTANCE.region);
  }
}`,
        output: `SearchQuery[text=java, page=1, size=20] | us-east-1`
      },
      conditions: {
        useWhen: ['Builder for 4+ optional fields; Strategy for swappable algorithms; Observer for decoupled notifications'],
        avoidWhen: ['Do not force Singleton globally for testable services — let Spring manage singletons via DI'],
        alternatives: 'Static factory methods (`Order.pending(...)`) for simpler creation.'
      }
    },
    deepGuide: {
      steps: [
        'Builder: readable fluent construction + validation inside `.build()`.',
        'Factory: centralizes picking concrete subtypes from a config/string.',
        'Strategy: swaps algorithms at runtime via interface (`CardPayment` vs `UpiPayment`).',
        'Observer: notifies multiple listeners without coupling the publisher.',
        'Singleton: prefer Spring DI scope or Java `enum`.'
      ],
      mistakes: ['Pattern-itis: wrapping simple 1-class logic in 4 unnecessary Factory/Builder/Adapter layers.']
    },
    practice: {
      task: 'Identify the pattern in `StringBuilder`, `Collections.sort(list, comp)`, `ApplicationEventPublisher`, and `DriverManager.getConnection`.',
      solution: 'Builder (`StringBuilder`), Strategy (`Comparator`), Observer (`EventPublisher`), Factory (`DriverManager`).'
    },
    projectLink: { stage: 2, text: 'Stage 2–4 combine Strategy, Observer/Kafka, Factory, and Spring Singletons.' },
    quiz: {
      question: 'Which Java idiom implements a thread-safe, serialization-safe Singleton in the fewest lines of code?',
      options: ['A single-element `enum` (e.g., `enum Config { INSTANCE; }`)', 'An unsynchronized lazy static field', 'A public static mutable HashMap'],
      correctIndex: 0,
      explanation: 'The JVM guarantees enum constants are instantiated once safely even across reflection and deserialization.'
    }
  },
  {
    id: 'java-classloader-jmm',
    title: 'ClassLoader Hierarchy & Java Memory Model (Happens-Before)',
    level: 'Advanced',
    duration: '14 min',
    summary: 'Trace how Bootstrap / Platform / Application ClassLoaders load `.class` files safely — and how the JMM `happens-before` guarantee prevents invisible multi-core bugs.',
    animation: {
      mode: 'pipeline',
      title: 'Parent-Delegation ClassLoader Model',
      steps: [
        {
          nodes: [
            { id: 'b', label: 'Bootstrap', sub: 'java.lang.*' },
            { id: 'p', label: 'Platform', sub: 'JDK Modules' },
            { id: 'a', label: 'Application', sub: 'Your app.jar' }
          ],
          activeIndex: 2,
          packet: { from: 2, to: 0, label: 'Delegate Up First' },
          caption: 'Step 1 — Loading `java.lang.String` delegates UP to Bootstrap first so untrusted code cannot spoof core JDK classes.'
        }
      ]
    },
    pillars: {
      importance: 'Explains `NoClassDefFoundError` vs `ClassNotFoundException`, Spring Boot fat-JAR loading, and multi-core reordering bugs.',
      why: 'Parent delegation prevents class spoofing; JMM `happens-before` rules define exact cross-thread memory visibility.',
      where: ['Debugging JAR conflicts (`NoSuchMethodError`), plugin isolation, lock-free concurrency'],
      how: {
        intro: 'Key `happens-before` guarantees every Java concurrency engineer relies on:',
        file: 'jmm-rules.txt',
        lang: 'text',
        code: `1. Lock unlock happens-before next acquire of the SAME lock
2. volatile write happens-before every subsequent volatile read
3. Thread.start() happens-before actions inside that thread
4. Thread.join() returns happens-after all actions inside that thread
5. Immutable final fields are safely published after constructor finishes`
      },
      conditions: {
        useWhen: ['Rely on `java.util.concurrent` (`ConcurrentHashMap`, `Atomic*`, `ExecutorService`) so JMM safety comes built-in'],
        avoidWhen: ['Never publish `this` from inside a constructor before initialization completes'],
        alternatives: 'Maven `mvn dependency:tree -Dverbose` to resolve conflicting JAR versions.'
      }
    },
    deepGuide: {
      steps: [
        '`ClassNotFoundException` (checked): runtime call like `Class.forName(...)` failed to locate the class.',
        '`NoClassDefFoundError` (Error): class existed at compile time, missing or failed static init at runtime.',
        'Run `mvn dependency:tree -Dverbose` whenever hitting `NoSuchMethodError` after upgrading dependencies.'
      ],
      mistakes: ['Guessing blindly on `NoClassDefFoundError` instead of checking classpath JAR conflicts.']
    },
    practice: {
      task: 'Explain why writing a fake `java.lang.String` class inside your project will NOT replace the JDK’s real `String`.',
      solution: 'Parent delegation asks the Bootstrap ClassLoader first, which loads the authentic core `java.lang.String`.'
    },
    projectLink: { stage: 2, text: 'Understand how Spring Boot’s executable fat JAR loads nested dependencies cleanly.' },
    quiz: {
      question: 'Why does the JVM’s Parent-Delegation ClassLoader model check the Bootstrap ClassLoader before the Application ClassLoader?',
      options: [
        'To prevent duplicate loading or spoofing of core JDK security/runtime classes like `java.lang.String`.',
        'To disable Garbage Collection.',
        'Because Application cannot read `.class` files.'
      ],
      correctIndex: 0,
      explanation: 'Delegating upward protects core platform integrity and avoids class identity clashes.'
    }
  }
];
