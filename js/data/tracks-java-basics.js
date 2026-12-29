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
    duration: '14 min',
    summary: 'Protect object data by wrapping `private` fields and validated methods inside one class so invalid states can never occur.',
    definition: 'Encapsulation is the OOP principle of bundling data (fields) and the methods that operate on that data inside a single class, while restricting direct outside access using access modifiers like `private` so all changes pass through controlled, validated methods.',
    analogy: 'Think of a bank ATM and vault. You cannot walk into the vault and grab cash directly (that would be a public field). Instead, you ask the ATM window to withdraw money; it checks your PIN and balance first, then safely updates the vault.',
    animation: {
      mode: 'pipeline',
      title: 'Encapsulation: Protecting Private Balance Behind Validation',
      steps: [
        {
          nodes: [
            { id: 'c', label: 'Caller', sub: 'withdraw(500)' },
            { id: 'g', label: 'Validation Gate', sub: 'Check Rules' },
            { id: 'f', label: 'private balance', sub: 'Hidden Field' },
            { id: 'r', label: 'Safe Output', sub: 'Copy or Error' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'No Direct Access' },
          caption: 'Step 1 — Without encapsulation, any code can write wallet.balance = -999. Encapsulation hides balance as private.',
          audio: 'Welcome to Encapsulation. Encapsulation means hiding an object internal data with the private keyword and exposing safe public methods around it. Just like you cannot walk into a bank vault yourself, outside code cannot modify wallet balance directly.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'withdraw(-50)?' },
          caption: 'Step 2 — Caller tries withdraw(-50). Validation gate catches the negative amount and throws IllegalArgumentException.',
          audio: 'Now suppose another developer accidentally passes negative fifty to withdraw. Because the change enters through our public method, our validation gate immediately checks the rule and blocks the invalid amount before the balance can ever be corrupted.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'withdraw(9999)?' },
          caption: 'Step 3 — Caller tries withdrawing more than balance (9999 > 5000). Rejected with IllegalStateException!',
          audio: 'Next, suppose a user tries to withdraw nine thousand nine hundred ninety nine when only five thousand is available. Again, the gate catches insufficient funds and rejects the request, protecting the bank account invariant.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'withdraw(1200) OK' },
          caption: 'Step 4 — Valid request (1200 <= 5000) passes all checks and safely updates the private field to 3800.',
          audio: 'When a valid request arrives to withdraw twelve hundred, every check passes. Only then does our class update the hidden private balance field from five thousand down to three thousand eight hundred.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'List.copyOf()' },
          caption: 'Step 5 — Reading a collection returns List.copyOf(history) so callers cannot run list.clear() secretly.',
          audio: 'Encapsulation also matters when returning data. If a class stores a mutable list of transactions, returning List dot copyOf gives the caller a read only snapshot so nobody can clear the history behind your back.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Summary' },
          caption: 'Step 6 — Encapsulation protects data integrity and lets you refactor internal fields (double -> long cents) freely.',
          audio: 'To summarize: Encapsulation is data hiding plus controlled access. Keep fields private, validate every write, and return copies of mutable collections. Remember, Encapsulation protects what data looks like inside.'
        }
      ]
    },
    pillars: {
      importance: 'Prevents invalid states (negative stock, negative wallet balance, blank email) from silently corrupting your database or domain model.',
      why: 'When fields are hidden, you control every read and write and can even change internal representation (e.g., `double` -> `long cents`) without breaking any caller.',
      where: ['Domain entities (`Wallet`, `Order`, `InventoryItem`), Spring DTOs, Java `record` types'],
      how: {
        intro: 'Compare unsafe public field vs properly encapsulated `Wallet` class:',
        file: 'Wallet.java',
        lang: 'java',
        code: `import java.util.*;

public class Wallet {
  private long balanceCents;                 // Hidden! Cannot set negative directly
  private final List<String> log = new ArrayList<>();

  public Wallet(long initialCents) {
    if (initialCents < 0) throw new IllegalArgumentException("Initial balance < 0");
    this.balanceCents = initialCents;
  }

  public void deposit(long cents) {
    if (cents <= 0) throw new IllegalArgumentException("Deposit must be positive");
    balanceCents += cents;
    log.add("+" + cents);
  }

  public void withdraw(long cents) {
    if (cents <= 0) throw new IllegalArgumentException("Withdraw must be positive");
    if (cents > balanceCents) throw new IllegalStateException("Insufficient funds");
    balanceCents -= cents;
    log.add("-" + cents);
  }

  public long getBalanceCents() { return balanceCents; }
  public List<String> getHistory() { return List.copyOf(log); } // Safe immutable copy!

  public static void main(String[] args) {
    var w = new Wallet(5000);
    w.withdraw(1200);
    w.deposit(500);
    System.out.println("Balance: " + w.getBalanceCents() + " | Log: " + w.getHistory());
  }
}`,
        output: `Balance: 4300 | Log: [-1200, +500]`
      },
      conditions: {
        useWhen: ['Always mark mutable fields `private` and enforce rules inside constructors and behavior methods'],
        avoidWhen: ['Avoid blindly generating public `setX()` for every field — validate or prefer domain methods like `deposit()` / `cancel()`'],
        alternatives: 'Java `record` for concise immutable value objects.'
      }
    },
    deepGuide: {
      steps: [
        'Rule 1: Declare every internal field `private` so outside classes cannot overwrite it arbitrarily.',
        'Rule 2: Validate all inputs inside constructors and mutating methods (`if (cents <= 0) throw ...`).',
        'Rule 3: Prefer meaningful business methods (`wallet.withdraw(500)`) over raw setters (`wallet.setBalance(...)`).',
        'Rule 4: Return defensive copies (`List.copyOf(log)`) whenever exposing collections.',
        'Interview key difference: Encapsulation = **data hiding + bundling**; Abstraction = **hiding complex implementation details**.'
      ],
      table: {
        headers: ['Bad (No Encapsulation)', 'Good (Encapsulated)'],
        rows: [
          ['public long balance;', 'private long balanceCents;'],
          ['w.balance = -500; (allowed!)', 'w.withdraw(500); (validated!)'],
          ['return this.log; (mutable leak)', 'return List.copyOf(log); (safe)']
        ]
      },
      mistakes: [
        'Blindly generating getters AND setters for every field — still lets callers set `balance = -999`.',
        'Returning `this.items` directly so outside code runs `order.getItems().clear()` bypassing total recalculation.'
      ]
    },
    practice: {
      task: 'Add a `List<String> items` field to an `Order` class so external callers can read items but CANNOT mutate them directly.',
      solution: 'Expose `public List<String> getItems() { return List.copyOf(items); }` and mutate only via `addItem(String sku)`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 prevents negative stock or total amounts inside `Order` invariants.' },
    quiz: {
      question: 'Why should `order.getItems()` return `List.copyOf(items)` instead of the raw internal `ArrayList`?',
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
    duration: '14 min',
    summary: 'Reuse shared properties and behavior via an IS-A hierarchy (`extends`), chain constructors with `super()`, and override methods safely with `@Override`.',
    definition: 'Inheritance is the OOP mechanism where a child class (subclass) acquires the fields and methods of a parent class (superclass) using the `extends` keyword, enabling code reuse and specialized behavior through an IS-A relationship.',
    analogy: 'Think of a family or vehicle blueprint. A standard `Car` already has wheels, brakes, and steering. An `ElectricCar` extends `Car` — it automatically inherits wheels and steering, adds a battery field, and overrides `refuel()` to charge electricity instead of gasoline.',
    animation: {
      mode: 'hub',
      title: 'Inheritance: Subclasses Extending Shared Product Base Class',
      steps: [
        {
          center: { label: 'Product (Parent)', sub: 'sku, priceCents, shipping()' },
          satellites: [
            { label: 'PhysicalProduct', sub: '+ weightKg' },
            { label: 'DigitalProduct', sub: '+ downloadUrl' },
            { label: 'Subscription', sub: '+ billingCycle' },
            { label: 'super(sku)', sub: 'Parent Constructor' }
          ],
          active: [0],
          caption: 'Step 1 — Base class Product defines common fields (sku, priceCents) and default shippingCents() once.',
          audio: 'Welcome to Inheritance. Inheritance lets a child class reuse fields and methods from a parent class using the extends keyword. Here our parent class Product holds shared data like SKU and price once, so subclasses never duplicate it.'
        },
        {
          active: [0, 1],
          packetLabel: 'extends Product',
          caption: 'Step 2 — PhysicalProduct IS-A Product: inherits SKU & price, adds weightKg, and computes weight-based shipping.',
          audio: 'PhysicalProduct extends Product. Because a physical box is a product, it inherits SKU and price automatically, adds its own weight field, and calculates shipping based on how heavy the box is.'
        },
        {
          active: [0, 2],
          packetLabel: '@Override shipping = 0',
          caption: 'Step 3 — DigitalProduct overrides shippingCents() to return 0 because e-books download over the internet!',
          audio: 'DigitalProduct also extends Product, adds a download URL, and uses the override annotation to change shipping cents to zero, because downloading an e book costs nothing to ship.'
        },
        {
          active: [0, 3],
          packetLabel: 'Subscription IS-A Product',
          caption: 'Step 4 — Subscription inherits SKU & price and adds billingCycle without copying base class code.',
          audio: 'Subscription joins the same hierarchy effortlessly, adding a billing cycle while reusing the shared parent properties and validation.'
        },
        {
          active: [0, 4],
          packetLabel: 'super() Runs First',
          caption: 'Step 5 — Every subclass constructor calls super(sku, price) FIRST so the parent part initializes cleanly.',
          audio: 'Inside every subclass constructor, Java requires calling super first. That guarantees the parent Product validates and initializes SKU and price before the child class adds its own fields.'
        },
        {
          active: [0, 1, 2, 3, 4],
          packetLabel: 'Prefer Composition > Deep Trees',
          caption: 'Step 6 — Keep inheritance shallow (1–2 levels). For HAS-A reuse, prefer Composition over deep inheritance trees.',
          audio: 'One golden rule for real engineering: keep inheritance shallow, only when the child truly is a type of parent. Whenever you just want to borrow a helper capability, prefer composition instead of deep inheritance chains.'
        }
      ]
    },
    pillars: {
      importance: 'Inheritance powers Java’s standard library (`Object` -> `Throwable` -> `Exception` -> `RuntimeException`) and makes framework hierarchies readable.',
      why: 'Avoids repeating common properties and validation across genuinely related IS-A subtypes.',
      where: ['Exception hierarchies, Spring base classes, domain subtypes (`PhysicalProduct`, `DigitalProduct`)'],
      how: {
        intro: 'Full runnable Inheritance example showing `extends`, `super(...)`, and `@Override`:',
        file: 'InheritanceDemo.java',
        lang: 'java',
        code: `class BaseProduct {
  protected final String sku;
  protected final int priceCents;

  BaseProduct(String sku, int priceCents) {
    this.sku = sku;
    this.priceCents = priceCents;
  }
  public int shippingCents() { return 500; } // Default shipping
}

class PhysicalProduct extends BaseProduct {
  private final int weightKg;
  PhysicalProduct(String sku, int priceCents, int weightKg) {
    super(sku, priceCents); // Must be first line!
    this.weightKg = weightKg;
  }
  @Override
  public int shippingCents() { return 500 + (weightKg * 150); }
}

class DigitalProduct extends BaseProduct {
  DigitalProduct(String sku, int priceCents) { super(sku, priceCents); }
  @Override
  public int shippingCents() { return 0; }
}

public class InheritanceDemo {
  public static void main(String[] args) {
    var book = new PhysicalProduct("BK-1", 2500, 2);
    var pdf  = new DigitalProduct("PDF-1", 1500);
    System.out.println(book.sku + " shipping: " + book.shippingCents());
    System.out.println(pdf.sku + " shipping: " + pdf.shippingCents());
  }
}`,
        output: `BK-1 shipping: 800
PDF-1 shipping: 0`
      },
      conditions: {
        useWhen: ['True IS-A relationship where child safely substitutes anywhere the parent is expected (Liskov Substitution)'],
        avoidWhen: ['Avoid 3–5 level deep class trees — prefer **composition** (HAS-A) over inheritance!'],
        alternatives: 'Interfaces + injected helper classes (Strategy / Delegation).'
      }
    },
    deepGuide: {
      steps: [
        'Every Java class implicitly inherits from `java.lang.Object` (giving `toString()`, `equals()`, `hashCode()`).',
        'Java supports **single** class inheritance (`extends` 1 class) to avoid diamond field ambiguity.',
        'Always add `@Override` so the compiler catches typos in method names or parameter types immediately.',
        'Constructors are NOT inherited — call `super(...)` explicitly as the first statement of the subclass constructor.',
        'Private and `static` methods cannot be overridden (they belong strictly to the declaring class).'
      ],
      table: {
        headers: ['Keyword', 'Role in Inheritance'],
        rows: [
          ['extends', 'Child class inherits from 1 parent class'],
          ['super(...)', 'Invokes parent constructor (line 1)'],
          ['super.method()', 'Calls overridden parent method version'],
          ['@Override', 'Compile-time check for valid overriding'],
          ['final class', 'Blocks any class from extending it']
        ]
      },
      mistakes: [
        'Using inheritance just to borrow 1 helper method (`OrderService extends DateUtils`) — inject/use static helper instead.',
        'Skipping `@Override` and accidentally creating a brand-new unrelated method due to a typo.'
      ]
    },
    practice: {
      task: 'Add a `SubscriptionProduct` subclass extending `BaseProduct` with `billingMonths` and override `shippingCents()` to return `0`.',
      solution: 'Call `super(sku, priceCents);`, store `billingMonths`, and mark `shippingCents()` with `@Override`.'
    },
    projectLink: { stage: 1, text: 'Stage 1 exception hierarchy extends `RuntimeException` cleanly.' },
    quiz: {
      question: 'Why should you always add `@Override` when redefining a parent class method?',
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
    duration: '15 min',
    summary: 'Learn what Polymorphism really means ("many forms") — clearly separating **Overloading** (compile-time) from **Overriding** (runtime dynamic dispatch) with audio and step-by-step code.',
    definition: 'Polymorphism literally means "many forms". It is the OOP principle that lets one single method name, interface, or parent reference take many different behaviors depending on the argument types (compile-time overloading) or the actual object type at runtime (runtime overriding).',
    analogy: 'Think of one person playing different roles: at home they act as a Parent, at work as an Engineer, and at the store as a Customer — same person, different behavior based on context. In software, a USB port works the same way: one port accepts a Mouse, Keyboard, or Flash Drive seamlessly.',
    animation: {
      mode: 'pipeline',
      title: 'Polymorphism: One Interface Reference -> Many Behaviors at Runtime',
      steps: [
        {
          nodes: [
            { id: 'r', label: 'PaymentGateway p', sub: 'One Interface Ref' },
            { id: 'o', label: 'Real Object', sub: 'Card / UPI / Wallet' },
            { id: 'd', label: 'JVM Dispatch', sub: 'Runtime Lookup' },
            { id: 'x', label: 'pay(amount)', sub: 'Different Behavior' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Many Forms' },
          caption: 'Step 1 — Polymorphism means "many forms". Our Checkout method takes ONE general type: PaymentGateway.',
          audio: 'Welcome to Polymorphism. The word polymorphism literally means many forms. It lets a single interface or method name behave differently depending on the situation. Just like one USB port accepts a mouse, a keyboard, or a hard drive, our checkout method accepts one general type called PaymentGateway.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'Type 1: Overloading' },
          caption: 'Step 2 — Compile-time Polymorphism (Overloading): same method name `pay(int)` vs `pay(int, String)` chosen by javac!',
          audio: 'Java has two kinds of polymorphism. First is compile time polymorphism, also called method overloading. You write two methods with the same name but different parameters, such as pay with an amount, or pay with an amount and a coupon code. The compiler picks the exact match before the program runs.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'new CardPayment()' },
          caption: 'Step 3 — Runtime Polymorphism (Overriding): pass `new CardPayment()`, JVM executes CardPayment.pay()!',
          audio: 'Second is runtime polymorphism, also called method overriding. When we pass a CardPayment object into our PaymentGateway reference, the Java Virtual Machine checks the real object sitting on the heap and executes CardPayment dot pay.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'new UpiPayment()' },
          caption: 'Step 4 — Same line `p.pay(500)` now receives `new UpiPayment()` -> JVM dynamically dispatches to UpiPayment.pay()!',
          audio: 'On the very next customer order, the exact same line p dot pay receives a UpiPayment object. Without changing a single line of checkout code, the JVM dynamically routes the call to UpiPayment dot pay.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Add WalletPayment' },
          caption: 'Step 5 — Adding a brand-new `WalletPayment` class tomorrow requires ZERO edits to CheckoutService!',
          audio: 'Here is why companies love polymorphism. When your team adds a new WalletPayment option next month, you create one new class implementing PaymentGateway. Your existing CheckoutService stays untouched and all existing unit tests keep passing.'
        },
        {
          activeIndex: 3,
          packet: { from: 2, to: 3, label: 'Golden Rule' },
          caption: 'Step 6 — Golden Rule: Reference type decides WHAT methods you can call; real object decides WHICH code runs.',
          audio: 'Remember this one golden rule for every interview: the reference type decides what methods you are allowed to call, while the actual object created with new decides which overridden implementation runs at runtime.'
        }
      ]
    },
    pillars: {
      importance: 'Polymorphism is the backbone of flexible Java systems — it eliminates brittle `if (type.equals("CARD")) ... else if (type.equals("UPI")) ...` chains and lets Spring inject interchangeable beans seamlessly.',
      why: 'Without polymorphism, adding one new payment provider, notification channel, or file exporter forces you to edit and re-test dozens of existing classes.',
      where: ['`PaymentGateway` strategies, `List<Shape>` drawing, JDBC drivers, Servlet Filters, Spring DI beans'],
      how: {
        intro: 'Complete runnable example showing **BOTH** Compile-Time (Overloading) and Runtime (Overriding) Polymorphism:',
        file: 'PolymorphismDemo.java',
        lang: 'java',
        code: `interface PaymentGateway {
  void pay(int cents); // One shared contract
}

class CardPayment implements PaymentGateway {
  @Override
  public void pay(int cents) { System.out.println("Card charged: " + cents + " cents"); }
}

class UpiPayment implements PaymentGateway {
  @Override
  public void pay(int cents) { System.out.println("UPI paid: " + cents + " cents"); }
}

class Checkout {
  // Compile-time Polymorphism (Overloading: same name, different params)
  void process(PaymentGateway g, int cents) { g.pay(cents); }
  void process(PaymentGateway g, int cents, String coupon) {
    System.out.println("Applied coupon: " + coupon);
    g.pay(cents - 200);
  }
}

public class PolymorphismDemo {
  public static void main(String[] args) {
    var checkout = new Checkout();
    PaymentGateway card = new CardPayment(); // Runtime form 1
    PaymentGateway upi  = new UpiPayment();  // Runtime form 2

    checkout.process(card, 1000);
    checkout.process(upi, 1000, "SAVE200");
  }
}`,
        output: `Card charged: 1000 cents
Applied coupon: SAVE200
UPI paid: 800 cents`
      },
      conditions: {
        useWhen: ['Multiple interchangeable behaviors (payments, discounts, notifications, exporters)'],
        avoidWhen: ['Remember: instance **fields** and `static` methods are NOT polymorphic — they resolve by reference type, not runtime object'],
        alternatives: 'Sealed interfaces + pattern matching `switch` when you have a fixed closed set of data variants.'
      }
    },
    deepGuide: {
      steps: [
        'Literal meaning: Poly = many, Morph = forms — one action taking many implementations.',
        '**Compile-time Polymorphism (Overloading):** same method name, different parameter list (`process(g, cents)` vs `process(g, cents, coupon)`). Decided by `javac`.',
        '**Runtime Polymorphism (Overriding):** child/implementing class redefines the method (`CardPayment.pay()` vs `UpiPayment.pay()`). Decided by JVM at runtime via dynamic method dispatch (vtable).',
        'Why it matters in real jobs: adding `WalletPayment` needs 1 new class and zero edits to `Checkout` (Open/Closed Principle!).',
        'Watch out: calling a method inside a constructor that gets overridden in a subclass runs BEFORE the child fields initialize — avoid doing that!'
      ],
      table: {
        headers: ['Feature', 'Compile-Time (Overloading)', 'Runtime (Overriding)'],
        rows: [
          ['Where', 'Same class (usually)', 'Parent/Interface & Subclass'],
          ['Parameters', 'Must differ', 'Must match exactly'],
          ['Resolved by', 'javac compiler', 'JVM at runtime (real object)'],
          ['Keyword', 'None', '@Override recommended']
        ]
      },
      mistakes: [
        'Writing `if (p instanceof CardPayment) ... else if (p instanceof UpiPayment) ...` instead of just calling `p.pay(cents)`.',
        'Confusing overloading (compile-time) with overriding (runtime) in interviews.',
        'Expecting `static` methods or fields to override dynamically — they only hide!'
      ]
    },
    practice: {
      task: 'Add a `WalletPayment` class implementing `PaymentGateway` and pass it into `checkout.process(...)` without touching `Checkout` at all.',
      solution: 'Create `class WalletPayment implements PaymentGateway` overriding `pay(int cents)` — `Checkout` works immediately!'
    },
    projectLink: { stage: 1, text: 'Stage 1 swaps Card/UPI/Wallet payments through one `PaymentGateway` reference.' },
    quiz: {
      question: 'In `PaymentGateway g = new UpiPayment(); g.pay(500);`, what decides which `pay()` implementation runs?',
      options: [
        'The actual runtime object on the Heap (`UpiPayment`) via dynamic method dispatch.',
        'The declared reference type (`PaymentGateway`).',
        'The alphabetical order of class names.'
      ],
      correctIndex: 0,
      explanation: 'Runtime polymorphism always dispatches overridden instance methods based on the real object class.'
    }
  },
  {
    id: 'java-abstraction-detail',
    title: 'OOP 4 · Abstraction (Hiding Complexity Behind Contracts)',
    level: 'Beginner',
    duration: '14 min',
    summary: 'Understand Abstraction deeply — what it means to show **only the essential WHAT** while hiding **all the messy HOW**, clearly contrasted against Encapsulation with audio and runnable code.',
    definition: 'Abstraction is the OOP principle of hiding complex internal implementation details and exposing only the essential features and simple contract a caller needs to use an object or service. In Java, abstraction is achieved using **interfaces** and **abstract classes**.',
    analogy: 'Think of driving a car or using a TV remote. You press the brake pedal to stop or press the volume button to make sound louder — that simple button is Abstraction (WHAT it does). You do not need to understand hydraulic fluid pressure or infrared circuit boards (HOW it works inside).',
    animation: {
      mode: 'pipeline',
      title: 'Abstraction: Showing Essential WHAT, Hiding Messy HOW',
      steps: [
        {
          nodes: [
            { id: 'u', label: 'OrderService', sub: 'Business Logic' },
            { id: 'i', label: 'InvoiceStorage', sub: 'WHAT: store(id, pdf)' },
            { id: 's', label: 'S3Storage', sub: 'HOW: IAM+TLS+Retry' },
            { id: 't', label: 'MemoryStorage', sub: 'HOW: HashMap Test' }
          ],
          activeIndex: 0,
          packet: { from: 0, to: 1, label: 'Simple Goal' },
          caption: 'Step 1 — OrderService just wants to save an invoice PDF. It should NOT deal with AWS buckets, TLS sockets, or retry loops.',
          audio: 'Welcome to Abstraction. Abstraction means showing only what a caller needs to know and hiding all the messy implementation details behind a clean contract. Think of pressing the brake pedal in a car: you only know it stops the car, you do not need to understand hydraulic brake lines.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'Interface Contract' },
          caption: 'Step 2 — We define a tiny interface `InvoiceStorage` with one essential method: `store(orderId, pdfBytes)`.',
          audio: 'In Java, we achieve abstraction using interfaces and abstract classes. Here we create a clean interface called InvoiceStorage containing only one essential method: store orderId and pdf bytes. That is the what.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Hide S3 Complexity' },
          caption: 'Step 3 — `S3InvoiceStorage` hides IAM credentials, TLS handshakes, bucket paths, and retry backoff inside it.',
          audio: 'In production, S3InvoiceStorage implements that contract. All the messy engineering details—IAM credentials, TLS encryption, AWS bucket paths, and retry logic—stay completely hidden inside that class. That is the how.'
        },
        {
          activeIndex: 3,
          packet: { from: 1, to: 3, label: 'Swap Easily!' },
          caption: 'Step 4 — In JUnit tests, swap in `InMemoryInvoiceStorage` (just a HashMap!) — runs offline in under 1 millisecond!',
          audio: 'Because OrderService only depends on the abstract interface, we can swap in InMemoryInvoiceStorage during unit tests. Tests run offline in less than one millisecond without needing real AWS keys.'
        },
        {
          activeIndex: 1,
          packet: { from: 0, to: 1, label: 'vs Encapsulation' },
          caption: 'Step 5 — Clear difference: Abstraction hides **HOW** (complexity via interfaces); Encapsulation hides **DATA** (private fields + validation).',
          audio: 'Here is the easiest way to never confuse Abstraction and Encapsulation in an interview. Encapsulation hides and protects data using private fields and validation. Abstraction hides complex implementation steps using interfaces and abstract classes.'
        },
        {
          activeIndex: 2,
          packet: { from: 1, to: 2, label: 'Real World Examples' },
          caption: 'Step 6 — Everywhere in Java: `List`, `Map`, JDBC `Connection`, Spring `JpaRepository`, and AWS `S3Client`.',
          audio: 'You already use abstraction every single day in Java. When you write List instead of ArrayList, or call Spring JpaRepository dot save, you are programming to an abstraction while Java and Spring hide the complex engine underneath.'
        }
      ]
    },
    pillars: {
      importance: 'Human minds cannot hold database socket protocols, encryption details, AND business checkout rules in mind all at once. Abstraction cuts complexity so large teams stay fast and bug-free.',
      why: 'Reduces coupling and makes swapping providers (S3 -> Google Cloud Storage, Stripe -> Razorpay, Real DB -> Fake Test Map) effortless.',
      where: ['`java.sql.Connection` (hides Postgres vs MySQL), `List<T>`, Spring `JpaRepository`, `InvoiceStorage`'],
      how: {
        intro: 'Complete runnable Java example comparing **Interface Abstraction** with two swappable implementations:',
        file: 'AbstractionDemo.java',
        lang: 'java',
        code: `import java.util.*;

// ABSTRACTION: exposes ONLY the essential WHAT
interface InvoiceStorage {
  String store(String orderId, String content);
}

// Hidden HOW #1 (Production S3 simulation)
class S3InvoiceStorage implements InvoiceStorage {
  @Override
  public String store(String orderId, String content) {
    // Hides IAM auth, TLS, bucket path, retry logic!
    return "s3://shopstream-invoices/" + orderId + ".pdf";
  }
}

// Hidden HOW #2 (Fast offline test double)
class InMemoryInvoiceStorage implements InvoiceStorage {
  private final Map<String, String> db = new HashMap<>();
  @Override
  public String store(String orderId, String content) {
    db.put(orderId, content);
    return "mem://" + orderId;
  }
}

public class AbstractionDemo {
  public static void main(String[] args) {
    InvoiceStorage prod = new S3InvoiceStorage();
    InvoiceStorage test = new InMemoryInvoiceStorage();
    System.out.println("Prod saved: " + prod.store("ORD-1", "PDF"));
    System.out.println("Test saved: " + test.store("ORD-1", "PDF"));
  }
}`,
        output: `Prod saved: s3://shopstream-invoices/ORD-1.pdf
Test saved: mem://ORD-1`
      },
      conditions: {
        useWhen: [
          'External I/O boundaries (databases, queues, payment APIs, cloud storage)',
          'Use **interface** for pure contracts; use **abstract class** when subclasses share non-public fields & base code'
        ],
        avoidWhen: ['Do NOT create meaningless `FooService` + `FooServiceImpl` pairs for tiny internal classes with no alternate implementation'],
        alternatives: 'Keep simple helpers concrete until a real swap/test boundary emerges.'
      }
    },
    deepGuide: {
      steps: [
        'Abstraction focuses on **WHAT** an object does, hiding **HOW** it does it.',
        'Interface = 100% pure contract (supports multiple implementation, `default` helpers).',
        'Abstract class = partial abstraction (can hold fields, constructors, concrete methods, and `abstract` methods; single `extends` only).',
        'Classic side-by-side: **Encapsulation** wraps data in a protective capsule (`private` fields); **Abstraction** presents a clean remote-control surface (`interface`).',
        'Real-world payoff: switching `S3InvoiceStorage` -> `GcsInvoiceStorage` touches zero lines inside `OrderService`.'
      ],
      table: {
        headers: ['Aspect', 'Abstraction', 'Encapsulation'],
        rows: [
          ['Goal', 'Hide complexity (HOW)', 'Protect data (private state)'],
          ['Focus', 'Design level (contract)', 'Implementation level (safety)'],
          ['Tools', 'interface, abstract class', 'private, validation, copies'],
          ['Analogy', 'Car brake pedal / TV remote', 'Bank vault + ATM PIN gate']
        ]
      },
      mistakes: [
        'Thinking Abstraction and Encapsulation mean the exact same thing — interviewers almost always ask you to distinguish them!',
        'Trying to instantiate an abstract class or interface directly (`new InvoiceStorage()` -> compile error!).'
      ]
    },
    practice: {
      task: 'Write an `abstract class Exporter` with a concrete `logStart()` method and an `abstract String export(String data)` method; implement `CsvExporter` and `JsonExporter`.',
      solution: 'Share common timestamp logging inside `abstract class Exporter` while forcing subclasses to implement `export()`.'
    },
    projectLink: { stage: 2, text: 'Stage 2 uses `JpaRepository` abstraction so services never touch raw JDBC sockets.' },
    quiz: {
      question: 'What is the clearest difference between **Abstraction** and **Encapsulation**?',
      options: [
        'Abstraction hides complex implementation steps behind a simple contract; Encapsulation hides and protects internal data.',
        'Abstraction uses `private` variables only; Encapsulation uses interfaces only.',
        'They are completely identical concepts with two names.'
      ],
      correctIndex: 0,
      explanation: 'Remember: Abstraction = remote control (WHAT), Encapsulation = locked vault (DATA safety).'
    }
  }
];
