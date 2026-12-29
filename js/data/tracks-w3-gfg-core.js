// W3Schools / GeeksforGeeks Syllabus Alignment — Core Java (+7), DSA (+6), SQL (+4)
// Original concise explanations, runnable code examples, quizzes, and step-by-step animations.

export const W3_GFG_CORE_TOPICS = {
  java: [
    {
      id: 'java-methods-overloading',
      title: 'Methods, Parameters, Overloading & Scope',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Break large programs into clean reusable methods, understand pass-by-value semantics, method overloading, and block variable scope.',
      animation: {
        mode: 'pipeline',
        title: 'Compile-Time Method Overloading Resolution',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'add(2, 3)', sub: '(int, int)' },
              { id: 'c2', label: 'add(2.5, 3.5)', sub: '(double, double)' },
              { id: 'c3', label: 'add(1, 2, 3)', sub: '(int, int, int)' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 0, label: 'Matches int overload' },
            caption: 'Step 1 — Overloaded methods share the SAME name but differ in parameter count or types.'
          },
          {
            activeIndex: 1,
            packet: { from: 0, to: 1, label: 'Matches double' },
            caption: 'Step 2 — Java picks the exact overload at compile time based on argument types (static polymorphism).'
          },
          {
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Matches 3 args' },
            caption: 'Step 3 — Return type alone does NOT overload a method; the parameter list must differ.'
          }
        ]
      },
      pillars: {
        importance: 'Small single-purpose methods make code readable, testable, and reusable across the whole codebase.',
        why: 'Avoids copy-pasting the same calculation in 10 places and gives callers clean ergonomic APIs via overloading.',
        where: ['Every Java class (`System.out.println`, `Arrays.sort`, `Math.max` all use overloading!)'],
        how: {
          intro: 'Overload `applyDiscount` cleanly for percentage vs flat-amount discounts:',
          file: 'PricingHelper.java',
          lang: 'java',
          code: `public class PricingHelper {
  public static double applyDiscount(double price, double percent) {
    return price - (price * percent / 100.0);
  }
  public static double applyDiscount(double price, int flatCents) {
    return Math.max(0, price - flatCents / 100.0);
  }
}`
        },
        conditions: {
          useWhen: ['Related operations differing only in input type or optional extra parameters'],
          avoidWhen: ['Remember: Java is ALWAYS pass-by-value (object references are copied by value — reassigning the param inside a method never replaces the caller’s variable)'],
          alternatives: 'Java records or Builder pattern when a method needs 5+ optional parameters.'
        }
      },
      practice: {
        task: 'Write 3 overloaded `formatPrice` methods accepting `(int cents)`, `(double dollars)`, and `(double dollars, String currency)`.',
        solution: 'Have the simpler overloads delegate directly to `formatPrice(dollars, "USD")` to avoid duplicate formatting logic.'
      },
      projectLink: { stage: 1, text: 'Keep Stage 1 `OrderService` helpers small, cohesive, and single-purpose.' },
      quiz: {
        question: 'Can two methods in the same Java class differ ONLY by their return type?',
        options: ['No — the parameter list (count, types, or order) must differ.', 'Yes, Java checks the return type first.', 'Only if both methods are static.'],
        correctIndex: 0,
        explanation: 'Callers can ignore return values, so the compiler resolves overloads solely from method name + parameter signature.'
      }
    },
    {
      id: 'java-constructors-static-final',
      title: 'Constructors, this, super, static & final',
      level: 'Beginner',
      duration: '11 min',
      summary: 'See how objects initialize via constructors, how `this()` / `super()` chain together, what `static` shares across instances, and what `final` locks down.',
      animation: {
        mode: 'compare',
        title: 'Instance Field (Per Object) vs static Field (Shared by Class)',
        steps: [
          {
            leftTitle: 'Instance (order.id)',
            leftItems: ['Lives on each Heap object', 'Order 1 has id=101', 'Order 2 has id=102'],
            rightTitle: 'static (Order.count)',
            rightItems: ['Lives ONCE in class metadata', 'Shared across ALL objects', 'Order.count == 2'],
            activeSide: 'both',
            metric: 'final reference != immutable contents!',
            caption: 'Step 1 — `static` belongs to the class itself; `final` prevents reassigning a variable, subclassing a class, or overriding a method.'
          }
        ]
      },
      pillars: {
        importance: 'Understanding `this`, `super`, `static`, and `final` is essential for reading literally every Java framework class.',
        why: 'Constructors enforce valid initial object state so half-built broken objects never exist.',
        where: ['Spring constructor injection (`private final OrderRepo repo`), constants (`public static final`), utility classes'],
        how: {
          intro: 'Chain constructors cleanly with `this(...)` and guard immutable fields with `final`:',
          file: 'Product.java',
          lang: 'java',
          code: `public class Product {
  public static final String DEFAULT_CURRENCY = "USD";
  private final String sku;
  private final int priceCents;

  public Product(String sku) { this(sku, 0); } // Constructor chaining
  public Product(String sku, int priceCents) {
    this.sku = sku;
    this.priceCents = priceCents;
  }
}`
        },
        conditions: {
          useWhen: ['Mark injected Spring dependencies and constants `final` whenever they should never change'],
          avoidWhen: ['Remember: `final List<String> items = new ArrayList<>()` stops reassigning `items`, NOT calling `items.add(...)`!'],
          alternatives: 'Use Java `record` for concise immutable data carriers.'
        }
      },
      practice: {
        task: 'Create a subclass `DigitalProduct extends Product` calling `super(sku, priceCents)` and adding `private final String downloadUrl`.',
        solution: '`super(...)` must be the FIRST statement inside the subclass constructor.'
      },
      projectLink: { stage: 1, text: 'Stage 1 uses `private final` constructor fields across every service class.' },
      quiz: {
        question: 'If you declare `final List<String> cart = new ArrayList<>();`, can you still call `cart.add("Book")`?',
        options: [
          'Yes — `final` locks the reference variable so it cannot point to a new list, not the internal elements of the list.',
          'No — Java throws UnsupportedOperationException automatically.',
          'Only inside static methods.'
        ],
        correctIndex: 0,
        explanation: 'Use `List.of(...)` or `Collections.unmodifiableList(...)` if you want true collection immutability.'
      }
    },
    {
      id: 'java-abstract-vs-interface',
      title: 'Abstract Classes vs Interfaces (default Methods)',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Stop confusing abstract classes and interfaces in interviews! Compare single-inheritance shared state against multi-interface behavioral contracts.',
      animation: {
        mode: 'compare',
        title: 'Abstract Class (IS-A + Shared State) vs Interface (CAN-DO Contract)',
        steps: [
          {
            leftTitle: 'Abstract Class',
            leftItems: ['Single inheritance (`extends` 1)', 'Can hold mutable fields & constructors', 'Share partial base logic'],
            rightTitle: 'Interface (Java 8+)',
            rightItems: ['Multiple (`implements` many)', 'No instance fields (constants only)', 'Supports `default` & `static` methods'],
            activeSide: 'both',
            metric: 'Prefer Interfaces for contracts & polymorphism',
            caption: 'Step 1 — Use an interface to define a capability (`Payable`, `Closeable`); use an abstract class only when subclasses share common fields and constructors.'
          }
        ]
      },
      pillars: {
        importance: 'This is one of the most frequently asked Core Java interview questions and directly shapes Spring Boot architecture.',
        why: 'Interfaces keep classes loosely coupled and allow one class to satisfy multiple contracts (`Comparable`, `Serializable`).',
        where: ['`List`, `Map`, `Queue`, `PaymentGateway`, Spring Data `JpaRepository`'],
        how: {
          intro: 'Combine an interface contract with a `default` helper method:',
          file: 'Notifier.java',
          lang: 'java',
          code: `public interface Notifier {
  void send(String to, String message);

  default void sendAlert(String to, String body) {
    send(to, "[ALERT] " + body);
  }
}`
        },
        conditions: {
          useWhen: ['Interface: default choice for service contracts & strategy patterns', 'Abstract class: closely related family sharing non-public fields/lifecycle'],
          avoidWhen: ['Never force unrelated classes into an abstract superclass just to reuse one helper method — use composition'],
          alternatives: 'Sealed interfaces for finite closed domain hierarchies.'
        }
      },
      practice: {
        task: 'Refactor a `BaseService` abstract class into a focused interface + injected utility helper using composition.',
        solution: 'Composition lets your class implement multiple contracts and simplifies unit testing with Mockito.'
      },
      projectLink: { stage: 1, text: 'Stage 1 uses `PaymentGateway` interface so Card/UPI/Wallet stay decoupled.' },
      quiz: {
        question: 'How many interfaces vs abstract classes can a single Java class directly inherit from?',
        options: [
          'Extend at most 1 class (abstract or concrete), and implement any number of interfaces.',
          'Extend 5 classes and implement 1 interface.',
          'Only 1 of each.'
        ],
        correctIndex: 0,
        explanation: 'Java prevents diamond-state ambiguity with single class inheritance while allowing multiple behavioral interfaces.'
      }
    },
    {
      id: 'java-access-modifiers',
      title: 'Packages & Access Modifiers (Visibility Rules)',
      level: 'Beginner',
      duration: '9 min',
      summary: 'Visualize the exact visibility boundaries of `private`, package-private (default), `protected`, and `public` across classes and packages.',
      animation: {
        mode: 'hub',
        title: 'Four Visibility Rings Around a Java Member',
        steps: [
          {
            center: { label: 'private', sub: 'Same class only' },
            satellites: [
              { label: 'default (none)', sub: 'Same package' },
              { label: 'protected', sub: 'Pkg + subclasses' },
              { label: 'public', sub: 'Everywhere' },
              { label: 'Encapsulation', sub: 'Smallest scope wins' }
            ],
            active: [0, 1, 2, 3],
            packetLabel: 'Least Exposure',
            caption: 'Step 1 — Always start with the strictest visibility (`private` or package-private) and widen only when external packages genuinely need access.'
          }
        ]
      },
      pillars: {
        importance: 'Making every class and field `public` lets any package mutate internals directly and makes refactoring painful.',
        why: 'Package-private encapsulation (used heavily by Spring Modulith!) hides implementation classes behind clean public APIs.',
        where: ['Organizing Spring Boot modules (`controller`, `service`, `repository`, `domain`)'],
        how: {
          intro: 'Keep fields `private` and expose intentional package or public entry points:',
          file: 'CartAccount.java',
          lang: 'java',
          code: `package com.shopstream.cart;

public class CartAccount {
  private int balanceCents;          // Hidden from everyone else
  void resetForTest() { balanceCents = 0; } // Package-private!
  public int getBalanceCents() { return balanceCents; }
}`
        },
        conditions: {
          useWhen: ['Start fields `private`; make internal helpers package-private so tests in the same package can inspect them cleanly'],
          avoidWhen: ['Avoid `public` mutable fields on domain entities'],
          alternatives: 'Java Modules (`module-info.java`) or Spring Modulith for strict inter-package enforcement.'
        }
      },
      practice: {
        task: 'Identify which modifiers are accessible from a subclass sitting in a DIFFERENT package.',
        solution: 'Only `public` and `protected` members — `private` and package-private (`default`) are hidden.'
      },
      projectLink: { stage: 1, text: 'Stage 1 groups models, payments, and services cleanly into separate packages.' },
      quiz: {
        question: 'If a class field has NO access modifier keyword written in front of it, where is it accessible?',
        options: ['Package-private: only classes inside the exact same package.', 'Everywhere in the entire JVM.', 'Only inside `main()`.'],
        correctIndex: 0,
        explanation: 'Default visibility restricts access to the declaring package.'
      }
    },
    {
      id: 'java-wrapper-autoboxing',
      title: 'Type Casting, Wrapper Classes & Autoboxing',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Learn widening vs narrowing casts, why `List<Integer>` needs Wrapper classes, and the classic `Integer` cache `==` trap (`127` vs `128`)!',
      animation: {
        mode: 'compare',
        title: 'The Famous Java Integer Cache Trap (-128 to 127)',
        steps: [
          {
            leftTitle: 'Integer a=100, b=100',
            leftItems: ['Both pull from JVM cache', '`a == b` -> true', 'Masks the bug!'],
            rightTitle: 'Integer x=200, y=200',
            rightItems: ['2 separate Heap objects', '`x == y` -> FALSE!', '`x.equals(y)` -> TRUE'],
            activeSide: 'right',
            metric: 'Always compare Wrapper objects with .equals()',
            caption: 'Step 1 — Java caches `Integer` objects from `-128` to `127`. Using `==` mysteriously passes for small IDs and fails in prod at ID 128!'
          }
        ]
      },
      pillars: {
        importance: 'Unboxing a `null` `Integer` silently throws `NullPointerException`, and comparing wrapper IDs with `==` causes notorious ID > 127 production bugs.',
        why: 'Java Generics (`List<T>`, `Map<K, V>`) only accept object references, not primitives (`int`, `double`).',
        where: ['JPA entity IDs (`Long`), `Optional<Integer>`, JSON DTO nullable numbers'],
        how: {
          intro: 'Compare wrapper IDs safely with `Objects.equals(...)`:',
          file: 'WrapperSafety.java',
          lang: 'java',
          code: `import java.util.Objects;

public class WrapperSafety {
  public static boolean sameOrder(Long a, Long b) {
    return Objects.equals(a, b); // Null-safe & works above 127!
  }
  public static int parseSafe(String s) {
    return Integer.parseInt(s.trim());
  }
}`
        },
        conditions: {
          useWhen: ['Primitives (`int`, `long`) for non-null hot math; Wrappers (`Long`, `Integer`) when `null` is meaningful (e.g., unsaved DB ID)'],
          avoidWhen: ['Avoid autoboxing inside million-row loops (allocates millions of wrapper objects)'],
          alternatives: 'Primitive streams (`IntStream`, `LongStream`) avoid boxing overhead.'
        }
      },
      practice: {
        task: 'Predict the output of `Integer a = 127, b = 127; Integer c = 128, d = 128; System.out.println((a == b) + "," + (c == d));`',
        solution: 'Prints `true,false` — proving why you must always use `.equals()` or `Objects.equals()`!'
      },
      projectLink: { stage: 2, text: 'Stage 2 compares JPA `Long` IDs safely with `Objects.equals`.' },
      quiz: {
        question: 'What happens at runtime if you write `Integer n = null; int x = n;`?',
        options: [
          'Java throws `NullPointerException` during auto-unboxing (`n.intValue()`).',
          'Java silently sets `x = 0`.',
          'It fails to compile.'
        ],
        correctIndex: 0,
        explanation: 'Auto-unboxing calls `.intValue()` on the reference, throwing NPE when null.'
      }
    },
    {
      id: 'java-regex-scanner-math',
      title: 'Regex (Pattern/Matcher), Math & Scanner Input',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Validate SKUs, emails, and coupon codes cleanly with precompiled `Pattern` regexes, safe `Math` helpers, and interactive CLI `Scanner` input.',
      animation: {
        mode: 'pipeline',
        title: 'Compile Regex Once -> Reuse Thread-Safe Matcher',
        steps: [
          {
            nodes: [
              { id: 'p1', label: 'Pattern.compile()', sub: 'static final Once' },
              { id: 'p2', label: 'Matcher(input)', sub: 'Per Request' },
              { id: 'p3', label: 'matches() / find()', sub: 'Fast Validate' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 2, label: 'Reuse Pattern!' },
            caption: 'Step 1 — Precompile regexes once as `static final Pattern` so every HTTP request avoids rebuilding the state machine.'
          }
        ]
      },
      pillars: {
        importance: 'Validation bugs and catastrophic regex backtracking (ReDoS) can freeze a server CPU thread for minutes on one malicious input.',
        why: 'Separating regex compilation (`Pattern`) from matching (`Matcher`) keeps request validation fast and readable.',
        where: ['SKU/coupon validation, log parsing, Bean Validation `@Pattern`, CLI menus'],
        how: {
          intro: 'Validate ShopStream SKU format (`ABC-1234`) safely with precompiled `Pattern`:',
          file: 'SkuValidator.java',
          lang: 'java',
          code: `import java.util.regex.Pattern;

public class SkuValidator {
  private static final Pattern SKU_PATTERN = Pattern.compile("^[A-Z]{2,4}-\\d{3,6}$");

  public static boolean isValid(String sku) {
    return sku != null && SKU_PATTERN.matcher(sku).matches();
  }
}`
        },
        conditions: {
          useWhen: ['Simple bounded patterns (SKUs, postal codes, slugs) with length limits checked first'],
          avoidWhen: ['Avoid nested quantifier regexes like `(a+)+$` on untrusted user input (ReDoS CPU hang!)'],
          alternatives: 'Jakarta Bean Validation `@Email` / `@Pattern` on REST DTO records.'
        }
      },
      practice: {
        task: 'Write a regex validating coupon codes starting with `SAVE` followed by 2 digits between `10` and `99` (e.g., `SAVE25`).',
        solution: '`^SAVE[1-9][0-9]$` — test against `SAVE05` (false) and `SAVE25` (true).'
      },
      projectLink: { stage: 1, text: 'Stage 1 validates CLI SKU input before adding items to cart.' },
      quiz: {
        question: 'Why should `Pattern.compile(...)` usually be stored in a `static final` field instead of inside a hot method?',
        options: [
          'Compiling a regex builds an internal automaton; reusing the thread-safe `Pattern` avoids repeating that cost per call.',
          'Java forbids creating more than 5 Patterns inside a method.',
          'Patterns only match lowercase text otherwise.'
        ],
        correctIndex: 0,
        explanation: '`Pattern` is immutable and thread-safe; only create a lightweight `Matcher` per input.'
      }
    },
    {
      id: 'java-comparable-comparator',
      title: 'Comparable vs Comparator & Iterator Fail-Fast',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Sort domain objects cleanly with natural order (`Comparable`) vs flexible external rules (`Comparator`), and avoid `ConcurrentModificationException`.',
      animation: {
        mode: 'pipeline',
        title: 'Chaining Multi-Field Comparators Declaratively',
        steps: [
          {
            nodes: [
              { id: 'c1', label: 'comparing(status)', sub: 'Primary Key' },
              { id: 'c2', label: 'thenComparing(price)', sub: 'Tie Breaker' },
              { id: 'c3', label: 'reversed()', sub: 'Highest First' }
            ],
            activeIndex: 1,
            packet: { from: 0, to: 2, label: 'Clean Sort Order' },
            caption: 'Step 1 — Compose readable multi-column sorts without fragile nested `if/else` return `-1/0/1` boilerplate.'
          }
        ]
      },
      pillars: {
        importance: 'Every leaderboard, search result, and report needs deterministic multi-field sorting and safe deletion while iterating.',
        why: 'Removing from an `ArrayList` inside a `for-each` loop throws `ConcurrentModificationException` (fail-fast iterator).',
        where: ['Sorting product listings by rating + price, removing expired items safely with `removeIf`'],
        how: {
          intro: 'Sort by category then descending price, and remove items safely using `removeIf`:',
          file: 'CatalogSorter.java',
          lang: 'java',
          code: `import java.util.*;

public class CatalogSorter {
  record Item(String category, int priceCents, boolean active) {}

  public List<Item> sortAndFilter(List<Item> items) {
    items.removeIf(item -> !item.active()); // Safe — NO ConcurrentModificationException!
    items.sort(Comparator.comparing(Item::category)
      .thenComparing(Comparator.comparingInt(Item::priceCents).reversed()));
    return items;
  }
}`
        },
        conditions: {
          useWhen: [
            '`Comparable`: one obvious natural order (dates, version numbers)',
            '`Comparator`: multiple alternate sorts (price low->high, newest, rating)'
          ],
          avoidWhen: ['Never return `a - b` in comparators for arbitrary `int` values — it can overflow! Use `Integer.compare(a, b)`'],
          alternatives: 'CopyOnWriteArrayList for read-heavy listener lists needing fail-safe iteration.'
        }
      },
      practice: {
        task: 'Remove all cancelled orders from a mutable `List<Order>` safely without triggering `ConcurrentModificationException`.',
        solution: 'Use `orders.removeIf(o -> o.status() == CANCELLED);` or `Iterator.remove()`.'
      },
      projectLink: { stage: 2, text: 'Apply safe multi-field sorting on ShopStream catalog endpoints.' },
      quiz: {
        question: 'Why should you use `Integer.compare(a, b)` instead of `return a - b;` inside a Comparator?',
        options: [
          '`a - b` can overflow 32-bit signed integers (e.g., negative minus large positive), inverting the sort order.',
          '`a - b` does not compile in Java 21.',
          '`Integer.compare` runs on the GPU.'
        ],
        correctIndex: 0,
        explanation: 'Using `Integer.compare` guarantees correct antisymmetric ordering for all integer values.'
      }
    }
  ],
  dsa: [
    {
      id: 'dsa-asymptotic-complexity',
      title: 'Time & Space Complexity (Big-O, Ω, Θ)',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Build instant intuition comparing O(1), O(log n), O(n), O(n log n), O(n²), and O(2ⁿ) so you spot slow algorithms before writing them.',
      animation: {
        mode: 'array',
        title: 'Operations Needed When Input Size n = 1,000,000',
        steps: [
          {
            values: ['O(1): 1', 'O(log n): 20', 'O(n): 1M', 'O(n²): 1T'],
            window: [0, 1],
            label: 'Fast Scaling Zone',
            best: 'Aim ≤ O(n log n)',
            caption: 'Step 1 — Big-O ignores small constants and measures growth rate. At n=1M, O(n²) takes hours while O(n log n) finishes in milliseconds.'
          }
        ]
      },
      pillars: {
        importance: 'Every coding interview AND real-world performance review asks: "How does this behave at 100× traffic?"',
        why: 'Wall-clock timing depends on CPU speed; asymptotic complexity describes growth cleanly across all hardware.',
        where: ['Choosing HashMap O(1) vs List.contains() O(n), spotting hidden nested loops in Streams'],
        how: {
          intro: 'Notice the subtle O(n²) trap hiding inside clean-looking Java code:',
          file: 'ComplexityTrap.java',
          lang: 'java',
          code: `// BAD: O(n * m) — list.contains() scans linearly every iteration!
// listA.stream().filter(listB::contains).toList();

// GOOD: O(n + m) — convert listB to HashSet once!
Set<String> setB = new HashSet<>(listB);
List<String> common = listA.stream().filter(setB::contains).toList();`
        },
        conditions: {
          useWhen: ['Check worst-case (Big-O) for backend APIs protecting against malicious inputs'],
          avoidWhen: ['For tiny constant n (<20), simple readable code often beats complex asymptotic tricks'],
          alternatives: 'Always account for Space Complexity too (recursion stack, extra HashMaps).'
        }
      },
      practice: {
        task: 'Analyze the time & space complexity of checking duplicates with (a) nested loops, (b) sorting first, (c) HashSet.',
        solution: '(a) O(n²) / O(1), (b) O(n log n) / O(1–n), (c) O(n) / O(n).'
      },
      projectLink: { stage: 1, text: 'Stage 1 replaces linear SKU scans with O(1) HashMap lookup.' },
      quiz: {
        question: 'If `listA` has 100,000 items and `listB` has 100,000 items, what is the complexity of calling `listB.contains(x)` for every `x` in `listA`?',
        options: ['O(n * m) — ~10 billion operations! Convert `listB` to a `HashSet` for O(n + m).', 'O(1)', 'O(log n)'],
        correctIndex: 0,
        explanation: 'Hidden linear scans inside loops are one of the most common accidental O(n²) bugs in backend code.'
      }
    },
    {
      id: 'dsa-sorting-algorithms',
      title: 'Classic Sorting: Insertion, Merge & Quick Sort',
      level: 'Beginner',
      duration: '13 min',
      summary: 'Compare stable Divide-and-Conquer Merge Sort (guaranteed O(n log n)), in-place Quick Sort, and why Java uses hybrid TimSort for objects.',
      animation: {
        mode: 'pipeline',
        title: 'Merge Sort Divide-and-Conquer Strategy',
        steps: [
          {
            nodes: [
              { id: 's1', label: '[8, 3, 5, 2]', sub: 'Split Half' },
              { id: 's2', label: '[8, 3] | [5, 2]', sub: 'Recurse' },
              { id: 's3', label: '[3, 8] | [2, 5]', sub: 'Sorted Halves' },
              { id: 's4', label: '[2, 3, 5, 8]', sub: 'Linear Merge' }
            ],
            activeIndex: 3,
            packet: { from: 2, to: 3, label: 'Merge O(n)' },
            caption: 'Step 1 — Recursively split in O(log n) levels and merge sorted halves linearly for guaranteed O(n log n) worst-case time.'
          }
        ]
      },
      pillars: {
        importance: 'Sorting unlocks Binary Search, Interval Merging, Deduplication, and TimSort stability guarantees.',
        why: 'Quadratic sorts (Bubble/Selection/Insertion) stall on large data, though Insertion Sort is blazing fast for tiny/almost-sorted arrays.',
        where: ['Java `Arrays.sort` (Dual-Pivot QuickSort for primitives, TimSort for objects), external DB disk sorts'],
        how: {
          intro: 'Core Merge step combining two sorted halves stably (`<=` preserves equal-key order!):',
          file: 'MergeStep.java',
          lang: 'java',
          code: `void merge(int[] arr, int l, int m, int r, int[] tmp) {
  int i = l, j = m + 1, k = l;
  while (i <= m && j <= r) {
    tmp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++]; // <= keeps sort STABLE
  }
  while (i <= m) tmp[k++] = arr[i++];
  while (j <= r) tmp[k++] = arr[j++];
  System.arraycopy(tmp, l, arr, l, r - l + 1);
}`
        },
        conditions: {
          useWhen: [
            'Merge Sort / TimSort: when stability matters or worst-case O(n log n) is required',
            'Quick Sort: fast cache-friendly in-place primitive sorting'
          ],
          avoidWhen: ['In production, always call `Arrays.sort` / `List.sort` instead of hand-rolling Bubble Sort!'],
          alternatives: 'Counting / Radix Sort in O(n) for small bounded integer keys.'
        }
      },
      practice: {
        task: 'Explain what "stable sort" means when sorting orders first by `price` then by `date`.',
        solution: 'Equal-key records retain their original relative order, so sorting by `price` after `date` preserves date order on ties.'
      },
      projectLink: { stage: 2, text: 'Understand why SQL `ORDER BY` prefers indexed scans over in-memory sort.' },
      quiz: {
        question: 'Which sorting algorithm guarantees O(n log n) worst-case time AND stability for objects?',
        options: ['Merge Sort (and hybrid TimSort)', 'Bubble Sort', 'Selection Sort'],
        correctIndex: 0,
        explanation: 'Merge Sort always splits evenly and merges stably, avoiding QuickSort’s O(n²) pivot worst case.'
      }
    },
    {
      id: 'dsa-hashing-collisions',
      title: 'Hashing: Chaining, Linear Probing & Load Factor',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Compare separate chaining vs open addressing (linear probing) and see why resizing at load factor 0.75 preserves O(1) average speed.',
      animation: {
        mode: 'buckets',
        title: 'Load Factor Threshold Triggers Rehash (Table 2×)',
        steps: [
          {
            caption: 'Step 1 — When entries exceed capacity × 0.75, collisions rise sharply. HashMap doubles the bucket array and re-indexes keys.',
            buckets: [
              { idx: 0, items: ['K1', 'K8'] },
              { idx: 1, items: ['K3'] },
              { idx: 2, items: ['K4', 'K9'] }
            ],
            incoming: 'load > 0.75 -> Resize 2×',
            highlightIdx: 0
          }
        ]
      },
      pillars: {
        importance: 'Explains real memory sizing (`new HashMap<>(expectedSize)`) to avoid repeated costly rehashing during bulk loads.',
        why: 'Good hash functions spread keys uniformly; open addressing improves CPU cache locality while chaining handles high load gracefully.',
        where: ['Java `HashMap` (chaining), Python `dict` / Rust `HashMap` (open addressing), consistent hashing rings'],
        how: {
          intro: 'Pre-size HashMaps when loading a known count of rows:',
          file: 'PreSizedMap.java',
          lang: 'java',
          code: `int expected = 10_000;
// Formula avoids repeated resizing at 0.75 load factor:
Map<String, String> cache = HashMap.newHashMap(expected); // Java 19+ helper!`
        },
        conditions: {
          useWhen: ['Use `HashMap.newHashMap(expected)` whenever approximate item count is known up front'],
          avoidWhen: ['Poor hash functions returning constant `1` collapse lookup from O(1) to O(n)'],
          alternatives: 'Consistent Hashing when distributing cache keys across multiple Redis servers.'
        }
      },
      practice: {
        task: 'Verify how many resizes happen when inserting 100 items into default capacity 16 vs `HashMap.newHashMap(100)`.',
        solution: 'Default 16 resizes at 12 → 24 → 48 → 96 (4 full rehashes!). Pre-sizing does ZERO rehashes.'
      },
      projectLink: { stage: 1, text: 'Apply pre-sized maps when loading product catalog snapshots.' },
      quiz: {
        question: 'What happens in Java `HashMap` when entry count crosses `capacity × 0.75` (default load factor)?',
        options: [
          'It doubles the bucket array and rehashes existing entries to keep chains short and lookups near O(1).',
          'It throws OutOfMemoryError.',
          'It deletes the oldest 25% of keys.'
        ],
        correctIndex: 0,
        explanation: 'Amortized resizing maintains constant-time average operations even as maps grow.'
      }
    },
    {
      id: 'dsa-tree-traversals',
      title: 'Binary Tree Traversals: In, Pre, Post & Level Order',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'See the exact visit order of Inorder (sorted BST!), Preorder (serialize/copy), Postorder (delete children first), and Level-Order (BFS).',
      animation: {
        mode: 'tree',
        title: 'Inorder Traversal (Left -> Root -> Right) Yields Sorted Output',
        steps: [
          { active: ['20'], visited: ['50', '30'], caption: 'Step 1 — Go deep Left first: visit 20.' },
          { active: ['30'], visited: ['50', '20'], caption: 'Step 2 — Visit parent 30, then right child 40 (20, 30, 40).' },
          { active: ['50'], visited: ['20', '30', '40'], caption: 'Step 3 — Visit root 50, then right subtree -> 20, 30, 40, 50, 60, 65, 70, 80!' }
        ]
      },
      pillars: {
        importance: 'Almost every tree coding question is simply one of these 4 traversals with a small twist.',
        why: 'Each traversal matches a specific real-world operation: sorting, cloning, bottom-up cleanup, or shortest depth.',
        where: ['Expression compilers (Postorder), DOM/AST cloning (Preorder), BST sorted export (Inorder), org charts (Level-order)'],
        how: {
          intro: 'Three lines distinguish Preorder, Inorder, and Postorder:',
          file: 'TreeTraversals.java',
          lang: 'java',
          code: `void inorder(Node n, List<Integer> out) {
  if (n == null) return;
  inorder(n.left, out);
  out.add(n.val);        // Root position decides Pre / In / Post!
  inorder(n.right, out);
}`
        },
        conditions: {
          useWhen: [
            'Inorder on BST -> sorted output',
            'Postorder -> bottom-up height, deleting directories/subtrees',
            'Level-order (Queue) -> min depth / row-by-row output'
          ],
          avoidWhen: ['Very skewed deep trees can overflow call stack recursively — use explicit stack if unbounded'],
          alternatives: 'Morris Traversal for O(1) space Inorder (rarely needed outside interviews).'
        }
      },
      practice: {
        task: 'Write a Level-Order traversal returning `List<List<Integer>>` grouped per tree row using `ArrayDeque`.',
        solution: 'Capture `int size = queue.size();` before the inner loop so each iteration reads exactly one level.'
      },
      projectLink: { stage: 2, text: 'Traverse nested product category trees cleanly for storefront navigation.' },
      quiz: {
        question: 'Which traversal of a valid Binary Search Tree (BST) prints node values in ascending sorted order?',
        options: ['Inorder (Left -> Root -> Right)', 'Preorder', 'Postorder'],
        correctIndex: 0,
        explanation: 'Every left subtree holds smaller keys and every right subtree holds larger keys, so Inorder emits keys sorted.'
      }
    },
    {
      id: 'dsa-toposort-cycles',
      title: 'Topological Sort (Kahn’s) & Cycle Detection',
      level: 'Intermediate',
      duration: '12 min',
      summary: 'Order dependent tasks (Maven builds, CI/CD DAGs, Spring bean wiring) using Kahn’s BFS algorithm — and immediately detect circular dependencies.',
      animation: {
        mode: 'pipeline',
        title: 'Kahn’s Topological Sort Resolving Build Dependencies',
        steps: [
          {
            nodes: [
              { id: 't1', label: 'model (in=0)', sub: 'Build First' },
              { id: 't2', label: 'repo (in=1->0)', sub: 'Build Second' },
              { id: 't3', label: 'service (in=1->0)', sub: 'Build Third' },
              { id: 't4', label: 'api (in=1->0)', sub: 'Build Last' }
            ],
            activeIndex: 0,
            packet: { from: 0, to: 3, label: '0 Cycles Found' },
            caption: 'Step 1 — Enqueue nodes with indegree `0`. Pop each, decrement neighbor indegrees, and repeat. If fewer than N nodes pop -> CYCLE detected!'
          }
        ]
      },
      pillars: {
        importance: 'Build tools (Maven/Gradle), task orchestrators (Airflow), and Spring DI ALL run topological sorting internally.',
        why: 'If A depends on B and B depends on A, no valid execution order exists — cycle detection fails fast with a clear error.',
        where: ['Spring Bean creation order, CI/CD pipeline stages, spreadsheet formula recalculation'],
        how: {
          intro: 'Kahn’s BFS topological order + cycle check:',
          file: 'TopoSort.java',
          lang: 'java',
          code: `public List<Integer> order(int n, List<List<Integer>> adj, int[] indeg) {
  Queue<Integer> q = new ArrayDeque<>();
  for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
  var out = new ArrayList<Integer>();
  while (!q.isEmpty()) {
    int u = q.poll();
    out.add(u);
    for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
  }
  return out.size() == n ? out : List.of(); // Empty means cycle exists!
}`
        },
        conditions: {
          useWhen: ['Any Directed Acyclic Graph (DAG): scheduling prerequisites, detecting circular imports'],
          avoidWhen: ['Graphs with cycles have no topological order'],
          alternatives: 'DFS 3-color cycle detection (WHITE / GRAY / BLACK).'
        }
      },
      practice: {
        task: 'Solve Course Schedule: given `prerequisites` pairs, return whether all courses can finish without a circular dependency.',
        solution: 'Run Kahn’s algorithm and return `out.size() == numCourses`.'
      },
      projectLink: { stage: 6, text: 'Understand how Jenkins DAG stages and Maven multi-module builds execute in order.' },
      quiz: {
        question: 'In Kahn’s algorithm, how do you know the directed graph contains a cycle?',
        options: [
          'The queue becomes empty before all N nodes are added to the output list.',
          'The first node has indegree 0.',
          'There are more than 10 edges.'
        ],
        correctIndex: 0,
        explanation: 'Nodes trapped in a cycle never drop to indegree 0, so they are never enqueued.'
      }
    },
    {
      id: 'dsa-kmp-segment-tree',
      title: 'KMP String Search, Fenwick & Segment Trees',
      level: 'Advanced',
      duration: '14 min',
      summary: 'Level up on advanced GfG staples: O(n+m) substring search with KMP and O(log n) dynamic range queries + updates with Fenwick/Segment Trees.',
      animation: {
        mode: 'array',
        title: 'Fenwick / Segment Tree: Fast Range Sum WITH Live Updates',
        steps: [
          {
            values: ['[0..3]=18', '[0..1]=8', '[2..3]=10', 'update +5'],
            window: [1, 2],
            label: 'Update idx 2 -> +5',
            best: 'Both update & query O(log n)',
            caption: 'Step 1 — Plain Prefix Sums take O(n) to update; Segment & Fenwick Trees support BOTH point updates and range sums in O(log n)!'
          }
        ]
      },
      pillars: {
        importance: 'Classic advanced competitive/system-design tools for dynamic mutable range metrics and linear-time text search.',
        why: 'Naive string search backtracks to O(n·m); KMP uses LPS prefix-suffix jumps to stay strictly O(n+m).',
        where: ['Real-time mutable leaderboards, stock OHLC range min/max, log keyword scanners'],
        how: {
          intro: 'Compact Fenwick Tree (Binary Indexed Tree) in just 10 lines of Java:',
          file: 'FenwickTree.java',
          lang: 'java',
          code: `public class FenwickTree {
  private final int[] bit;
  public FenwickTree(int n) { bit = new int[n + 1]; }
  public void add(int i, int delta) {
    for (; i < bit.length; i += i & -i) bit[i] += delta;
  }
  public int sum(int i) {
    int s = 0;
    for (; i > 0; i -= i & -i) s += bit[i];
    return s;
  }
}`
        },
        conditions: {
          useWhen: ['Dynamic array with frequent BOTH updates AND range sum/min/max queries'],
          avoidWhen: ['If the array never mutates, stick to a simple Prefix Sum array (O(1) query!)'],
          alternatives: 'Aho-Corasick for searching thousands of keywords simultaneously.'
        }
      },
      practice: {
        task: 'Compute `rangeSum(l, r)` using `FenwickTree`’s `sum()` method.',
        solution: '`return sum(r) - sum(l - 1);` — 1-indexed prefix subtraction in O(log n)!'
      },
      projectLink: { stage: 6, text: 'Connect range-query intuition to time-series metric buckets in Prometheus.' },
      quiz: {
        question: 'When is a Fenwick or Segment Tree better than a plain Prefix Sum array?',
        options: [
          'When elements update frequently between range-sum queries.',
          'When the array is strictly read-only.',
          'When sorting strings alphabetically.'
        ],
        correctIndex: 0,
        explanation: 'Plain Prefix Sums cost O(n) per update, whereas Fenwick/Segment Trees update and query both in O(log n).'
      }
    }
  ],
  database: [
    {
      id: 'db-sql-crud-basics',
      title: 'SQL CRUD Basics: CREATE, INSERT, SELECT, UPDATE, DELETE',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Master the foundational W3Schools SQL commands cleanly — always pairing `UPDATE` and `DELETE` with an explicit `WHERE` clause!',
      animation: {
        mode: 'pipeline',
        title: 'Safe CRUD Lifecycle on a Relational Table',
        steps: [
          {
            nodes: [
              { id: 'c', label: 'INSERT', sub: 'Create Row' },
              { id: 'r', label: 'SELECT', sub: 'Read + Filter' },
              { id: 'u', label: 'UPDATE ... WHERE', sub: 'Modify Targeted' },
              { id: 'd', label: 'DELETE ... WHERE', sub: 'Remove Targeted' }
            ],
            activeIndex: 2,
            packet: { from: 1, to: 2, label: 'Test SELECT First!' },
            caption: 'Step 1 — Always run `SELECT` with the exact same `WHERE` clause before executing `UPDATE` or `DELETE` on live data.'
          }
        ]
      },
      pillars: {
        importance: 'One missing `WHERE` clause on `DELETE FROM orders;` wipes an entire table in milliseconds.',
        why: 'Declarative SQL lets you state *what* rows you want while the DB engine chooses the fastest execution plan.',
        where: ['Every relational database (PostgreSQL, MySQL, Oracle, SQL Server, SQLite)'],
        how: {
          intro: 'Core CRUD statements with parameterized placeholders (`?`) — never string concatenation:',
          file: 'crud_basics.sql',
          lang: 'sql',
          code: `INSERT INTO products (sku, name, price_cents, stock)
VALUES ('BK-101', 'Core Java Guide', 2900, 50);

SELECT DISTINCT name, price_cents FROM products
WHERE price_cents <= 5000 ORDER BY price_cents ASC LIMIT 10;

UPDATE products SET stock = stock - 1 WHERE sku = 'BK-101' AND stock > 0;
DELETE FROM products WHERE sku = 'BK-101';`
        },
        conditions: {
          useWhen: ['Always wrap manual prod `UPDATE`/`DELETE` in `BEGIN; ... -- check rows -- COMMIT;`'],
          avoidWhen: ['Never interpolate user strings into SQL — always use PreparedStatements/JPA parameters (blocks SQL injection)'],
          alternatives: 'Soft deletes (`deleted_at TIMESTAMPTZ`) for records needing audit history.'
        }
      },
      practice: {
        task: 'Write a parameterized `UPDATE` increasing prices by 10% ONLY for category `BOOKS` using `RETURNING sku, price_cents;`.',
        solution: '`UPDATE products SET price_cents = ROUND(price_cents * 1.10) WHERE category = ? RETURNING sku, price_cents;`'
      },
      projectLink: { stage: 2, text: 'Stage 2 executes these exact parameterized CRUD operations via Spring Data JPA.' },
      quiz: {
        question: 'What happens if you run `DELETE FROM orders;` without a `WHERE` clause?',
        options: ['Every single row in the `orders` table is deleted.', 'SQL refuses to delete more than 1 row.', 'Only cancelled orders are removed.'],
        correctIndex: 0,
        explanation: 'Always specify `WHERE` and verify affected rows inside a transaction on production databases.'
      }
    },
    {
      id: 'db-sql-joins-visualized',
      title: 'SQL Joins: INNER, LEFT, RIGHT, FULL & CROSS',
      level: 'Beginner',
      duration: '11 min',
      summary: 'Visualize exactly which rows survive each SQL JOIN type so you stop dropping customers who have zero orders or duplicating counts.',
      animation: {
        mode: 'compare',
        title: 'INNER JOIN (Matches Only) vs LEFT JOIN (All Left Rows)',
        steps: [
          {
            leftTitle: 'INNER JOIN',
            leftItems: ['Keeps ONLY matching users & orders', 'Users with 0 orders disappear', 'Best for paid-orders lists'],
            rightTitle: 'LEFT JOIN',
            rightItems: ['Keeps ALL users from left table', 'Unmatched order cols = NULL', 'Best for "users with 0 orders"'],
            activeSide: 'both',
            metric: 'Check 1:N join row multiplication before SUM()',
            caption: 'Step 1 — Use `LEFT JOIN ... WHERE o.id IS NULL` to find customers who signed up but never placed an order.'
          }
        ]
      },
      pillars: {
        importance: 'Wrong JOIN type silently drops real customers from reports or multiplies revenue totals during 1:N joins.',
        why: 'Normalized tables split entities cleanly; JOINs reassemble them accurately at query time.',
        where: ['Order history + customer profiles, inventory dashboards, anti-joins (`IS NULL`)'],
        how: {
          intro: 'Find customers who have NEVER placed an order using `LEFT JOIN`:',
          file: 'joins_guide.sql',
          lang: 'sql',
          code: `SELECT u.id, u.email
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;`
        },
        conditions: {
          useWhen: ['`INNER` for required relations; `LEFT` for optional relations or missing-match reports'],
          avoidWhen: ['Avoid accidental `CROSS JOIN` (Cartesian product: 10k × 10k = 100M rows!)'],
          alternatives: '`NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)` often reads even clearer.'
        }
      },
      practice: {
        task: 'Spot why `LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = \'PAID\'` accidentally turns into an `INNER JOIN`!',
        solution: 'Filtering `o.status` in `WHERE` removes `NULL` rows! Move `AND o.status = \'PAID\'` into the `ON` clause.'
      },
      projectLink: { stage: 2, text: 'Use `LEFT JOIN FETCH` in Stage 2 to load orders even when optional collections are empty.' },
      quiz: {
        question: 'Which JOIN keeps EVERY customer from `users`, showing `NULL` order columns for customers with zero orders?',
        options: ['LEFT JOIN orders ON ...', 'INNER JOIN orders ON ...', 'CROSS JOIN orders'],
        correctIndex: 0,
        explanation: 'LEFT JOIN preserves all rows from the left table regardless of matches on the right.'
      }
    },
    {
      id: 'db-union-case-coalesce',
      title: 'UNION, CASE WHEN, COALESCE & NULL Safety',
      level: 'Beginner',
      duration: '10 min',
      summary: 'Handle tricky SQL `NULL` logic (`IS NULL`, not `= NULL`!), safe fallbacks with `COALESCE`, conditional buckets via `CASE`, and `UNION` vs `UNION ALL`.',
      animation: {
        mode: 'compare',
        title: 'UNION (Deduplicates & Sorts) vs UNION ALL (Fast Append)',
        steps: [
          {
            leftTitle: 'UNION',
            leftItems: ['Removes duplicate rows', 'Extra sort/hash overhead', 'Use only when dedup needed'],
            rightTitle: 'UNION ALL',
            rightItems: ['Appends both result sets fast', 'Zero deduplication cost', 'Default faster choice'],
            activeSide: 'right',
            metric: 'In SQL: NULL = NULL evaluates to UNKNOWN (false)',
            caption: 'Step 1 — Always test nulls with `IS NULL` / `IS NOT NULL` and default to `UNION ALL` unless duplicates must be removed.'
          }
        ]
      },
      pillars: {
        importance: 'SQL three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`) catches almost every beginner with `WHERE col != \'X\'` silently skipping `NULL` rows.',
        why: '`COALESCE` and `CASE` let you return clean fallback labels and pivot summaries directly in one SQL pass.',
        where: ['Default display names, conditional counts (`COUNT(*) FILTER (WHERE ...)`), merging active + archived tables'],
        how: {
          intro: 'Conditional bucketing + safe null fallback in PostgreSQL:',
          file: 'case_coalesce.sql',
          lang: 'sql',
          code: `SELECT
  id,
  COALESCE(coupon_code, 'NONE') AS coupon,
  CASE
    WHEN total_cents >= 10000 THEN 'HIGH'
    WHEN total_cents >= 3000  THEN 'MEDIUM'
    ELSE 'SMALL'
  END AS order_tier
FROM orders;`
        },
        conditions: {
          useWhen: ['`COALESCE(a, b)` for defaults; `UNION ALL` for combining disjoint query results'],
          avoidWhen: ['Never write `WHERE coupon_code = NULL` (always returns 0 rows!) — use `IS NULL`'],
          alternatives: 'PostgreSQL `COUNT(*) FILTER (WHERE status = \'PAID\')` for ultra-clean conditional counts.'
        }
      },
      practice: {
        task: 'Rewrite `SELECT COUNT(*) FROM orders WHERE coupon_code != \'VIP\';` so rows with `NULL` coupon_code are INCLUDED.',
        solution: '`WHERE coupon_code IS DISTINCT FROM \'VIP\'` (PostgreSQL) or `WHERE coupon_code IS NULL OR coupon_code != \'VIP\'`.'
      },
      projectLink: { stage: 2, text: 'Build clean nullable-safe SQL reports inside ShopStream.' },
      quiz: {
        question: 'In standard SQL, what does `WHERE discount_code = NULL` return?',
        options: ['Zero rows — because `= NULL` evaluates to UNKNOWN. Always use `IS NULL`.', 'All rows with empty strings.', 'All rows with zero discounts.'],
        correctIndex: 0,
        explanation: 'Use `IS NULL` or `IS NOT NULL` for null comparisons in SQL.'
      }
    },
    {
      id: 'db-views-triggers-procs',
      title: 'Views, Materialized Views, Triggers & Stored Procedures',
      level: 'Intermediate',
      duration: '11 min',
      summary: 'Know when database Views and Materialized Views shine — and why modern teams keep business logic in Java rather than sprawling stored procedures.',
      animation: {
        mode: 'compare',
        title: 'Regular View (Runs Live) vs Materialized View (Cached Snapshot)',
        steps: [
          {
            leftTitle: 'Regular VIEW',
            leftItems: ['Zero extra storage', 'Re-runs query on every SELECT', 'Always 100% live'],
            rightTitle: 'MATERIALIZED VIEW',
            rightItems: ['Stores result physically on disk', 'Instant dashboard reads', 'Needs REFRESH CONCURRENTLY'],
            activeSide: 'both',
            metric: 'Keep complex business rules in versioned Java code',
            caption: 'Step 1 — Use Materialized Views to cache heavy BI aggregates, and keep triggers tiny (like `updated_at = now()`).'
          }
        ]
      },
      pillars: {
        importance: 'Hidden triggers silently mutate rows or fire slow cascades that baffle backend engineers debugging Java services.',
        why: 'Views simplify repetitive reporting queries; keeping core rules in Java gives unit tests, Git PRs, and easy debugging.',
        where: ['Auto-updating `updated_at` timestamp triggers, BI Materialized Views, read-only reporting views'],
        how: {
          intro: 'Refresh a dashboard Materialized View without blocking live readers:',
          file: 'mat_view.sql',
          lang: 'sql',
          code: `CREATE MATERIALIZED VIEW mv_daily_revenue AS
SELECT DATE_TRUNC('day', created_at) AS day, SUM(total_cents) AS revenue_cents
FROM orders WHERE status = 'PAID' GROUP BY 1;

CREATE UNIQUE INDEX ON mv_daily_revenue (day);
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_revenue;`
        },
        conditions: {
          useWhen: ['Lightweight `updated_at` triggers; Materialized Views for heavy non-real-time reports'],
          avoidWhen: ['Avoid hiding critical billing/inventory rules inside PL/pgSQL triggers — hard to test and version'],
          alternatives: 'Application service layer + scheduled jobs or Kafka read-model projections.'
        }
      },
      practice: {
        task: 'Identify the prerequisite index required for `REFRESH MATERIALIZED VIEW CONCURRENTLY` to work in PostgreSQL.',
        solution: 'At least one `UNIQUE` index on columns with no nulls covering every row.'
      },
      projectLink: { stage: 2, text: 'Expose clean read-only dashboard summaries via a Materialized View.' },
      quiz: {
        question: 'Why do most Spring Boot microservice teams avoid putting heavy business logic inside database triggers or stored procedures?',
        options: [
          'They are harder to unit-test, debug, observe, and scale compared to version-controlled Java services.',
          'PostgreSQL does not support transactions.',
          'Triggers delete primary keys automatically.'
        ],
        correctIndex: 0,
        explanation: 'Keep the database focused on integrity, indexing, and fast data access; keep business workflows in Java.'
      }
    }
  ]
};
