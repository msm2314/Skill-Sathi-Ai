export const tracks = [
  {
    id: "java",
    title: "Java Backend",
    icon: "{ }",
    focus: "Building APIs and services",
    skills: [
      "Java & collections",
      "SQL & data modeling",
      "Spring Boot & REST",
      "Testing & deployment",
    ],
    resources: [
      [
        { title: "Oracle Java Tutorials: Collections", url: "https://docs.oracle.com/javase/tutorial/collections/" },
        { title: "Dev.java: Learn Java Language", url: "https://dev.java/learn/" },
      ],
      [
        { title: "PostgreSQL Tutorial: SQL & Modeling", url: "https://www.postgresql.org/docs/current/tutorial.html" },
        { title: "SQLBolt: Interactive SQL Lessons", url: "https://sqlbolt.com/" },
      ],
      [
        { title: "Spring Guides: Building a RESTful Web Service", url: "https://spring.io/guides/gs/rest-service" },
        { title: "Spring Boot Reference Documentation", url: "https://docs.spring.io/spring-boot/index.html" },
      ],
      [
        { title: "JUnit 5 User Guide", url: "https://junit.org/junit5/docs/current/user-guide/" },
        { title: "Spring Guides: Testing the Web Layer", url: "https://spring.io/guides/gs/testing-web" },
      ],
    ],
    projects: [
      {
        title: "Job Application Tracker",
        brief: "Build a REST API that tracks applications by company, status, and deadline.",
        description:
          "Design and build a production-style backend service for job seekers to manage their application pipeline. You will model companies, roles, application statuses (Applied, Interview, Offer, Rejected), and follow-up deadlines in a relational database, expose clean REST endpoints with pagination, filtering, and bean validation, and write automated integration tests covering happy paths and error responses.",
        techStack: ["Java 21", "Spring Boot", "Spring Data JPA", "PostgreSQL", "JUnit 5"],
        milestones: [
          "Model applications and statuses",
          "Implement CRUD, filters, and validation",
          "Add integration tests and document the API",
        ],
      },
      {
        title: "Inventory Service",
        brief: "Track products and stock movements with a relational database.",
        description:
          "Build a transactional inventory management API that prevents negative stock levels and records an audit trail of every stock movement (restock, reservation, adjustment). You will design normalized tables with foreign keys, write database migrations, implement low-stock alert queries, and test concurrent or invalid stock updates.",
        techStack: ["Java", "Spring Boot", "Flyway", "SQL", "MockMvc"],
        milestones: [
          "Design the schema and migrations",
          "Implement stock updates and low-stock queries",
          "Test invalid updates and publish setup instructions",
        ],
      },
    ],
  },
  {
    id: "android",
    title: "Android with Kotlin",
    icon: "▯",
    focus: "Building mobile experiences",
    skills: [
      "Kotlin fundamentals",
      "Jetpack Compose",
      "Room & app state",
      "Testing & release",
    ],
    resources: [
      [
        { title: "Kotlin Official Tour", url: "https://kotlinlang.org/docs/kotlin-tour-welcome.html" },
        { title: "Android Basics with Compose: Kotlin", url: "https://developer.android.com/courses/android-basics-compose/course" },
      ],
      [
        { title: "Jetpack Compose Tutorial", url: "https://developer.android.com/develop/ui/compose/tutorial" },
        { title: "Thinking in Compose", url: "https://developer.android.com/develop/ui/compose/mental-model" },
      ],
      [
        { title: "Save data in a local database using Room", url: "https://developer.android.com/training/data-storage/room" },
        { title: "Guide to App Architecture & State", url: "https://developer.android.com/topic/architecture" },
      ],
      [
        { title: "Testing your Compose layout", url: "https://developer.android.com/develop/ui/compose/testing" },
        { title: "Prepare your Android app for release", url: "https://developer.android.com/studio/publish/preparing" },
      ],
    ],
    projects: [
      {
        title: "Habit Tracker",
        brief: "Build a Compose app that records habits and shows weekly streaks.",
        description:
          "Create an offline-first Android app using Kotlin and Jetpack Compose where users can create daily habits, check off completions, and view their current and longest weekly streaks. You will structure the app with ViewModel and StateFlow, persist habit logs in Room, handle configuration changes cleanly, and record a walkthrough demo.",
        techStack: ["Kotlin", "Jetpack Compose", "Room", "ViewModel", "Material 3"],
        milestones: [
          "Sketch the screens and model habits",
          "Persist entries with Room",
          "Test state restoration and record a demo",
        ],
      },
      {
        title: "Expense Log",
        brief: "Capture expenses offline and group spending by category.",
        description:
          "Build a personal finance tracker that works completely offline. Users can log expenses with amount, category, date, and notes, filter transactions by month or category, and view category totals. You will implement form validation, reactive Room queries with Flow, and unit/UI tests.",
        techStack: ["Kotlin", "Jetpack Compose", "Room", "Kotlin Flow", "JUnit"],
        milestones: [
          "Build a Compose entry form",
          "Save and filter expenses locally",
          "Test input validation and document the app",
        ],
      },
    ],
  },
  {
    id: "python",
    title: "Python Data",
    icon: "∿",
    focus: "Analyzing data and finding patterns",
    skills: [
      "Python fundamentals",
      "pandas & data cleaning",
      "SQL & visualization",
      "Analysis & reporting",
    ],
    resources: [
      [
        { title: "The Official Python Tutorial", url: "https://docs.python.org/3/tutorial/" },
        { title: "Real Python: Python Basics", url: "https://realpython.com/" },
      ],
      [
        { title: "pandas: 10 minutes to pandas", url: "https://pandas.pydata.org/docs/user_guide/10min.html" },
        { title: "Kaggle: Data Cleaning Course", url: "https://www.kaggle.com/learn/data-cleaning" },
      ],
      [
        { title: "Matplotlib Tutorials", url: "https://matplotlib.org/stable/tutorials/index.html" },
        { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/" },
      ],
      [
        { title: "Jupyter Notebook Documentation", url: "https://docs.jupyter.org/en/latest/" },
        { title: "Seaborn User Guide & Tutorial", url: "https://seaborn.pydata.org/tutorial.html" },
      ],
    ],
    projects: [
      {
        title: "Mobility Demand Dashboard",
        brief: "Find peak travel hours using a public trip dataset.",
        description:
          "Analyze a real-world urban trip dataset (such as bike-share or taxi rides) to uncover peak demand hours, weekday vs. weekend patterns, and popular routes. You will clean timestamps and missing coordinates in pandas, aggregate metrics by hour and day, and build clear visualizations with documented assumptions and limitations.",
        techStack: ["Python", "pandas", "Matplotlib", "Seaborn", "Jupyter"],
        milestones: [
          "Import data and document missing values",
          "Aggregate trips by hour and weekday",
          "Publish charts with findings and limitations",
        ],
      },
      {
        title: "Sales Data Quality Report",
        brief: "Audit a sales dataset and quantify duplicate and missing records.",
        description:
          "Build a reproducible data auditing pipeline that ingests raw CSV sales exports, checks schema constraints, detects duplicate order IDs, flags outliers and missing customer fields, and outputs an executive summary report with actionable data-cleaning recommendations.",
        techStack: ["Python", "pandas", "SQLite", "Markdown"],
        milestones: [
          "Define validation rules",
          "Summarize issues by category",
          "Export a reproducible report",
        ],
      },
    ],
  },
  {
    id: "react",
    title: "React Frontend",
    icon: "✳",
    focus: "Designing interactive web interfaces",
    skills: [
      "HTML, CSS & accessibility",
      "JavaScript & TypeScript",
      "React & state",
      "Testing & deployment",
    ],
    resources: [
      [
        { title: "MDN: Learn Web Development (HTML & CSS)", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development" },
        { title: "web.dev: Learn Accessibility", url: "https://web.dev/learn/accessibility" },
      ],
      [
        { title: "javascript.info: The Modern JavaScript Tutorial", url: "https://javascript.info/" },
        { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
      ],
      [
        { title: "React Official Docs: Learn React", url: "https://react.dev/learn" },
        { title: "React Docs: Managing State", url: "https://react.dev/learn/managing-state" },
      ],
      [
        { title: "Testing Library: React Testing", url: "https://testing-library.com/docs/react-testing-library/intro/" },
        { title: "Vercel: Deploying React & Next.js Apps", url: "https://vercel.com/docs" },
      ],
    ],
    projects: [
      {
        title: "Study Planner",
        brief: "Create a responsive planner with a weekly schedule and local persistence.",
        description:
          "Build an accessible, responsive study planner web application where learners can add tasks by subject, assign them to days of the week, filter by completion status, and persist everything in localStorage. You will focus on semantic HTML, keyboard navigation, clean state management, and deploying the live app.",
        techStack: ["React", "TypeScript", "CSS Grid", "localStorage", "Testing Library"],
        milestones: [
          "Build accessible task entry and layout",
          "Add filtering and persist state",
          "Test keyboard flows and deploy the app",
        ],
      },
      {
        title: "Open Library Explorer",
        brief: "Search books through the Open Library API and save a reading list.",
        description:
          "Create a book discovery interface powered by the public Open Library Search API. Users can search by title or author with debounced input, inspect loading/empty/error states gracefully, view book metadata, and curate a persistent personal reading list.",
        techStack: ["React", "TypeScript", "Fetch API", "Open Library API"],
        milestones: [
          "Build search with loading and error states",
          "Add book details and a saved list",
          "Test empty results and publish a demo",
        ],
      },
    ],
  },
];

export const durations = [4, 8, 12];
export const levels = ["New to it", "Practicing", "Can apply it"];
export const phases = [
  ["Learn the foundations", "Practice with small exercises and write down what you can explain."],
  ["Build a small feature", "Apply the basics to a small feature and check it with sample inputs."],
  ["Complete a project", "Use Project Lab milestones to build a working project and record your decisions."],
  ["Polish and publish", "Test edge cases, document setup, and add evidence to your portfolio."],
];
