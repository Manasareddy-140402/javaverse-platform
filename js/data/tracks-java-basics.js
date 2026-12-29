// Complete Core Java — Separate Deeply Explained Basic Chapters (+11 topics)
// Every chapter includes multi-step animation, expected console output, syntax table, step-by-step walkthrough, and common mistakes.

export const JAVA_COMPLETE_BASICS = [
  {
    id: 'java-hello-structure',
    title: 'Java Syntax, main() Method & Hello World Walkthrough',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Learn every single keyword in your very first Java program (`public`, `class`, `static`, `void`, `main`, `String[] args`, `System.out.println`) line by line.',
    animation: {
      mode: 'pipeline',
      title: 'How the JVM Finds and Runs main()',
      steps: [
        {
          nodes: [
            { id: 'f', label: 'HelloWorld.java', sub: 'Filename = Class' },
            { id: 'c', label: 'javac', sub: 'Checks Syntax' },
            { id: 'm', label: 'JVM Looks Up', sub: 'main(String[])' },
            { id: 'o', label: 'Console Output', sub: 'Hello, Java!' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Save .java' },
          caption: 'Step 1 — In Java, a `public class` name MUST match the filename exactly (case-sensitive): `HelloWorld` lives in `HelloWorld.java`.'
        },
        {
          activeIndex: 1,
          packet: { from: 1, to: 2, label: 'Verify Types' },
          caption: 'Step 2 — `javac HelloWorld.java` catches missing semicolons, mismatched braces, and typos before execution.'
        },
        {
          activeIndex: 2,
          packet: { from: 2, to: 3, label: 'Enter main()' },
          caption: 'Step 3 — JVM calls `main` without creating an object first — that is why `main` must be `static`!'
        },
        {
          activeIndex: 3,
          packet: { from: 3, to: 3, label: 'Print & Exit 0' },
          caption: 'Step 4 — `System.out.println` writes one line to standard output and finishes cleanly with exit code 0.'
        }
      ]
    },
    pillars: {
      importance: 'Every Java application — from a 5-line script to a Spring Boot microservice — starts execution inside `public static void main(String[] args)`.',
      why: 'Understanding each keyword removes the "just memorize this magic line" barrier on day one.',
      where: ['Standalone Java CLI tools, test harnesses, Spring Boot bootstrap classes'],
      how: {
        intro: 'Read each word of a minimal Java program and run it from terminal:',
        file: 'HelloWorld.java',
        lang: 'java',
        code: `// Single-line comment: ignored by the compiler
/* Multi-line comment:
   Class name MUST match filename HelloWorld.java */
public class HelloWorld {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
    System.out.print("Same ");
    System.out.println("line");
  }
}`,
        output: `Hello, Java!
Same line`
      },
      conditions: {
        useWhen: ['Starting any standalone executable Java program or practicing syntax fundamentals'],
        avoidWhen: ['Do not forget `;` at the end of statements or mismatch class name vs file name'],
        alternatives: 'Java 21+ supports compact instance main previews; production repos still use explicit `public class`.'
      }
    },
    deepGuide: {
      steps: [
        '`public` — makes the class and `main` visible so the JVM launcher outside your package can call it.',
        '`class HelloWorld` — Java organizes all code inside classes. Braces `{ ... }` define the class body.',
        '`static` — lets the JVM invoke `main()` directly on the class without calling `new HelloWorld()` first.',
        '`void` — `main` does not return a Java value (programs signal errors via exceptions or `System.exit(code)`).',
        '`String[] args` — holds command-line arguments passed when running `java HelloWorld arg1 arg2`.',
        '`System.out.println(...)` — prints text followed by a newline; `print(...)` stays on the same line.'
      ],
      table: {
        headers: ['Part', 'Meaning', 'Required?'],
        rows: [
          ['public class Name', 'Matches Name.java exactly', 'Yes (for public class)'],
          ['static', 'Callable without creating an object', 'Yes'],
          ['void', 'Returns no value', 'Yes'],
          ['String[] args', 'CLI arguments array', 'Yes'],
          ['; (semicolon)', 'Ends every statement', 'Yes']
        ]
      },
      mistakes: [
        'Naming the file `helloworld.java` while declaring `public class HelloWorld` — fails on Linux/macOS.',
        'Forgetting `static` on `main` — JVM throws `Main method is not static`.',
        'Writing `string[] args` with lowercase `s` — Java is strictly case-sensitive (`String`).'
      ]
    },
    practice: {
      task: 'Modify `HelloWorld.java` to print your name on line 1, your goal role on line 2, and `args.length` (number of CLI arguments passed).',
      solution: 'Use `System.out.println("Args count: " + args.length);` and run `java HelloWorld learn java`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 starts from `Main.java` launching the ShopStream CLI.' },
    quiz: {
      question: 'Why must `main` be declared `static` in a standard Java entry point?',
      options: [
        'So the JVM can invoke `main()` directly without creating an instance of the class first.',
        'To make `System.out.println` run faster.',
        'Because Java forbids non-static methods inside public classes.'
      ],
      correctIndex: 0,
      explanation: 'At program start no object exists yet; `static` attaches `main` to the class itself.'
    }
  },
  {
    id: 'java-variables-types-detail',
    title: 'Variables & All 8 Primitive Data Types',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Complete guide to Java’s 8 primitives (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`), `var` type inference, literals, and default values.',
    animation: {
      mode: 'array',
      title: 'Memory Size of Java Numeric Primitives',
      steps: [
        { values: ['byte: 1B', 'short: 2B', 'int: 4B', 'long: 8B'], window: [2, 3], label: 'Whole Numbers', best: 'Default: int / long', caption: 'Step 1 — Use `int` for normal counts and `long` (with `L` suffix) for large IDs, timestamps, or byte sizes.' },
        { values: ['float: 4B', 'double: 8B', 'char: 2B', 'boolean: 1b'], window: [0, 1], label: 'Decimals & Flags', best: 'Use BigDecimal for $', caption: 'Step 2 — Use `double` for scientific/graphics decimals, `boolean` for true/false flags, and `BigDecimal` for money.' }
      ]
    },
    pillars: {
      importance: 'Choosing the right data type prevents silent integer overflow (`int` caps at ~2.1 billion!) and floating-point money bugs.',
      why: 'Every primitive occupies a fixed, predictable size in memory with zero object-header overhead.',
      where: ['User IDs (`long`), quantities (`int`), feature flags (`boolean`), grades (`char`), scientific metrics (`double`)'],
      how: {
        intro: 'Declare primitives, numeric underscores for readability, and `var` local inference:',
        file: 'DataTypesDemo.java',
        lang: 'java',
        code: `public class DataTypesDemo {
  public static void main(String[] args) {
    byte age = 25;                    // -128 to 127
    int quantity = 1_000_000;         // Underscores improve readability
    long orderId = 9_876_543_210L;    // L suffix REQUIRED above int range!
    float ratio = 0.75f;              // f suffix REQUIRED for float!
    double weightKg = 2.45;           // Default decimal type
    char grade = 'A';                 // Single quotes (Unicode UTF-16)
    boolean paid = true;              // Only true or false (never 1/0!)
    var city = "Bengaluru";           // Compiler infers String

    System.out.println(orderId + " | " + city + " | paid=" + paid);
  }
}`,
        output: `9876543210 | Bengaluru | paid=true`
      },
      conditions: {
        useWhen: ['`int` default whole number, `long` for IDs/epoch ms, `boolean` for flags, `var` when the RHS type is obvious'],
        avoidWhen: ['Never use `int` for phone numbers, ZIP codes, or database IDs exceeding 2 billion — use `String` for phones/ZIPs and `long` for IDs'],
        alternatives: '`BigDecimal` for financial currency calculations.'
      }
    },
    deepGuide: {
      steps: [
        'Local variables inside a method have NO default value — Java forces you to initialize them before reading.',
        'Instance fields on a class DO get defaults: `0` for ints, `0.0` for floats, `false` for boolean, `null` for objects.',
        'Use `_` underscores inside large numbers (`1_000_000`) to prevent counting zeros wrong.',
        '`var` is NOT dynamic typing — once `var x = 10;` is inferred as `int`, assigning `x = "hi"` is a compile error.'
      ],
      table: {
        headers: ['Type', 'Size', 'Example', 'Default (Field)'],
        rows: [
          ['byte / short', '1 / 2 bytes', '127 / 32000', '0'],
          ['int / long', '4 / 8 bytes', '42 / 9000000000L', '0 / 0L'],
          ['float / double', '4 / 8 bytes', '3.14f / 3.14159', '0.0f / 0.0d'],
          ['char', '2 bytes', '\'A\'', '\'\\u0000\''],
          ['boolean', 'logical 1 bit', 'true / false', 'false']
        ]
      },
      mistakes: [
        'Writing `long big = 9876543210;` without trailing `L` — compile error: integer number too large.',
        'Writing `if (1)` expecting C-style truthiness — Java conditions strictly require `boolean`.',
        'Using single quotes for Strings (`\'hello\'`) — single quotes are strictly for one `char`.'
      ]
    },
    practice: {
      task: 'Declare variables for a customer profile (id, name, age, loyaltyScore, isPrime, currencySymbol) and print them formatted cleanly.',
      solution: 'Use `long id`, `String name`, `int age`, `double loyaltyScore`, `boolean isPrime`, `char currencySymbol = \'$\'`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 models SKU quantities, prices, and flags using exact Java types.' },
    quiz: {
      question: 'Which statement about Java’s `var` keyword (Java 10+) is TRUE?',
      options: [
        'It performs compile-time type inference — the variable still has a single fixed static type.',
        'It lets a variable change from `int` to `String` at runtime like JavaScript.',
        'It can be used for method return types.'
      ],
      correctIndex: 0,
      explanation: '`var` only saves repeating obvious local types; Java remains strictly statically typed.'
    }
  },
  {
    id: 'java-operators-complete',
    title: 'Operators: Arithmetic, Logical, Assignment & Ternary',
    level: 'Beginner',
    duration: '11 min',
    summary: 'Master operator precedence, integer division pitfalls (`5 / 2 == 2`!), short-circuit `&&` / `||` null safety, `++i` vs `i++`, and ternary expressions.',
    animation: {
      mode: 'compare',
      title: 'Short-Circuit && (Safe) vs Non-Short-Circuit & (NPE Crash)',
      steps: [
        {
          leftTitle: 'user != null && user.isActive()',
          leftItems: ['Left is false', 'STOPS immediately', 'Right side never runs (safe)'],
          rightTitle: 'user != null & user.isActive()',
          rightItems: ['Left is false', 'STILL evaluates right side', 'NullPointerException!'],
          activeSide: 'left',
          metric: 'Integer division: 5 / 2 == 2 (cast to 5.0 / 2 for 2.5)',
          caption: 'Step 1 — Short-circuit `&&` and `||` guard null checks cleanly so the right expression only executes when safe.'
        }
      ]
    },
    pillars: {
      importance: 'Two of the most frequent beginner bugs come straight from operators: `5 / 2` truncating to `2`, and using `&` instead of `&&` on null checks.',
      why: 'Operators express arithmetic, comparisons, boolean logic, and inline selections concisely.',
      where: ['Discount formulas, pagination offsets, null-safe guards, bitmask permissions'],
      how: {
        intro: 'Watch integer division vs floating-point division and pre/post increment:',
        file: 'OperatorsDemo.java',
        lang: 'java',
        code: `public class OperatorsDemo {
  public static void main(String[] args) {
    System.out.println("int div: " + (5 / 2));       // 2!
    System.out.println("dbl div: " + (5.0 / 2));     // 2.5
    System.out.println("modulo : " + (7 % 3));       // 1 (remainder)

    int a = 5;
    System.out.println("post a++: " + (a++));        // Prints 5, THEN a=6
    System.out.println("pre  ++a: " + (++a));        // Increments a=7, THEN prints 7

    String name = null;
    boolean safe = (name != null && !name.isBlank()); // Short-circuits!
    String label = safe ? name : "Guest";            // Ternary
    System.out.println("User: " + label);
  }
}`,
        output: `int div: 2
dbl div: 2.5
modulo : 1
post a++: 5
pre  ++a: 7
User: Guest`
      },
      conditions: {
        useWhen: ['Use `&&` / `||` for boolean logic; use parentheses when combining mixed precedence for readability'],
        avoidWhen: ['Avoid chaining nested ternaries (`a ? b : c ? d : e`) — use `if/else` or `switch` instead'],
        alternatives: '`Math.addExact(a, b)` to throw on silent integer overflow.'
      }
    },
    deepGuide: {
      steps: [
        'Arithmetic: `+`, `-`, `*`, `/`, `%` (modulo remainder — great for even/odd checks: `n % 2 == 0`).',
        'Relational: `==`, `!=`, `<`, `<=`, `>`, `>=` (always return `boolean`).',
        'Logical: `&&` (AND), `||` (OR), `!` (NOT) — short-circuit left-to-right.',
        'Compound assignment: `total += 10;`, `stock -= 1;`, `count *= 2;`.'
      ],
      table: {
        headers: ['Category', 'Operators', 'Watch Out'],
        rows: [
          ['Arithmetic', '+ - * / %', 'int / int drops decimals!'],
          ['Comparison', '== != < > <= >=', 'Use .equals() for objects/Strings'],
          ['Logical', '&& || !', 'Short-circuits safely left-to-right'],
          ['Ternary', 'cond ? a : b', 'Keep to one simple branch']
        ]
      },
      mistakes: [
        'Computing percentage as `discount / total * 100` when both are `int` — evaluates to `0 * 100 = 0`!',
        'Writing `=` (assignment) instead of `==` (comparison) — Java catches non-boolean errors, except on `boolean` variables!'
      ]
    },
    practice: {
      task: 'Compute exact percentage `(15 / 60) * 100` properly as `25.0%` without integer truncation, and check if `n` is divisible by both 3 and 5.',
      solution: 'Cast numerator: `(15.0 / 60) * 100` and test `(n % 3 == 0 && n % 5 == 0)`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 calculates tax percentages, shipping thresholds, and modulo page numbers.' },
    quiz: {
      question: 'What does `double pct = (1 / 4) * 100;` store in Java?',
      options: ['0.0 (because `1 / 4` performs integer division first yielding `0`)', '25.0', '0.25'],
      correctIndex: 0,
      explanation: 'At least one operand must be floating-point (`1.0 / 4`) before dividing.'
    }
  },
  {
    id: 'java-if-else-switch-detail',
    title: 'Conditionals: if / else-if & Modern switch Expressions',
    level: 'Beginner',
    duration: '11 min',
    summary: 'Write clear branching logic without messy fall-through bugs — compare classic `switch` (missing `break` trap!) with Java 21 arrow `switch` expressions.',
    animation: {
      mode: 'compare',
      title: 'Classic switch (Fall-Through Bug) vs Modern Arrow switch',
      steps: [
        {
          leftTitle: 'Classic switch (Error-Prone)',
          leftItems: ['case "PAID": ship();', 'Forgot break; -> falls through!', 'Also calls cancel()!'],
          rightTitle: 'Arrow switch (Safe Expression)',
          rightItems: ['case "PAID" -> "Ship now";', 'No break needed, no fall-through', 'Returns a value directly!'],
          activeSide: 'right',
          metric: 'Multiple labels cleanly grouped: case "SAT", "SUN" -> ...',
          caption: 'Step 1 — Arrow `switch` expressions eliminate accidental fall-through bugs and work cleanly as right-hand values.'
        }
      ]
    },
    pillars: {
      importance: 'Business logic is essentially clean branching: pricing tiers, auth roles, shipping rates, and status transitions.',
      why: 'Deeply nested `if` blocks are hard to follow; guard clauses (early `return`) and arrow `switch` keep code flat and readable.',
      where: ['Order status handlers, HTTP status mapping, discount rules, CLI menu dispatch'],
      how: {
        intro: 'Use early returns (guard clauses) and arrow `switch` expressions:',
        file: 'ConditionalsDemo.java',
        lang: 'java',
        code: `public class ConditionalsDemo {
  public static String shippingMethod(int totalCents, String country) {
    if (totalCents <= 0) return "INVALID"; // Guard clause!

    int fee = switch (country) {
      case "US", "CA" -> 500;
      case "IN"       -> 150;
      default         -> 1200;
    };
    return totalCents >= 10_000 ? "FREE" : "FEE_" + fee;
  }

  public static void main(String[] args) {
    System.out.println(shippingMethod(4500, "IN"));
    System.out.println(shippingMethod(12000, "US"));
  }
}`,
        output: `FEE_150
FREE`
      },
      conditions: {
        useWhen: ['`if/else-if` for numeric ranges; arrow `switch` for matching exact discrete values/enums'],
        avoidWhen: ['Avoid checking `String` values with `==` inside `if` — use `.equals()` or `switch` (which handles null-safety check first)'],
        alternatives: 'Polymorphism / Strategy Map when branches keep growing across many classes.'
      }
    },
    deepGuide: {
      steps: [
        'Handle invalid edge cases first with early `return` (guard clauses) so the happy path stays un-indented.',
        'Order `else-if` ranges from strictest/highest to lowest (`>= 90`, `>= 75`, `>= 50`).',
        'In modern `switch`, use `->` instead of `:` so fall-through cannot happen; use `yield` if a branch needs multiple lines.'
      ],
      table: {
        headers: ['Construct', 'Best For', 'Fall-Through Risk?'],
        rows: [
          ['if / else-if', 'Ranges & compound conditions', 'None'],
          ['Classic switch :', 'Legacy Java 8 codebases', 'High (needs break)'],
          ['Arrow switch ->', 'Exact enums/strings/sealed types', 'None']
        ]
      },
      mistakes: [
        'Passing `null` into `switch (status)` — throws `NullPointerException` unless handled via `case null ->` (Java 21!).',
        'Checking `score >= 50` before `score >= 90` — `95` matches the first branch and never reaches `90`!'
      ]
    },
    practice: {
      task: 'Write a Java 21 arrow `switch` mapping HTTP status codes `200`, `201`, `400`, `404`, `500` to readable labels, handling `default`.',
      solution: 'Group `case 200, 201 -> "Success"; case 400 -> "Bad Request"; ... default -> "Other";`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 CLI menu dispatches user choices via clean arrow `switch`.' },
    quiz: {
      question: 'What happens in a classic `switch` (with colon `:`) when you forget `break;` at the end of `case 1:`?',
      options: [
        'Execution falls through into `case 2:` and runs its statements too.',
        'Java refuses to compile.',
        'It exits the whole program.'
      ],
      correctIndex: 0,
      explanation: 'Modern arrow `switch` (`->`) prevents accidental fall-through completely.'
    }
  },
  {
    id: 'java-loops-break-continue',
    title: 'Loops: for, while, do-while, for-each, break & continue',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Master every Java loop construct with step-by-step execution traces — plus skipping iterations (`continue`), exiting early (`break`), and avoiding infinite loops.',
    animation: {
      mode: 'array',
      title: 'Tracing continue (Skip) vs break (Exit Loop Immediately)',
      steps: [
        { values: [10, -5, 20, 0, 30], window: [1, 1], label: 'val = -5 -> continue', best: 'Skip negative', caption: 'Step 1 — `continue` skips just the current iteration and jumps straight to the next element (`20`).' },
        { values: [10, -5, 20, 0, 30], window: [3, 3], label: 'val = 0 -> break!', best: 'Stops loop early', caption: 'Step 2 — `break` exits the ENTIRE loop immediately — `30` is never visited! Total sum = `10 + 20 = 30`.' }
      ]
    },
    pillars: {
      importance: 'Every collection scan, retry attempt, CLI menu, and algorithm runs inside loops.',
      why: 'Choosing the right loop communicates intent clearly: known count (`for`), unknown condition (`while`), run-at-least-once (`do-while`).',
      where: ['Processing carts, retrying failed network calls, reading CLI menus until user types `quit`'],
      how: {
        intro: 'Compare all 4 loops + `continue` and `break` in one runnable example:',
        file: 'LoopsDemo.java',
        lang: 'java',
        code: `public class LoopsDemo {
  public static void main(String[] args) {
    int[] values = { 10, -5, 20, 0, 30 };
    int sum = 0;

    for (int v : values) {
      if (v < 0) continue;    // Skip invalid negative item
      if (v == 0) break;      // Stop at sentinel 0
      sum += v;
    }
    System.out.println("Sum before 0: " + sum);

    int retries = 0;
    do { retries++; } while (retries < 3); // Runs AT LEAST once!
    System.out.println("Attempts: " + retries);
  }
}`,
        output: `Sum before 0: 30
Attempts: 3`
      },
      conditions: {
        useWhen: ['`for-each` for reading every element; indexed `for` when modifying elements or needing index `i`; `while` for unknown iteration count'],
        avoidWhen: ['Watch off-by-one errors (`i <= arr.length` throws `ArrayIndexOutOfBoundsException` — use `i < arr.length`!)'],
        alternatives: 'Java Streams for declarative multi-step collection transformations.'
      }
    },
    deepGuide: {
      steps: [
        '`for (init; condition; step)` checks condition BEFORE each iteration.',
        '`while (condition)` checks BEFORE running — may run 0 times.',
        '`do { ... } while (condition);` checks AFTER running — guaranteed to run at least 1 time (great for menus/retries).',
        'Nested loops (`for i` inside `for j`) run `N × M` times — watch performance when `N` is large!'
      ],
      table: {
        headers: ['Loop', 'Condition Check', 'Min Runs'],
        rows: [
          ['for / while', 'Before body', '0'],
          ['do-while', 'After body', '1'],
          ['for-each', 'Every element', '0 (if empty)']
        ]
      },
      mistakes: [
        'Forgetting `i++` inside a `while` loop — creates an infinite loop hanging the thread.',
        'Using `<= arr.length` instead of `< arr.length` (valid indices are `0` to `length - 1`).'
      ]
    },
    practice: {
      task: 'Print a multiplication table from `1` to `5` using nested loops, skipping `3 × 3` with `continue`.',
      solution: 'Outer `for (int i=1; i<=5; i++)`, inner `for (int j=1; j<=5; j++) { if (i==3 && j==3) continue; ... }`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 runs a `while` CLI menu loop until the user chooses Exit.' },
    quiz: {
      question: 'Which Java loop is GUARANTEED to execute its body at least once even if the condition starts out `false`?',
      options: ['do-while loop', 'while loop', 'for-each loop'],
      correctIndex: 0,
      explanation: '`do-while` evaluates the loop condition after executing the body.'
    }
  },
  {
    id: 'java-arrays-1d-2d',
    title: 'Arrays Deep Dive: 1D, 2D Matrices & Arrays Utility',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Visualize contiguous zero-indexed array memory, fixed-size limits, 2D grids, and everyday helpers (`Arrays.toString`, `sort`, `copyOf`, `binarySearch`).',
    animation: {
      mode: 'array',
      title: 'Contiguous Zero-Indexed Array Layout (O(1) Direct Access)',
      steps: [
        { values: [12, 24, 36, 48, 60], window: [2, 2], label: 'arr[2] = 36', best: 'address = base + 2×4B', caption: 'Step 1 — Because elements sit side-by-side in memory, jumping to ANY index takes exactly O(1) math!' }
      ]
    },
    pillars: {
      importance: 'Arrays are the fastest low-level sequential structure — `ArrayList`, `HashMap`, and `ArrayDeque` are all built on top of arrays internally.',
      why: 'Contiguous memory maximizes CPU cache hits and eliminates per-element pointer overhead.',
      where: ['Fixed lookup tables, image/matrix processing, buffers, algorithm practice'],
      how: {
        intro: 'Work with 1D/2D arrays and print them cleanly with `Arrays.toString` / `deepToString`:',
        file: 'ArraysDemo.java',
        lang: 'java',
        code: `import java.util.Arrays;

public class ArraysDemo {
  public static void main(String[] args) {
    int[] scores = { 40, 10, 30, 20 };
    Arrays.sort(scores);
    System.out.println("Sorted: " + Arrays.toString(scores)); // Never prints [I@1b6d3586!
    System.out.println("Idx of 30: " + Arrays.binarySearch(scores, 30));

    int[][] grid = { {1, 2}, {3, 4} };
    System.out.println("2D: " + Arrays.deepToString(grid));
  }
}`,
        output: `Sorted: [10, 20, 30, 40]
Idx of 30: 2
2D: [[1, 2], [3, 4]]`
      },
      conditions: {
        useWhen: ['Known fixed size, performance-critical primitive numeric buffers (`int[]`, `byte[]`)'],
        avoidWhen: ['When items are frequently added/removed dynamically — use `ArrayList` instead'],
        alternatives: '`ArrayList<T>` wraps resizing arrays automatically.'
      }
    },
    deepGuide: {
      steps: [
        'Array length is fixed on creation (`arr.length` — a field, NO parentheses, unlike `str.length()` and `list.size()`!).',
        'Printing `System.out.println(arr)` directly prints a memory-like hash (`[I@...`); always use `Arrays.toString(arr)`.',
        '`int[] copy = Arrays.copyOf(arr, arr.length);` makes a real copy instead of sharing the same reference!'
      ],
      table: {
        headers: ['Type', 'Length / Size Syntax', 'Resizable?'],
        rows: [
          ['Array (`int[]`)', 'arr.length', 'No (fixed)'],
          ['String', 'str.length()', 'Immutable'],
          ['List / ArrayList', 'list.size()', 'Yes']
        ]
      },
      mistakes: [
        'Writing `int[] b = a;` expecting a copy — mutating `b[0]` ALSO changes `a[0]` because both reference the same array!',
        'Calling `Arrays.binarySearch` on an UNSORTED array — produces garbage index.'
      ]
    },
    practice: {
      task: 'Write a method reversing an `int[]` IN-PLACE using two pointers (`left`, `right`) with zero extra array allocation.',
      solution: 'Swap `arr[left]` and `arr[right]` while `left < right`, incrementing `left` and decrementing `right`.'
    },
    projectLink: { stage: 1, text: 'Understand why `ArrayList` and `HashMap` scale dynamically on top of arrays.' },
    quiz: {
      question: 'Which expression returns the number of elements in a Java array `nums`?',
      options: ['nums.length (field, no parentheses)', 'nums.length()', 'nums.size()'],
      correctIndex: 0,
      explanation: 'Arrays expose `.length`, Strings expose `.length()`, and Collections expose `.size()`.'
    }
  },
  {
    id: 'java-strings-pool-methods',
    title: 'String Pool, == vs .equals() & Essential Methods',
    level: 'Beginner',
    duration: '12 min',
    summary: 'See the String Constant Pool on the Heap visually, why `==` compares memory addresses while `.equals()` compares characters, and the 10 everyday String methods.',
    animation: {
      mode: 'compare',
      title: 'String Literal Pool vs new String() Heap Object',
      steps: [
        {
          leftTitle: 'Literals: s1="java", s2="java"',
          leftItems: ['Stored ONCE in String Pool', 's1 & s2 share same reference', '`s1 == s2` -> true'],
          rightTitle: 'new String("java")',
          rightItems: ['Forces brand-new Heap object', '`s1 == s3` -> FALSE!', '`s1.equals(s3)` -> TRUE'],
          activeSide: 'right',
          metric: 'Always compare Strings with .equals() or .equalsIgnoreCase()',
          caption: 'Step 1 — User input/DB/JSON strings live outside the pool, so `==` breaks silently! Always use `.equals()`.'
        }
      ]
    },
    pillars: {
      importance: 'Using `==` on Strings is the single #1 classic Java bug — it passes hardcoded tests and fails on real HTTP/user input.',
      why: 'Immutability lets Java share string literals safely in the String Pool, prevent security tampering (file paths, URLs), and cache `hashCode()`.',
      where: ['Parsing API paths, validating emails, normalizing SKUs, comparing status strings'],
      how: {
        intro: 'Use everyday String methods cleanly (note `strip()` handles Unicode whitespace better than `trim()`):',
        file: 'StringMethodsDemo.java',
        lang: 'java',
        code: `public class StringMethodsDemo {
  public static void main(String[] args) {
    String raw = "  Book-101  ";
    String clean = raw.strip().toUpperCase();
    System.out.println("Clean: " + clean);
    System.out.println("Starts BOOK: " + clean.startsWith("BOOK"));
    System.out.println("Parts: " + java.util.Arrays.toString(clean.split("-")));
    System.out.println("Equals safely: " + "BOOK-101".equals(clean)); // Null-safe!
  }
}`,
        output: `Clean: BOOK-101
Starts BOOK: true
Parts: [BOOK, 101]
Equals safely: true`
      },
      conditions: {
        useWhen: ['Put constant literal on the LEFT (`"PAID".equals(status)`) so `status == null` never throws NPE!'],
        avoidWhen: ['Never compare user/HTTP/DB Strings with `==`'],
        alternatives: '`StringBuilder` for loops; `String.formatted(...)` / text blocks `"""..."""` for readable templates.'
      }
    },
    deepGuide: {
      steps: [
        'Strings are immutable — calling `s.toUpperCase()` returns a NEW String; ignoring the return value leaves `s` unchanged!',
        'Null-safe check: `"ADMIN".equals(role)` returns `false` if `role` is `null` (whereas `role.equals("ADMIN")` crashes!).',
        'Check empty/whitespace cleanly with `s == null || s.isBlank()` (Java 11+).'
      ],
      table: {
        headers: ['Method', 'Purpose', 'Example Result'],
        rows: [
          ['strip()', 'Trim Unicode spaces', '"  hi  " -> "hi"'],
          ['isBlank()', 'Empty or spaces only', '"   " -> true'],
          ['substring(0, 4)', 'Slice [start, end)', '"ShopStream" -> "Shop"'],
          ['split(",")', 'Break into String[]', '"a,b" -> ["a","b"]'],
          ['replace("a","b")', 'Replace occurrences', '"cat" -> "cbt"']
        ]
      },
      mistakes: [
        'Writing `clean.toUpperCase();` without assigning the result (`clean = clean.toUpperCase();`).',
        'Comparing `status == "PAID"` on JSON-deserialized DTOs.'
      ]
    },
    practice: {
      task: 'Write a null-safe check verifying a coupon code is non-blank and matches `"SAVE20"` case-insensitively.',
      solution: '`return code != null && "SAVE20".equalsIgnoreCase(code.strip());`'
    },
    projectLink: { stage: 1, text: 'Stage 1 normalizes and compares SKU strings safely with `.equals()`.' },
    quiz: {
      question: 'Why is `"PAID".equals(orderStatus)` safer than `orderStatus.equals("PAID")`?',
      options: [
        'If `orderStatus` is `null`, calling `.equals()` on the constant literal returns `false` instead of throwing NullPointerException.',
        'It executes 100× faster.',
        'It mutates `orderStatus` into uppercase.'
      ],
      correctIndex: 0,
      explanation: 'Constant-on-left comparison is a classic null-safety habit in Java.'
    }
  },
  {
    id: 'java-encapsulation-detail',
    title: 'OOP 1 · Encapsulation, Getters/Setters & Invariants',
    level: 'Beginner',
    duration: '11 min',
    summary: 'Protect object state by making fields `private` and exposing validated behavior methods (like `withdraw()`), not blind public setters.',
    animation: {
      mode: 'pipeline',
      title: 'Encapsulation: Protecting Private Balance Behind Validation',
      steps: [
        {
          nodes: [
            { id: 'c', label: 'Caller', sub: 'withdraw(500)' },
            { id: 'g', label: 'Validation Gate', sub: 'balance >= amount' },
            { id: 'f', label: 'private balance', sub: 'Protected State' },
            { id: 'r', label: 'Result', sub: 'Updated or Error' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Call Method' },
          caption: 'Step 1 — In Encapsulation, callers never touch the balance field directly. Every change enters through a public method like withdraw.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'amount = -50?' },
          caption: 'Step 2 — First the validation gate checks business rules: negative amounts or withdrawals larger than the current balance are blocked immediately.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Safe Write' },
          caption: 'Step 3 — Only valid requests are allowed to update the hidden private field, keeping the account invariant intact forever.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'List.copyOf()' },
          caption: 'Step 4 — On reads, return immutable copies for collections so outside code cannot bypass your rules and mutate internal state silently.'
        }
      ]
    },
    pillars: {
      importance: 'Prevents invalid states (negative stock, negative wallet balance, empty email) from corrupting your domain model.',
      why: 'When fields are hidden, you can change internal representation (e.g., `double` -> `long cents`) without breaking any caller.',
      where: ['Domain entities (`BankAccount`, `Order`, `InventoryItem`), Java records'],
      how: {
        intro: 'Model business behavior (`deposit`/`withdraw`) rather than blindly exposing `setBalance`:',
        file: 'Wallet.java',
        lang: 'java',
        code: `public class Wallet {
  private long balanceCents; // Hidden invariant: always >= 0

  public void deposit(long cents) {
    if (cents <= 0) throw new IllegalArgumentException("Amount must be positive");
    balanceCents += cents;
  }

  public void withdraw(long cents) {
    if (cents <= 0 || cents > balanceCents) {
      throw new IllegalStateException("Insufficient funds");
    }
    balanceCents -= cents;
  }

  public long getBalanceCents() { return balanceCents; }
}`
      },
      conditions: {
        useWhen: ['Always hide mutable fields `private` and enforce rules inside constructors & action methods'],
        avoidWhen: ['Avoid returning internal mutable lists directly (`return List.copyOf(items);` prevents sneaky external mutation!)'],
        alternatives: 'Java `record` for pure immutable data objects.'
      }
    },
    deepGuide: {
      steps: [
        'Rule 1: Declare fields `private`.',
        'Rule 2: Validate arguments inside constructors and mutating methods.',
        'Rule 3: Prefer domain methods (`order.cancel()`) over raw setters (`order.setStatus(...)`).',
        'Rule 4: Defensive copy mutable collections on input and output (`List.copyOf(...)`).'
      ],
      mistakes: [
        'Blindly generating public setters for every field — breaks encapsulation just like public fields!',
        'Returning `this.items` directly so callers run `order.getItems().clear()` bypassing order total recalculation.'
      ]
    },
    practice: {
      task: 'Add a `List<String> items` field to an `Order` class so external callers can read items but CANNOT mutate them directly.',
      solution: 'Expose `public List<String> getItems() { return List.copyOf(items); }` and mutate only via `addItem(String sku)`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 prevents negative stock or total amounts inside `Order` invariants.' },
    quiz: {
      question: 'Why should `order.getItems()` return `List.copyOf(items)` (or an unmodifiable view) instead of the raw internal `ArrayList`?',
      options: [
        'So callers cannot bypass validation rules by mutating the internal list directly from outside the class.',
        'Because ArrayList cannot hold Strings.',
        'To disable Garbage Collection.'
      ],
      correctIndex: 0,
      explanation: 'Returning an unmodifiable snapshot preserves true encapsulation.'
    }
  },
  {
    id: 'java-inheritance-detail',
    title: 'OOP 2 · Inheritance, extends, Overriding & super',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Understand IS-A reuse (`extends`), calling parent constructors with `super()`, overriding behavior with `@Override`, and why **composition** often beats deep inheritance.',
    animation: {
      mode: 'hub',
      title: 'Inheritance: Subclasses Extending Shared Product Base Class',
      steps: [
        {
          center: { label: 'Product', sub: 'sku, priceCents' },
          satellites: [
            { label: 'PhysicalProduct', sub: '+ weightKg' },
            { label: 'DigitalProduct', sub: '+ downloadUrl' },
            { label: 'Subscription', sub: '+ billingCycle' },
            { label: 'super(sku)', sub: 'Parent Constructor' }
          ],
          active: [0],
          caption: 'Step 1 — Inheritance starts with a shared base class called Product holding common fields like SKU and price so you never duplicate them.'
        },
        {
          active: [0, 1],
          packetLabel: 'extends Product',
          caption: 'Step 2 — PhysicalProduct uses extends Product to inherit SKU and price while adding its own specialized field, weight in kilograms.'
        },
        {
          active: [0, 2],
          packetLabel: '@Override shipping = 0',
          caption: 'Step 3 — DigitalProduct overrides shippingCents to return zero because downloadable items need no delivery box.'
        },
        {
          active: [0, 3, 4],
          packetLabel: 'super() First Line',
          caption: 'Step 4 — Every subclass constructor calls super first so the parent object initializes cleanly before subclass fields run.'
        }
      ]
    },
    pillars: {
      importance: 'Inheritance is everywhere in Java (`Object` -> `Exception` -> `RuntimeException`, Spring base classes), so reading hierarchies accurately is essential.',
      why: 'Avoids repeating common properties across genuinely related subtypes (`PhysicalProduct` IS-A `Product`).',
      where: ['Exception hierarchies, Spring test/security base classes, domain product subtypes'],
      how: {
        intro: 'Extend `BaseProduct` cleanly and always mark overrides with `@Override`:',
        file: 'InheritanceDemo.java',
        lang: 'java',
        code: `class BaseProduct {
  protected final String sku;
  BaseProduct(String sku) { this.sku = sku; }
  public int shippingCents() { return 500; }
}

class DigitalProduct extends BaseProduct {
  DigitalProduct(String sku) { super(sku); } // Must be first line!

  @Override // Compiler catches typos in method name!
  public int shippingCents() { return 0; }
}`
      },
      conditions: {
        useWhen: ['True IS-A relationship where subclass safely substitutes anywhere the parent is expected (Liskov Substitution)'],
        avoidWhen: ['Never create 4–5 level deep inheritance trees — prefer **composition** (HAS-A) over inheritance!'],
        alternatives: 'Interfaces + injected helper classes (Strategy / Delegation).'
      }
    },
    deepGuide: {
      steps: [
        'Every class in Java implicitly extends `java.lang.Object` (giving `toString()`, `equals()`, `hashCode()`).',
        'Java supports single class inheritance only (prevents ambiguous diamond fields).',
        'Always write `@Override` — if you accidentally misspell `shipingCents()`, the compiler catches it immediately!',
        'Private methods and `static` methods cannot be overridden (only hidden).'
      ],
      mistakes: [
        'Using inheritance just to borrow 1 utility method (e.g., `OrderService extends MathUtils`) — use composition instead.',
        'Omitting `@Override` and accidentally creating a brand-new method instead of overriding.'
      ]
    },
    practice: {
      task: 'Add a `PhysicalProduct` subclass accepting `(sku, weightKg)` and overriding `shippingCents()` to `500 + (weightKg * 100)`.',
      solution: 'Call `super(sku);`, store `weightKg`, and mark `shippingCents()` with `@Override`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 exception hierarchy extends `RuntimeException` cleanly.' },
    quiz: {
      question: 'Why should you always add the `@Override` annotation when redefining a parent class method?',
      options: [
        'The compiler verifies your method signature actually matches a parent/interface method, catching typos instantly.',
        'Without it, Java refuses to execute inheritance.',
        'It makes the method static.'
      ],
      correctIndex: 0,
      explanation: '`@Override` prevents subtle bugs caused by misspelled names or mismatched parameter types.'
    }
  },
  {
    id: 'java-polymorphism-detail',
    title: 'OOP 3 · Polymorphism (Compile-Time vs Runtime)',
    level: 'Beginner',
    duration: '11 min',
    summary: 'Clearly separate Method Overloading (compile-time) from Method Overriding (runtime dynamic dispatch) — the core mechanism behind Spring plugins and clean extensibility.',
    animation: {
      mode: 'pipeline',
      title: 'Polymorphism: Runtime Dynamic Dispatch Step by Step',
      steps: [
        {
          nodes: [
            { id: 'r', label: 'Channel ref', sub: 'Interface Type' },
            { id: 'o', label: 'Heap Object', sub: 'Email / Sms / Push' },
            { id: 'd', label: 'JVM Dispatch', sub: 'Checks Real Class' },
            { id: 'x', label: 'notifyUser()', sub: 'Runs Override' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Channel c' },
          caption: 'Step 1 — Your loop declares one general reference typed as Channel, completely unaware of which concrete class will arrive.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'new Email()' },
          caption: 'Step 2 — On the first pass, the reference points to an Email object on the Heap, so Email sends the notification.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'new Sms()' },
          caption: 'Step 3 — On the next pass, the exact same line points to an Sms object. The JVM looks up the real class dynamically at runtime.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Add Push Easily' },
          caption: 'Step 4 — Adding PushNotification tomorrow requires zero changes to the calling loop. That is the real power of Polymorphism.'
        }
      ]
    },
    pillars: {
      importance: 'Allows one loop or service (`for (Discount d : discounts) d.apply(order)`) to handle dozens of behaviors uniformly.',
      why: 'Decouples calling code from concrete implementations so adding new behaviors never touches existing callers.',
      where: ['`List<Shape>`, `PaymentGateway`, JDBC drivers, Servlet Filters, Spring Security chains'],
      how: {
        intro: 'Loop cleanly over different notification channels using one interface reference:',
        file: 'PolyDemo.java',
        lang: 'java',
        code: `interface Channel { void notifyUser(String msg); }
class Email implements Channel { public void notifyUser(String m) { System.out.println("Email: " + m); } }
class Sms   implements Channel { public void notifyUser(String m) { System.out.println("SMS: " + m); } }

public class PolyDemo {
  public static void main(String[] args) {
    java.util.List<Channel> channels = java.util.List.of(new Email(), new Sms());
    for (Channel c : channels) c.notifyUser("Order shipped");
  }
}`,
        output: `Email: Order shipped
SMS: Order shipped`
      },
      conditions: {
        useWhen: ['Swappable strategies (discounts, payments, exporters, notification channels)'],
        avoidWhen: ['Remember: fields and `static` methods resolve by REFERENCE type, NOT runtime object type!'],
        alternatives: 'Sealed interfaces + pattern matching switch when operations change more often than subtypes.'
      }
    },
    deepGuide: {
      steps: [
        'Compile-time polymorphism = Method Overloading (resolved by `javac` from parameter types).',
        'Runtime polymorphism = Method Overriding (resolved by JVM from actual Heap object type).',
        'Rule of thumb: "Reference type decides WHAT methods you can call; actual object decides WHICH implementation runs."'
      ],
      table: {
        headers: ['Type', 'Mechanism', 'Resolved When'],
        rows: [
          ['Compile-time', 'Overloading (same name, diff params)', 'javac compile'],
          ['Runtime', 'Overriding (subclass / interface impl)', 'JVM execution']
        ]
      },
      mistakes: [
        'Checking `if (c instanceof Email) ... else if (c instanceof Sms) ...` instead of just calling `c.notifyUser(msg)`!'
      ]
    },
    practice: {
      task: 'Add a `PushNotification` class implementing `Channel` and add it to the list — notice the `for` loop needs ZERO edits!',
      solution: 'Polymorphism lets new implementations plug in transparently.'
    },
    projectLink: { stage: 1, text: 'Stage 1 swaps Card/UPI/Wallet payments through one `PaymentGateway` reference.' },
    quiz: {
      question: 'In `Animal a = new Dog(); a.speak();`, what determines WHICH `speak()` method executes?',
      options: [
        'The actual runtime object (`Dog`) — dynamic method dispatch.',
        'The declared reference type (`Animal`).',
        'The variable name `a`.'
      ],
      correctIndex: 0,
      explanation: 'Instance method overriding always dispatches on the real object class at runtime.'
    }
  },
  {
    id: 'java-abstraction-detail',
    title: 'OOP 4 · Abstraction (Hiding Complexity Behind Contracts)',
    level: 'Beginner',
    duration: '10 min',
    summary: 'See how Abstraction differs from Encapsulation — hiding *how* something works (HTTP retries, SQL drivers, TLS) behind a crisp, minimal API.',
    animation: {
      mode: 'pipeline',
      title: 'Abstraction: Simple Contract Hiding Complex Internals',
      steps: [
        {
          nodes: [
            { id: 'u', label: 'OrderService', sub: 'Calls store()' },
            { id: 'i', label: 'InvoiceStorage', sub: 'Minimal Interface' },
            { id: 's', label: 'S3Storage', sub: 'IAM + TLS + Retry' },
            { id: 't', label: 'MemoryStorage', sub: 'Fast Unit Test' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'store(id, pdf)' },
          caption: 'Step 1 — OrderService only needs to store an invoice PDF. It calls one simple method on the InvoiceStorage interface.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'WHAT, Not HOW' },
          caption: 'Step 2 — Abstraction exposes only what the caller needs, keeping the public contract tiny, clear, and easy to read.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Production Impl' },
          caption: 'Step 3 — In production, S3Storage hides bucket policies, IAM token rotation, TLS sockets, and retry backoff behind that one line.'
        },
        {
          activeIndex: 3,
          packet: { from: 1, to: 3, label: 'Test Impl (<1ms)' },
          caption: 'Step 4 — In JUnit tests, swap in MemoryStorage instantly with zero AWS credentials or network latency.'
        }
      ]
    },
    pillars: {
      importance: 'Human brains cannot juggle TLS sockets, SQL buffers, AND checkout math simultaneously. Abstraction lets you think at the right level.',
      why: 'Reduces cognitive load and lets you swap underlying libraries (e.g., Stripe → Razorpay, H2 → Postgres) without rewriting business logic.',
      where: ['`java.sql.Connection`, `OrderRepository`, `PaymentGateway`, `S3Client`'],
      how: {
        intro: 'Expose only the minimal operation callers need:',
        file: 'StoragePort.java',
        lang: 'java',
        code: `public interface InvoiceStorage {
  String store(String orderId, byte[] pdf); // Hides S3 bucket, IAM signing, retries!
}

// In prod: S3InvoiceStorage
// In unit tests: InMemoryInvoiceStorage (runs in <1ms, zero AWS needed!)`
      },
      conditions: {
        useWhen: ['I/O boundaries (databases, queues, payment APIs, file storage) that benefit from clean testing fakes'],
        avoidWhen: ['Do NOT create pointless `FooService` + `FooServiceImpl` pairs when only 1 implementation will ever exist for pure internal code'],
        alternatives: 'Inject concrete classes directly inside simple domains until a second implementation or seam is needed.'
      }
    },
    deepGuide: {
      steps: [
        'Encapsulation = data hiding (locking `private` fields behind validation).',
        'Abstraction = implementation hiding (exposing a minimal WHAT interface, hiding the HOW).',
        'Think of a car: the brake pedal is Abstraction (press to stop); locked engine casing is Encapsulation.'
      ],
      mistakes: [
        'Over-abstracting trivial classes with 1-to-1 `Impl` interfaces everywhere ("abstractitis").'
      ]
    },
    practice: {
      task: 'Write an `InMemoryInvoiceStorage` implementing `InvoiceStorage` backed by a `Map<String, byte[]>` for fast unit testing.',
      solution: 'Store bytes keyed by `orderId` and return `"mem://" + orderId` — tests run offline instantly!'
    },
    projectLink: { stage: 2, text: 'Stage 2 uses `JpaRepository` abstraction so services never touch raw JDBC sockets.' },
    quiz: {
      question: 'In one sentence, how does Abstraction differ from Encapsulation?',
      options: [
        'Abstraction hides implementation complexity behind a simple contract; Encapsulation hides and protects internal state.',
        'They are completely unrelated to OOP.',
        'Abstraction only works with static methods.'
      ],
      correctIndex: 0,
      explanation: 'Encapsulation protects object data; Abstraction simplifies how callers interact with capabilities.'
    }
  }
];
