# University Management System - Complete Project Details

This document describes the **implemented** University Management System in this repository. Every class, endpoint, table, field, command and behavior below was verified against the source code and the running PostgreSQL schema. Anything that is not part of the current code (for example authentication, pagination or automated integration tests) is explicitly listed as a limitation or a future improvement.

Table of contents:

1. [Project Overview](#1-project-overview)
2. [Technologies and Tools Used](#2-technologies-and-tools-used)
3. [Architecture](#3-architecture)
4. [Project Structure](#4-project-structure)
5. [Database Design](#5-database-design)
6. [Implementation Details](#6-implementation-details)
7. [How the Project Works](#7-how-the-project-works)
8. [Installation and Execution](#8-installation-and-execution)
9. [Testing and Validation](#9-testing-and-validation)
10. [Technical Challenges and Solutions](#10-technical-challenges-and-solutions)
11. [Limitations and Future Improvements](#11-limitations-and-future-improvements)
12. [Conclusion](#12-conclusion)
13. [Important Concepts to Defend](#13-important-concepts-to-defend)

---

## 1. Project Overview

### 1.1 What the project is

The University Management System is a **full-stack web application** for managing the core records of a university:

- **Departments** - academic units that students and professors belong to.
- **Students** - people enrolled in the university, each assigned to one department.
- **Professors** - teaching staff, each assigned to one department.
- **Courses** - courses taught by a professor.
- **Student profiles** - optional one-to-one extra information for a student (phone, address, date of birth).
- **Enrollments** - the link between a student and a course, with date, status and grade.

The backend is a **Spring Boot REST API** (`com.university`) backed by **PostgreSQL** database `univSystemDS`. The frontend is a **React + TypeScript + Vite** single-page application styled with **Tailwind CSS**. The two applications are separate processes: the API runs on port `8080`, the frontend on port `5173`, and they communicate over HTTP/JSON.

### 1.2 Problem it solves

Without a central system, department lists, student records, teaching assignments, course catalogs and enrollment results are usually kept in spreadsheets or separate files, which leads to duplicated data, inconsistent references and no enforcement of relationships. This application centralizes those records in one relational database and exposes a consistent CRUD interface (both API and UI) so that:

- a student can only be attached to an existing department;
- a course can only be attached to an existing professor;
- the same student cannot be enrolled twice in the same course;
- a student has at most one profile;
- records that are still referenced cannot be deleted accidentally;
- unique values (emails, student numbers, course codes, department names) cannot be duplicated.

### 1.3 Main objectives

- Demonstrate a clean **layered Spring Boot architecture** (controller -> service -> repository -> entity).
- Demonstrate **JPA/Hibernate relationship mapping**: many-to-one, one-to-many, one-to-one and a many-to-many relationship implemented through an explicit join entity.
- Expose a **REST API** with correct HTTP verbs and status codes.
- Persist everything in **PostgreSQL** with database-level integrity constraints.
- Consume the API from a **typed React/TypeScript SPA** with reusable components.
- Keep the code readable and defendable for an academic project.

### 1.4 Users and typical use cases

The application is designed for a single administrative operator (for example a registrar or department administrator). There is **no authentication or role system** in the current version; anyone who can reach the UI or the API can perform the operations.

Typical use cases:

- Register a new department, student, professor or course.
- Update existing records.
- Give a student a profile.
- Enroll a student in a course, then update the status or grade.
- Browse, search and filter the lists.
- See totals and recent activity on the dashboard.
- Delete records when they are no longer referenced.

### 1.5 Implemented feature list

| Area | Features implemented |
|---|---|
| Departments | List, view one, create, update, delete (blocked when students/professors exist) |
| Students | List, view one, create, update, delete (cascades profile and enrollments) |
| Professors | List, view one, create, update, delete (blocked when teaching courses) |
| Courses | List, view one, create, update, delete (blocked when enrollments exist) |
| Student profiles | Get by student, create, update (no separate delete endpoint) |
| Enrollments | List, view one, create, update (date/status/grade), delete |
| Dashboard | KPI totals, department directory with per-department counts, five most recent enrollments |
| UI | Sidebar navigation, global "add" call-to-action per page, searchable tables, modals, confirmation dialogs, loading/empty/error states |
| Backend concerns | DTO mapping, manual validation, duplicate detection, normalized values, centralized JSON error handling, CORS for the dev frontend |

---

## 2. Technologies and Tools Used

### 2.1 Backend technologies

| Technology | Version / scope | What it is and why it is used here |
|---|---|---|
| Java | 17 (`<java.version>17</java.version>`) | Language of the backend. The project compiles and runs on JDK 17 or newer. |
| Spring Boot | 4.2.0 (parent POM) | Provides auto-configuration, embedded server and dependency management. |
| Spring Web MVC | `spring-boot-starter-webmvc` | Exposes REST controllers, JSON serialization, exception handling, CORS. In Spring Boot 4 the MVC starter is named `spring-boot-starter-webmvc` (the old `spring-boot-starter-web` name is not used here). |
| Spring Data JPA | `spring-boot-starter-data-jpa` | Repository abstraction over JPA; derived query methods such as `existsByEmailIgnoreCase`. |
| Hibernate | Bundled with Spring Data JPA | JPA implementation that generates SQL and updates the schema. |
| PostgreSQL JDBC driver | `org.postgresql:postgresql` (runtime scope) | Database driver. |
| Lombok | optional dependency + annotation processors in `maven-compiler-plugin` | Generates getters/setters/constructors, keeping entities and DTOs short. |
| Maven Wrapper | `mvnw` / `mvnw.cmd` | Reproducible Maven builds without requiring a local Maven installation. |
| Jakarta Persistence API | `jakarta.persistence.*` | Annotations (`@Entity`, `@ManyToOne`, etc.) used by the entities. |
| JUnit 5 + Spring Boot Test | `spring-boot-starter-test` (test scope) | Enables the `@SpringBootTest` context-load test. |
| SLF4J / Logback | bundled | Logging (Spring Boot default). |

### 2.2 Frontend technologies

| Technology | Version / scope | What it is and why it is used here |
|---|---|---|
| React | 19.3.1 | Component-based UI library. |
| TypeScript | ~7.0.2 | Static typing for props, API data and form values. |
| Vite | 8.4.0 | Dev server with HMR and production bundler. |
| React plugin for Vite | `@vitejs/plugin-react` 6.x | JSX transform and React Fast Refresh. |
| Tailwind CSS | 3.4.19 | Utility-first styling, custom design tokens (colors, fonts). |
| PostCSS + Autoprefixer | `postcss` 8.x, `autoprefixer` 10.x | Tailwind processing pipeline. |
| Oxlint | 1.94.x (`npm run lint`) | Fast JavaScript/TypeScript linter configured in `.oxlintrc.json`. |
| Fetch API | browser built-in | HTTP calls to the backend (no Axios). |
| Node.js / npm | local toolchain | Installing dependencies and running Vite scripts. |

No frontend router library, global state library or UI component library is used. Navigation is a `useState` value, data is loaded per page with `useEffect`, and all UI components are written in the project.

### 2.3 Databases and tools

| Tool | Usage |
|---|---|
| PostgreSQL | Relational database server. |
| Database `univSystemDS` | The database configured in `application.properties`. Created with a case-sensitive quoted name (see section 8). |
| psql | Manual inspection/verification of schema and data during development. |
| PowerShell | Running the Maven wrapper, npm scripts and manual API test scripts on Windows. |
| Spring Boot Maven plugin | Packaging and running the executable JAR. |

### 2.4 Development / validation tooling

- **Maven Wrapper** for backend build lifecycle.
- **`tsc -b`** (strict TypeScript project build) + Vite build for frontend validation.
- **oxlint** for frontend linting.
- **Postman-style HTTP calls** were not committed; manual HTTP checks were executed with PowerShell `Invoke-RestMethod`/`Invoke-WebRequest` and direct `psql` queries during development.

---

## 3. Architecture

### 3.1 High-level architecture

The system is a classic **three-tier client/server application**:

1. **Presentation tier** - React SPA in `university-management-frontend/`. It renders pages, holds UI state, validates forms for user feedback and calls the REST API.
2. **Application tier** - Spring Boot API in `src/main/java/com/university/`. Controllers accept HTTP requests, services implement validation and business rules, repositories talk to the database through JPA.
3. **Data tier** - PostgreSQL database `univSystemDS` with six tables and integrity constraints.

```mermaid
flowchart LR
    U["Administrator<br/>(browser)"] -->|"HTTP :5173"| FE["React SPA<br/>Vite + TypeScript + Tailwind"]
    FE -->|"fetch JSON<br/>http://localhost:8080/api"| C["REST Controllers<br/>@RestController"]
    C --> S["Services<br/>validation + business rules"]
    S --> R["Repositories<br/>Spring Data JPA"]
    R --> H["Hibernate / JPA"]
    H -->|"JDBC"| DB[("PostgreSQL<br/>univSystemDS")]
```

### 3.2 Backend layered architecture

| Layer | Package | Responsibility | Examples |
|---|---|---|---|
| Presentation (REST) | `com.university.controller` | Map HTTP routes, read path/body data, return DTOs, set status codes. No business logic. | `StudentController`, `EnrollmentController` |
| Business | `com.university.service` | Validation, normalization, duplicate checks, existence checks, deletion rules, DTO mapping. | `StudentService`, `DepartmentService` |
| Persistence | `com.university.repository` | Data access only; Spring Data generates the queries. | `StudentRepository`, `EnrollmentRepository` |
| Domain model | `com.university.entity` | JPA entities that map to tables and define relationships. | `Student`, `Course`, `Enrollment` |
| Transport objects | `com.university.dto.*` | Request/response shapes decoupled from entities. | `StudentRequest`, `StudentResponse` |
| Cross-cutting | `com.university.exception` | Centralized conversion of exceptions to JSON responses. | `GlobalExceptionHandler`, `ResourceNotFoundException` |
| Configuration | `com.university.config` | Web configuration. | `CorsConfig` |

Dependency direction: controller -> service -> repository -> entity. Controllers never touch repositories directly; repositories never contain business rules.

### 3.3 Frontend architecture

```mermaid
flowchart TD
    MAIN["src/main.tsx"] --> APP["App.tsx<br/>page state + sidebar counts + add signal"]
    APP --> LAYOUT["AppLayout<br/>Header + Sidebar + main area"]
    APP --> PAGES["6 pages<br/>Dashboard, Departments, Students,<br/>Professors, Courses, Enrollments"]
    PAGES --> COMMON["common components<br/>DataTable, Modal, Drawer, ConfirmDialog,<br/>SearchBar, LoadingState, EmptyState, StatusText, Icon"]
    PAGES --> FORMS["feature forms<br/>DepartmentForm, StudentForm, ProfessorForm,<br/>CourseForm, EnrollmentForm, ProfileForm"]
    PAGES --> API["services/api.ts<br/>fetch wrapper + ApiError"]
    FORMS --> TYPES["types/*.ts<br/>TypeScript interfaces"]
    PAGES --> TYPES
    API -->|"HTTP/JSON"| BACKEND["Spring Boot API :8080"]
```

- `App.tsx` owns the current page (`PageKey`), a monotonically increasing `addSignal`, and the sidebar counts.
- Each page owns its own list data, loading/error state, search text, modal visibility and the currently edited/deleted record.
- Shared components receive data and callbacks through props; there is no context provider or external state store.
- `services/api.ts` is the single HTTP boundary; pages never call `fetch` directly.

### 3.4 Communication and contracts

- Base URL comes from `VITE_API_URL`, defaulting to `http://localhost:8080/api` in code.
- Data format is JSON in both directions; dates are ISO `YYYY-MM-DD` strings (Jackson default for `LocalDate`).
- HTTP methods: `GET` (read), `POST` (create), `PUT` (full update), `DELETE` (remove).
- Status codes: `200` for successful reads/updates, `201` for creates, `204` for deletes with no body, `400` for invalid input, `404` for missing resources, `409` for uniqueness/deletion conflicts, `500` for unexpected errors.
- Errors always use the same body shape: `{"status": <number>, "message": "<text>"}`.
- CORS is enabled for `http://localhost:5173` and `http://localhost:3000` on `/api/**` so the dev frontend can call the API cross-origin.

---

## 4. Project Structure

### 4.1 Repository root

```text
Univ_Management_System/
├── .gitattributes
├── .gitignore
├── HELP.md                 # Spring Initializr help file (listed in .gitignore)
├── README.md               # full project documentation with appendices
├── details.md              # this document
├── img.png                 # image asset at repository root, not referenced by app code
├── mvnw
├── mvnw.cmd
├── plan.md
├── pom.xml
├── project.md
├── src/
│   ├── main/
│   │   ├── java/com/university/
│   │   │   ├── UniversityManagementApplication.java
│   │   │   ├── config/
│   │   │   │   └── CorsConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── DepartmentController.java
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── ProfessorController.java
│   │   │   │   ├── CourseController.java
│   │   │   │   ├── EnrollmentController.java
│   │   │   │   └── StudentProfileController.java
│   │   │   ├── dto/
│   │   │   │   ├── department/DepartmentRequest.java
│   │   │   │   ├── department/DepartmentResponse.java
│   │   │   │   ├── student/StudentRequest.java
│   │   │   │   ├── student/StudentResponse.java
│   │   │   │   ├── professor/ProfessorRequest.java
│   │   │   │   ├── professor/ProfessorResponse.java
│   │   │   │   ├── course/CourseRequest.java
│   │   │   │   ├── course/CourseResponse.java
│   │   │   │   ├── studentprofile/ProfileRequest.java
│   │   │   │   ├── studentprofile/ProfileResponse.java
│   │   │   │   ├── enrollment/EnrollmentRequest.java
│   │   │   │   ├── enrollment/EnrollmentUpdateRequest.java
│   │   │   │   └── enrollment/EnrollmentResponse.java
│   │   │   ├── entity/
│   │   │   │   ├── Department.java
│   │   │   │   ├── Student.java
│   │   │   │   ├── StudentProfile.java
│   │   │   │   ├── Professor.java
│   │   │   │   ├── Course.java
│   │   │   │   ├── Enrollment.java
│   │   │   │   └── EnrollmentStatus.java
│   │   │   ├── exception/
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   └── ResourceNotFoundException.java
│   │   │   ├── repository/
│   │   │   │   ├── DepartmentRepository.java
│   │   │   │   ├── StudentRepository.java
│   │   │   │   ├── StudentProfileRepository.java
│   │   │   │   ├── ProfessorRepository.java
│   │   │   │   ├── CourseRepository.java
│   │   │   │   └── EnrollmentRepository.java
│   │   │   └── service/
│   │   │       ├── DepartmentService.java
│   │   │       ├── StudentService.java
│   │   │       ├── StudentProfileService.java
│   │   │       ├── ProfessorService.java
│   │   │       ├── CourseService.java
│   │   │       └── EnrollmentService.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/university/
│           └── UniversityManagementApplicationTests.java
└── university-management-frontend/
    ├── .env
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md            # Vite template readme
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.tsx
        ├── index.css
        ├── main.tsx
        ├── services/
        │   └── api.ts
        ├── types/
        │   ├── course.ts
        │   ├── department.ts
        │   ├── enrollment.ts
        │   ├── navigation.ts
        │   ├── professor.ts
        │   ├── student.ts
        │   └── studentProfile.ts
        ├── components/
        │   ├── common/
        │   │   ├── ConfirmDialog.tsx
        │   │   ├── DataTable.tsx
        │   │   ├── Drawer.tsx
        │   │   ├── EmptyState.tsx
        │   │   ├── Icon.tsx
        │   │   ├── LoadingState.tsx
        │   │   ├── Modal.tsx
        │   │   ├── SearchBar.tsx
        │   │   ├── StatusText.tsx
        │   │   └── styles.ts
        │   ├── forms/
        │   │   ├── CourseForm.tsx
        │   │   ├── DepartmentForm.tsx
        │   │   ├── EnrollmentForm.tsx
        │   │   ├── FormActions.tsx
        │   │   ├── ProfessorForm.tsx
        │   │   ├── ProfileForm.tsx
        │   │   └── StudentForm.tsx
        │   └── layout/
        │       ├── AppLayout.tsx
        │       ├── Header.tsx
        │       └── Sidebar.tsx
        └── pages/
            ├── Courses.tsx
            ├── Dashboard.tsx
            ├── Departments.tsx
            ├── Enrollments.tsx
            ├── Professors.tsx
            └── Students.tsx
```

Generated folders (`target/` on the backend, `node_modules/` and `dist/` on the frontend) exist locally but are build output, not source.

### 4.2 Important files and entry points

| File | Role |
|---|---|
| `pom.xml` | Maven project definition: Spring Boot 4.2.0 parent, Java 17, dependencies, Lombok annotation processing, Spring Boot plugin. |
| `src/main/java/com/university/UniversityManagementApplication.java` | Backend entry point: `@SpringBootApplication` + `SpringApplication.run(...)`. |
| `src/main/resources/application.properties` | Server port, DataSource, Hibernate settings. |
| `src/test/java/com/university/UniversityManagementApplicationTests.java` | The only automated test: context-load smoke test. |
| `university-management-frontend/index.html` | HTML shell; loads `/src/main.tsx`. |
| `university-management-frontend/src/main.tsx` | React entry point; mounts `<App />` into the root element. |
| `university-management-frontend/src/App.tsx` | Page navigation, add-button signal, sidebar counts. |
| `university-management-frontend/src/services/api.ts` | `API_URL`, `ApiError`, generic `request<T>`, `api.get/post/put/delete`, `getErrorMessage`. |
| `university-management-frontend/src/index.css` | Tailwind directives (`@tailwind base/components/utilities`) and base styling. |
| `university-management-frontend/vite.config.ts` | Minimal Vite configuration: React plugin only. No dev proxy is configured; the browser calls the API directly. |
| `university-management-frontend/tailwind.config.js` | Design tokens used by components: colors `canvas`, `surface`, `line`, `ink`, `muted`, `accent`, `accent-dark`, `navActive`; fonts `sans`, `heading`, `mono`; content globs. |
| `university-management-frontend/.env` | `VITE_API_URL=http://localhost:8080/api`. |
| `university-management-frontend/package.json` | Scripts: `dev`, `build` (`tsc -b && vite build`), `lint` (oxlint), `preview`. |

Notes:

- `HELP.md` is the Spring Initializr help file and is listed in `.gitignore`.
- `university-management-frontend/README.md` is the default Vite/React template readme, not project documentation.
- `img.png` is present at the repository root and is not referenced by the application source.

---

## 5. Database Design

### 5.1 Database and configuration

- Database engine: **PostgreSQL**.
- Database name: **`univSystemDS`** (case-sensitive; see the installation warning in section 8).
- Host/port: `localhost:5432`.
- Schema: default `public`.
- Hibernate DDL mode: `spring.jpa.hibernate.ddl-auto=update` (the schema is generated/updated from entities; there are no Flyway/Liquibase migrations).
- SQL logging: `spring.jpa.show-sql=true`, `spring.jpa.properties.hibernate.format_sql=true`.
- Dialect: `org.hibernate.dialect.PostgreSQLDialect`.
- Transactions: repository methods from `JpaRepository` are transactional (writes) / read-only transactional (reads), managed by Spring Data.

Configuration shape (the password is supplied through the `DB_PASSWORD` environment variable; a local fallback value is present in the file and must not be used in real deployments):

```properties
spring.application.name=UniversityManagementSystem
server.port=8080
spring.datasource.url=jdbc:postgresql://localhost:5432/univSystemDS
spring.datasource.username=postgres
spring.datasource.password=${DB_PASSWORD:<local-fallback>}
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
```

### 5.2 Tables (verified from the actual database)

Six base tables exist: `departments`, `students`, `student_profiles`, `professors`, `courses`, `enrollments`.

#### `departments`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `name` | `varchar(255)` | no | unique |
| `description` | `varchar(1000)` | no |  |

#### `students`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `first_name` | `varchar(255)` | no |  |
| `last_name` | `varchar(255)` | no |  |
| `email` | `varchar(255)` | no | unique |
| `student_number` | `varchar(255)` | no | unique |
| `department_id` | `bigint` | no | foreign key -> `departments.id` |

#### `student_profiles`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `phone_number` | `varchar(255)` | no |  |
| `address` | `varchar(255)` | no |  |
| `date_of_birth` | `date` | no |  |
| `student_id` | `bigint` | no | foreign key -> `students.id`, unique |

#### `professors`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `first_name` | `varchar(255)` | no |  |
| `last_name` | `varchar(255)` | no |  |
| `email` | `varchar(255)` | no | unique |
| `specialization` | `varchar(255)` | no |  |
| `department_id` | `bigint` | no | foreign key -> `departments.id` |

#### `courses`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `name` | `varchar(255)` | no |  |
| `code` | `varchar(255)` | no | unique |
| `description` | `varchar(1000)` | no |  |
| `credits` | `integer` | no |  |
| `professor_id` | `bigint` | no | foreign key -> `professors.id` |

#### `enrollments`

| Column | Type | Nullable | Constraints |
|---|---|---|---|
| `id` | `bigint` | no | primary key, identity (`BY DEFAULT`) |
| `enrollment_date` | `date` | no |  |
| `grade` | `varchar(255)` | **yes** |  |
| `status` | `varchar(255)` | no | check: `ENROLLED`, `COMPLETED`, `CANCELLED` |
| `student_id` | `bigint` | no | foreign key -> `students.id`, part of unique pair |
| `course_id` | `bigint` | no | foreign key -> `courses.id`, part of unique pair |

The unique pair is `(student_id, course_id)`: one student can be enrolled in a given course only once.

All foreign keys and unique constraints have Hibernate-generated names in PostgreSQL (for example `fkalgc33nsolpmegw14o3h6g6rr`, `uki0g6mfijtuh199nj653nva6j5`). They are not referenced by name in application code.

### 5.3 Indexes

The database contains only the indexes created implicitly:

- primary-key indexes on every `id`;
- unique indexes for `departments.name`, `students.email`, `students.student_number`, `professors.email`, `courses.code`, `student_profiles.student_id`, and the `(student_id, course_id)` pair on `enrollments`.

No additional/custom indexes were declared.

### 5.4 Relationships

| Relationship | Cardinality | Owning side | Notes |
|---|---|---|---|
| Department -> Students | one department to many students | `Student.department` (`@ManyToOne`, FK `department_id`) | Delete department blocked when students exist. |
| Department -> Professors | one department to many professors | `Professor.department` (`@ManyToOne`, FK `department_id`) | Delete department blocked when professors exist. |
| Professor -> Courses | one professor to many courses | `Course.professor` (`@ManyToOne`, FK `professor_id`) | Delete professor blocked when courses exist. |
| Student <-> StudentProfile | one-to-one | `StudentProfile.student` (`@OneToOne`, FK `student_id`, unique) | Inverse side `Student.profile` is `mappedBy`, `cascade = ALL`, `orphanRemoval = true`. |
| Student -> Enrollments | one student to many enrollments | `Enrollment.student` (`@ManyToOne`, FK `student_id`) | `Student.enrollments` cascades `ALL` + `orphanRemoval`. |
| Course -> Enrollments | one course to many enrollments | `Enrollment.course` (`@ManyToOne`, FK `course_id`) | Delete course blocked while enrollments exist. |
| Student <-> Course | many-to-many through `enrollments` | `Enrollment` join entity | The join table is an entity because it carries data (date, status, grade). |

### 5.5 ER diagram

```mermaid
erDiagram
    DEPARTMENTS ||--o{ STUDENTS : "has"
    DEPARTMENTS ||--o{ PROFESSORS : "has"
    PROFESSORS ||--o{ COURSES : "teaches"
    STUDENTS ||--o| STUDENT_PROFILES : "has"
    STUDENTS ||--o{ ENROLLMENTS : "enrolls"
    COURSES ||--o{ ENROLLMENTS : "includes"

    DEPARTMENTS {
        bigint id PK
        varchar name UK
        varchar description
    }
    STUDENTS {
        bigint id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar student_number UK
        bigint department_id FK
    }
    STUDENT_PROFILES {
        bigint id PK
        varchar phone_number
        varchar address
        date date_of_birth
        bigint student_id FK "unique"
    }
    PROFESSORS {
        bigint id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar specialization
        bigint department_id FK
    }
    COURSES {
        bigint id PK
        varchar name
        varchar code UK
        varchar description
        integer credits
        bigint professor_id FK
    }
    ENROLLMENTS {
        bigint id PK
        date enrollment_date
        varchar grade "nullable"
        varchar status "ENROLLED/COMPLETED/CANCELLED"
        bigint student_id FK
        bigint course_id FK
    }
```

`STUDENTS ||--o| STUDENT_PROFILES` means one student has zero or one profile. The unique constraint on `student_profiles.student_id` enforces the "one" side.

### 5.6 How the application uses the database

- Entities are annotated with `@Entity` and `@Table`, so Hibernate maps them to the six tables.
- Spring Data repositories generate SQL for CRUD and derived queries.
- The service layer fetches related entities (for example `departmentRepository.findById(...)`) before saving, so foreign keys always reference existing rows.
- DTO mapping reads related IDs inside the web request; Spring Boot's default "open session in view" keeps the persistence context available while the response is being written.
- No native SQL, stored procedures, views or triggers are used in application code.
- Example SQL that Hibernate executes on create (formatted): `insert into students (department_id, email, first_name, last_name, student_number, id) values (?, ?, ?, ?, ?, ?)`.

---

## 6. Implementation Details

### 6.1 Entities and annotations

Every entity uses `@Entity`, `@Table`, Lombok `@Getter/@Setter/@NoArgsConstructor/@AllArgsConstructor`, an identity primary key and explicit column constraints.

Representative annotations (excerpt, not the full class):

```java
@Entity
@Table(name = "students")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true)
    private String studentNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @OneToOne(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private StudentProfile profile;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Enrollment> enrollments;
}
```

The one-to-one owning side is `StudentProfile`:

```java
@OneToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "student_id", nullable = false, unique = true)
private Student student;
```

The many-to-many join entity:

```java
@Entity
@Table(
    name = "enrollments",
    uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"})
)
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate enrollmentDate;

    @Column
    private String grade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EnrollmentStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;
}
```

`EnrollmentStatus` is a Java enum with `ENROLLED`, `COMPLETED`, `CANCELLED`; `@Enumerated(EnumType.STRING)` stores the name as text, and Hibernate/PostgreSQL adds a check constraint for these values.

Other entity details:

- `Department` has `@Column(nullable = false, unique = true) name`, `@Column(nullable = false, length = 1000) description`, and inverse `@OneToMany(mappedBy = "department")` lists for students and professors.
- `Professor` has unique `email`, required `specialization`, `@ManyToOne` department, and inverse `courses`.
- `Course` has unique `code`, required `description` (length 1000), required `credits`, `@ManyToOne` professor, and inverse `enrollments`.
- No entity uses `@Version` (no optimistic locking) and there are no auditing columns.

### 6.2 Repositories

All repositories extend `JpaRepository<Entity, Long>`, inheriting `findAll`, `findById`, `save`, `delete`, `existsById`, etc. Each adds only the derived queries needed by the services.

| Repository | Custom methods |
|---|---|
| `DepartmentRepository` | `boolean existsByNameIgnoreCase(String name)` |
| `StudentRepository` | `existsByEmailIgnoreCase`, `existsByStudentNumberIgnoreCase`, `existsByDepartmentId` |
| `ProfessorRepository` | `existsByEmailIgnoreCase`, `existsByDepartmentId` |
| `CourseRepository` | `existsByCodeIgnoreCase`, `existsByProfessorId` |
| `StudentProfileRepository` | `Optional<StudentProfile> findByStudentId(Long studentId)`, `existsByStudentId` |
| `EnrollmentRepository` | `existsByStudentIdAndCourseId(Long, Long)`, `existsByCourseId` |

Spring Data derives the SQL from method names (for example `existsByEmailIgnoreCase` becomes a case-insensitive existence query).

### 6.3 Service layer: validation and business rules

Services are annotated with `@Service` and receive repositories through constructor injection. They are the only layer that creates/updates/deletes entities.

#### Common validation behavior

- Required strings are trimmed and rejected when `null` or blank with `IllegalArgumentException("<Field> is required.")`.
- Emails for students and professors are checked with the regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`; an invalid value throws `IllegalArgumentException`.
- Student numbers and course codes are converted to **uppercase**.
- Grades are trimmed and uppercased; a blank grade becomes `null`.
- Department/course description is limited to 1000 characters.
- Course credits must be between 1 and 12.
- Missing referenced IDs produce `IllegalArgumentException`; IDs that do not exist produce `ResourceNotFoundException`.

#### Rules per service

| Service | Create/update rules | Delete rules |
|---|---|---|
| `DepartmentService` | name and description required; description <= 1000 chars; name unique (case-insensitive). | Blocked if `existsByDepartmentId` is true for students or professors; DB violation also mapped to a conflict. |
| `StudentService` | first/last name, valid email, student number required; email/student number unique (case-insensitive); department must exist. | Allowed; `Student.profile` and `Student.enrollments` use `cascade = ALL`, `orphanRemoval = true`, so they are removed with the student. |
| `ProfessorService` | first/last name, valid email, specialization required; email unique; department must exist. | Blocked while courses reference the professor. |
| `CourseService` | name, code, description, credits required; credits 1..12; description <= 1000; code unique; professor must exist. | Blocked while enrollments reference the course. |
| `StudentProfileService` | student must exist; phone, address, date of birth required; only one profile per student. | No delete endpoint; profile is removed by the student cascade. |
| `EnrollmentService` | student and course must exist; enrollment date and status required; grade optional; duplicate `(student, course)` rejected. | Allowed; enrollment is a join entity with no dependents. |

Representative service excerpt (duplicate checks plus DB safety net):

```java
public StudentResponse create(StudentRequest request) {
    String firstName = validateRequired(request.getFirstName(), "Student first name");
    String lastName = validateRequired(request.getLastName(), "Student last name");
    String email = validateEmail(request.getEmail());
    String studentNumber = validateStudentNumber(request.getStudentNumber());
    Department department = getDepartmentOrThrow(request.getDepartmentId());

    if (studentRepository.existsByEmailIgnoreCase(email)) {
        throw new IllegalStateException("Student email already exists: " + email);
    }
    if (studentRepository.existsByStudentNumberIgnoreCase(studentNumber)) {
        throw new IllegalStateException("Student number already exists: " + studentNumber);
    }

    Student student = new Student();
    // ... set fields ...
    try {
        return toResponse(studentRepository.save(student));
    } catch (DataIntegrityViolationException ex) {
        throw new IllegalStateException("Student email or student number already exists.");
    }
}
```

The same pattern is used everywhere: **pre-check first** (friendly message, specific field), then **catch `DataIntegrityViolationException`** as a last line of defense in case of a race or a constraint the pre-check does not cover.

Uniqueness checks on update ignore the record's own current value:

```java
if (!student.getEmail().equalsIgnoreCase(email)
        && studentRepository.existsByEmailIgnoreCase(email)) {
    throw new IllegalStateException("Student email already exists: " + email);
}
```

Enrollment creation:

```java
if (enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
    throw new IllegalStateException("Student is already enrolled in this course.");
}
```

Deletion protection example:

```java
public void delete(Long id) {
    Department department = getDepartmentOrThrow(id);
    if (studentRepository.existsByDepartmentId(id)
            || professorRepository.existsByDepartmentId(id)) {
        throw new IllegalStateException(
            "Department cannot be deleted because students or professors are assigned to it.");
    }
    try {
        departmentRepository.delete(department);
    } catch (DataIntegrityViolationException ex) {
        throw new IllegalStateException(
            "Department cannot be deleted because students or professors are assigned to it.");
    }
}
```

### 6.4 DTOs

DTOs are plain Lombok classes with no JPA annotations. Request DTOs contain input fields; response DTOs contain `id` plus the scalar fields and the foreign key ID (never a nested entity, which avoids lazy-loading and recursion problems).

| DTO | Fields |
|---|---|
| `DepartmentRequest` / `DepartmentResponse` | `name`, `description` / `id`, `name`, `description` |
| `StudentRequest` / `StudentResponse` | `firstName`, `lastName`, `email`, `studentNumber`, `departmentId` / same + `id` |
| `ProfessorRequest` / `ProfessorResponse` | `firstName`, `lastName`, `email`, `specialization`, `departmentId` / same + `id` |
| `CourseRequest` / `CourseResponse` | `name`, `code`, `description`, `credits`, `professorId` / same + `id` |
| `ProfileRequest` / `ProfileResponse` | `phoneNumber`, `address`, `dateOfBirth` / `id`, `studentId`, `phoneNumber`, `address`, `dateOfBirth` |
| `EnrollmentRequest` | `studentId`, `courseId`, `enrollmentDate`, `status`, `grade` |
| `EnrollmentUpdateRequest` | `enrollmentDate`, `status`, `grade` (student/course are fixed after creation) |
| `EnrollmentResponse` | `id`, `studentId`, `courseId`, `enrollmentDate`, `status`, `grade` |

Example response:

```json
{
  "id": 1,
  "firstName": "Amina",
  "lastName": "Benali",
  "email": "amina.benali@example.com",
  "studentNumber": "STU-001",
  "departmentId": 1
}
```

### 6.5 Controllers and REST API

Each controller is annotated `@RestController` + `@RequestMapping("/api/<resource>")`, uses constructor injection and delegates directly to a service.

Example controller method:

```java
@PostMapping
@ResponseStatus(HttpStatus.CREATED)
public StudentResponse create(@RequestBody StudentRequest request) {
    return studentService.create(request);
}
```

#### Endpoint table (28 endpoints)

| # | Method | Path | Request body | Success | Response body |
|---|---|---|---|---|---|
| 1 | GET | `/api/departments` | - | 200 | `DepartmentResponse[]` |
| 2 | GET | `/api/departments/{id}` | - | 200 | `DepartmentResponse` |
| 3 | POST | `/api/departments` | `DepartmentRequest` | 201 | `DepartmentResponse` |
| 4 | PUT | `/api/departments/{id}` | `DepartmentRequest` | 200 | `DepartmentResponse` |
| 5 | DELETE | `/api/departments/{id}` | - | 204 | empty |
| 6 | GET | `/api/students` | - | 200 | `StudentResponse[]` |
| 7 | GET | `/api/students/{id}` | - | 200 | `StudentResponse` |
| 8 | POST | `/api/students` | `StudentRequest` | 201 | `StudentResponse` |
| 9 | PUT | `/api/students/{id}` | `StudentRequest` | 200 | `StudentResponse` |
| 10 | DELETE | `/api/students/{id}` | - | 204 | empty |
| 11 | GET | `/api/professors` | - | 200 | `ProfessorResponse[]` |
| 12 | GET | `/api/professors/{id}` | - | 200 | `ProfessorResponse` |
| 13 | POST | `/api/professors` | `ProfessorRequest` | 201 | `ProfessorResponse` |
| 14 | PUT | `/api/professors/{id}` | `ProfessorRequest` | 200 | `ProfessorResponse` |
| 15 | DELETE | `/api/professors/{id}` | - | 204 | empty |
| 16 | GET | `/api/courses` | - | 200 | `CourseResponse[]` |
| 17 | GET | `/api/courses/{id}` | - | 200 | `CourseResponse` |
| 18 | POST | `/api/courses` | `CourseRequest` | 201 | `CourseResponse` |
| 19 | PUT | `/api/courses/{id}` | `CourseRequest` | 200 | `CourseResponse` |
| 20 | DELETE | `/api/courses/{id}` | - | 204 | empty |
| 21 | GET | `/api/enrollments` | - | 200 | `EnrollmentResponse[]` |
| 22 | GET | `/api/enrollments/{id}` | - | 200 | `EnrollmentResponse` |
| 23 | POST | `/api/enrollments` | `EnrollmentRequest` | 201 | `EnrollmentResponse` |
| 24 | PUT | `/api/enrollments/{id}` | `EnrollmentUpdateRequest` | 200 | `EnrollmentResponse` |
| 25 | DELETE | `/api/enrollments/{id}` | - | 204 | empty |
| 26 | GET | `/api/students/{studentId}/profile` | - | 200 | `ProfileResponse` |
| 27 | POST | `/api/students/{studentId}/profile` | `ProfileRequest` | 201 | `ProfileResponse` |
| 28 | PUT | `/api/students/{studentId}/profile` | `ProfileRequest` | 200 | `ProfileResponse` |

There is **no** `DELETE` endpoint for profiles, and there is no `/api/profiles` root resource.

Example requests:

```http
POST /api/enrollments
Content-Type: application/json

{
  "studentId": 1,
  "courseId": 1,
  "enrollmentDate": "2026-09-01",
  "status": "ENROLLED",
  "grade": null
}
```

```http
PUT /api/enrollments/1
Content-Type: application/json

{
  "enrollmentDate": "2026-09-01",
  "status": "COMPLETED",
  "grade": "a"
}
```

The service normalizes the grade to `"A"`.

### 6.6 Exception handling

`GlobalExceptionHandler` is a `@RestControllerAdvice` that converts exceptions into the uniform `{status, message}` JSON body.

| Exception | HTTP status | Message source |
|---|---|---|
| `ResourceNotFoundException` | 404 | Exception message (for example "Student not found with id: 99") |
| `IllegalArgumentException` | 400 | Validation message |
| `IllegalStateException` | 409 | Conflict/business-rule message |
| `DataIntegrityViolationException` | 409 | Generic "The operation conflicts with existing data." |
| `HttpMessageNotReadableException` | 400 | "Malformed request body. Please check the field formats." |
| `MethodArgumentTypeMismatchException` | 400 | "Invalid value for parameter: <name>" |
| `NoResourceFoundException` | 404 | "Resource not found." |
| `Exception` (fallback) | 500 | "An unexpected error occurred." |

`ResourceNotFoundException` is a small custom runtime exception in `com.university.exception`.

Example error response:

```json
{
  "status": 409,
  "message": "Student is already enrolled in this course."
}
```

### 6.7 CORS configuration

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173", "http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
    }
}
```

Because the frontend is served from `http://localhost:5173` and the API from `http://localhost:8080`, the browser treats every call as cross-origin. This configuration allows the dev frontend to perform simple and preflight requests.

### 6.8 Frontend implementation

#### API client (`src/services/api.ts`)

- `API_URL` = `import.meta.env.VITE_API_URL` or `http://localhost:8080/api`.
- `ApiError` extends `Error` and carries `status`.
- `request<T>(path, options)`:
  - performs `fetch` with `Content-Type: application/json` when a body is sent;
  - returns `undefined` for `204 No Content`;
  - parses the JSON body otherwise;
  - on a non-2xx response, reads the backend `message` (or a generic fallback) and throws `ApiError(status, message)`;
  - on network failure, throws `ApiError(0, 'Network error. Please check the backend connection.')`.
- Exposed helpers: `api.get<T>(path)`, `api.post<T>(path, body)`, `api.put<T>(path, body)`, `api.delete(path)`.
- `getErrorMessage(error)` returns `error.message` for `ApiError`/`Error`, otherwise a generic string.

#### Application shell (`src/App.tsx`)

```tsx
const [page, setPage] = useState<PageKey>('dashboard')
const [addSignal, setAddSignal] = useState(0)
const [counts, setCounts] = useState<Record<PageKey, number>>(emptyCounts)
```

- `refreshCounts` runs five parallel `GET` requests (`/departments`, `/students`, `/professors`, `/courses`, `/enrollments`) with `Promise.all` and stores their lengths; failures are ignored because counters are non-critical.
- `handleNavigate(page)` changes the page and resets `addSignal` to `0`.
- The header's primary action label comes from a `ctaLabels` map. Clicking it increments `addSignal`; the active page listens for a change and opens its create form. This lets one button in the layout control forms owned by different pages without sharing form state.
- Pages call `onDataChanged={refreshCounts}` after a successful create/update/delete so the sidebar counters stay in sync.

#### Pages

All list pages follow the same structure:

1. state: list data, loading, load error, search text, form open/mode/editing, submitting/error, delete target/confirming/error;
2. `useEffect` on mount loads the entity list and any related lists needed for names/select options (`Promise.all`);
3. `useEffect` on `addSignal` opens the create modal when it becomes greater than zero;
4. `useMemo` builds lookup maps (`id -> entity`) and the filtered list;
5. `DataTable` renders rows, edit/delete action buttons;
6. `Modal` hosts the create/update form; `ConfirmDialog` hosts deletion; errors from the API are displayed inside the modal/dialog;
7. after a successful mutation, the page reloads its data and notifies `App`.

Page-specific behavior:

- **Dashboard**: loads students, professors, courses, departments and enrollments in parallel; shows four KPI cards (`Total Students`, `Total Professors`, `Total Courses`, `Total Departments`) with "Quick Open" navigation; shows a Department Directory (first five departments with student/professor counts) and Recent Enrollments (sorted by descending `id`, first five, with student name, course code/name, status and date).
- **Departments**: table of departments with description and related counts; create/update/delete; a row opens a detail drawer listing the department's assigned students and professors.
- **Students**: table of students with department names; a row opens a detail drawer showing the student profile and an enrollment overview. The drawer loads `GET /api/students/{id}/profile`; a **404** is treated as "no profile yet", not as an error, and the drawer offers the create-profile form (the profile form itself opens in a modal). Profile create/update uses the profile endpoints. Student deletion warns that profile and enrollments are removed.
- **Professors**: table with department names and related course counts; a detail drawer lists the courses taught; create/update/delete.
- **Courses**: table with professor names and enrolled-student counts; a detail drawer lists enrolled students with status/grade; create/update/delete (credits 1-12).
- **Enrollments**: table resolving student and course labels from lookup maps; search matches student first/last name, student number, course name and course code; a status dropdown filters by `ENROLLED`/`COMPLETED`/`CANCELLED`; create requires student and course; update only edits date, status and grade.

#### Reusable components

| Component | Purpose |
|---|---|
| `AppLayout` | Sidebar + header + page content shell. |
| `Sidebar` | Navigation items with active styling and live counts. |
| `Header` | Page title area and the primary "add" call-to-action. |
| `DataTable<T>` | Generic typed table (`Column<T>` definitions, row keys, empty state). |
| `Modal` | Centered dialog for create/update forms. |
| `Drawer` | Side panel for record detail views (department, student, professor, course). |
| `ConfirmDialog` | Delete confirmation with error display and busy state. |
| `SearchBar` | Controlled search input. |
| `LoadingState` / `EmptyState` | Feedback states. |
| `StatusText` | Colored label for `ENROLLED`/`COMPLETED`/`CANCELLED`. |
| `Icon` | Inline SVG icon set (`IconName` union). |
| `FormActions` | Shared submit/cancel buttons with busy label. |
| `styles.ts` | Shared Tailwind class strings (`cardClass`, `inputClass`, `primaryButton`, `errorText`, etc.). |

Forms are controlled components: each holds its field values in `useState`, reports errors from its own client-side checks, and submits typed values to the parent page. Server-side validation remains authoritative; client-side checks are for immediate feedback.

#### Styling

- Tailwind utilities with custom tokens from `tailwind.config.js` (`bg-canvas`, `bg-surface`, `border-line`, `text-ink`, `text-muted`, `text-accent`, `bg-navActive`, etc.).
- Fonts: **Public Sans** for body text, **Plus Jakarta Sans** for headings, **JetBrains Mono** for numeric/date data.
- `src/index.css` contains the three Tailwind directives and base element styles.

### 6.9 TypeScript types

The frontend mirrors the response DTOs:

```ts
export interface Student {
  id: number
  firstName: string
  lastName: string
  email: string
  studentNumber: string
  departmentId: number
}
```

`enrollment.ts` also exports the status union/constant list used by the filter and the form. `navigation.ts` exports `PageKey` (`'dashboard' | 'departments' | 'students' | 'professors' | 'courses' | 'enrollments'`).

### 6.10 Business logic summary

| Rule | Where enforced |
|---|---|
| Required fields and formats | service layer (`validate...` helpers), with client-side checks in forms |
| Email format | regex in `StudentService` / `ProfessorService` |
| Unique department name, student email/number, professor email, course code | service pre-checks + DB unique constraints |
| One profile per student | service pre-check + DB unique constraint on `student_profiles.student_id` |
| One enrollment per student/course | service pre-check + DB unique constraint `(student_id, course_id)` |
| Department deletion blocked with students/professors | `DepartmentService.delete` + FK constraints |
| Professor deletion blocked with courses | `ProfessorService.delete` + FK constraint |
| Course deletion blocked with enrollments | `CourseService.delete` + FK constraint |
| Student deletion cascades profile and enrollments | JPA cascade/orphan removal |
| Uppercase student numbers, course codes, grades | service normalization |
| Blank grade becomes `null` | `EnrollmentService.normalizeGrade` |
| Credits limited to 1..12 | `CourseService.validateCredits` |
| Description limited to 1000 characters | `DepartmentService` / `CourseService` |

No authorization rules exist; every endpoint is open to any caller that can reach the server.

---

## 7. How the Project Works

### 7.1 Startup sequence

1. `UniversityManagementApplication.main` starts Spring Boot.
2. Spring creates the application context: controllers, services, repositories, `CorsConfig`, `GlobalExceptionHandler`.
3. Spring Data JPA creates repository proxies; Hibernate initializes the `EntityManagerFactory`.
4. `application.properties` supplies the DataSource (`jdbc:postgresql://localhost:5432/univSystemDS`, user `postgres`, password from `DB_PASSWORD`/fallback).
5. Hibernate connects and, because of `ddl-auto=update`, verifies/creates/updates the six tables and constraints.
6. The embedded servlet container (Tomcat) listens on port `8080`; endpoints become available under `/api`.
7. Separately, `npm run dev` starts Vite on port `5173`, serving `index.html` and transforming `src/main.tsx` on demand.

### 7.2 Frontend boot and navigation

1. `index.html` loads `src/main.tsx`, which mounts `App`.
2. `App` starts on the `dashboard` page and runs `refreshCounts` once to populate sidebar counters.
3. Clicking a sidebar item calls `setPage(...)`; React re-renders the matching page and unmounts the previous one.
4. Clicking the header primary action increments `addSignal`; the active page's effect opens its create modal.
5. Each page loads its data on mount (and after mutations), showing a loading state first, then a table or an empty state; API failures display an error message.

### 7.3 End-to-end example: create a student

```mermaid
sequenceDiagram
    participant U as Administrator
    participant FE as React SPA
    participant C as StudentController
    participant S as StudentService
    participant R as StudentRepository
    participant DB as PostgreSQL

    U->>FE: Fill student form and submit
    FE->>C: POST /api/students (JSON)
    C->>S: create(StudentRequest)
    S->>S: trim + validate names, email, student number
    S->>R: existsByEmailIgnoreCase / existsByStudentNumberIgnoreCase
    R->>DB: SELECT ...
    S->>R: findById(departmentId)
    R->>DB: SELECT departments ...
    alt duplicate or invalid
        S-->>C: IllegalArgumentException / IllegalStateException
        C-->>FE: 400 / 409 {status, message}
        FE-->>U: Show error in the modal
    else valid
        S->>R: save(student)
        R->>DB: INSERT INTO students ...
        S-->>C: StudentResponse
        C-->>FE: 201 Created (JSON)
        FE->>FE: close modal, reload students, refresh sidebar counts
        FE-->>U: Updated table
    end
```

### 7.4 Other flows

- **Enroll a student**: the enrollment form requires selecting a student and course; `POST /api/enrollments` validates both exist and that the pair is new. The API stores the date, status and optional grade. The table displays names resolved from maps.
- **Update an enrollment**: `PUT /api/enrollments/{id}` only accepts date, status, grade. Student/course cannot be changed after creation.
- **Create/update a profile**: from the Students page, the drawer calls `GET /api/students/{studentId}/profile`. If it returns 404, the UI shows the empty profile state. Submitting calls `POST` (first time) or `PUT` (existing), then reloads the profile.
- **Delete a record**: the UI opens `ConfirmDialog`, calls `DELETE`, and either removes the row/reloads or shows the conflict message (for example a department still referenced by students).
- **Dashboard refresh**: the dashboard loads all five lists independently of the sidebar counters; it uses only in-memory data for KPI values, department counts and recent enrollments (no additional aggregate endpoint).
- **Error propagation**: HTTP errors become `ApiError` in the client; pages either render the message at page level (load errors) or inside the modal/dialog (mutation errors).

### 7.5 Data integrity across layers

- The UI restricts selects to existing related records (departments, professors, students, courses) to reduce bad requests.
- The service layer re-checks existence and uniqueness with friendly messages.
- The database is the final authority: PK/unique/FK/check constraints reject anything that slips through (for example two concurrent duplicate requests), and the global handler converts those violations into `409` JSON responses rather than stack traces.

---

## 8. Installation and Execution

### 8.1 Prerequisites

- JDK 17 or newer (the project targets Java 17).
- PostgreSQL server running locally on port `5432`.
- Node.js and npm (modern LTS recommended; Vite 8 requires a current Node version).
- Windows PowerShell, or a POSIX shell for `./mvnw`.

### 8.2 Create the database

The JDBC URL uses the mixed-case name `univSystemDS`. PostgreSQL folds **unquoted** identifiers to lowercase, so create the database with **quotes** to preserve the exact name:

```sql
CREATE DATABASE "univSystemDS";
```

Or from a shell:

```bash
createdb -U postgres -h localhost "univSystemDS"
```

If you create it unquoted (`CREATE DATABASE univSystemDS;`), the real name becomes `univsystemds` and the default JDBC URL will not match. Either create it quoted as above or change `spring.datasource.url` to the lowercase name.

### 8.3 Configure credentials

The DataSource username is `postgres`; the password is read from the `DB_PASSWORD` environment variable, with a local fallback value in `application.properties`. Set the variable rather than relying on the fallback:

```powershell
# PowerShell
$env:DB_PASSWORD = "<your-postgres-password>"
```

```bash
# Bash
export DB_PASSWORD="<your-postgres-password>"
```

Other settings (`server.port`, database URL, Hibernate DDL mode) are in `src/main/resources/application.properties` and can be changed there or overridden with Spring Boot environment variables.

### 8.4 Run the backend

From the repository root:

```powershell
.\mvnw.cmd spring-boot:run
```

```bash
./mvnw spring-boot:run
```

The API starts at `http://localhost:8080/api`. Hibernate updates the schema on startup, so an empty database is initialized automatically.

Alternative: build a JAR and run it:

```powershell
.\mvnw.cmd clean package -DskipTests
java -jar target\Univ_Management_System-0.0.1-SNAPSHOT.jar
```

```bash
./mvnw clean package -DskipTests
java -jar target/Univ_Management_System-0.0.1-SNAPSHOT.jar
```

### 8.5 Run the frontend

```powershell
cd university-management-frontend
npm install
npm run dev
```

Vite serves the SPA at `http://localhost:5173`. The `.env` file points it to `http://localhost:8080/api`; keep the backend on port `8080` or update `VITE_API_URL`.

Production build and preview:

```powershell
npm run build     # tsc -b && vite build -> outputs dist/
npm run preview   # serves the built app locally
```

Lint:

```powershell
npm run lint      # oxlint
```

### 8.6 Ports and URLs

| Service | URL |
|---|---|
| Backend API | `http://localhost:8080/api` |
| Frontend dev server | `http://localhost:5173` |
| PostgreSQL | `localhost:5432`, database `univSystemDS` |

If port `5173` is taken, Vite automatically picks another port; in that case either use the port printed by Vite and add it to `CorsConfig.allowedOrigins`, or free port `5173`. The backend port is fixed by `server.port=8080`.

### 8.7 Quick start sequence

1. Start PostgreSQL.
2. Create `"univSystemDS"` if it does not exist.
3. Set `DB_PASSWORD`.
4. Run `.\mvnw.cmd spring-boot:run` from the repository root.
5. In another terminal, run `npm install` and `npm run dev` in `university-management-frontend`.
6. Open `http://localhost:5173`.

---

## 9. Testing and Validation

### 9.1 Automated tests in the repository

The backend contains exactly one test class:

```java
@SpringBootTest
class UniversityManagementApplicationTests {

    @Test
    void contextLoads() {
    }
}
```

- It is a **smoke test**: it starts the full Spring context (controllers, services, repositories, DataSource, Hibernate). If the application context cannot be built, it fails.
- Because it builds the real context, it requires the configured PostgreSQL database to be reachable and the credentials to be valid.
- Run it with:

```powershell
.\mvnw.cmd test
```

- Note: `clean package` runs this test too; use `-DskipTests` only when you intentionally want to skip it.
- There are **no** MockMvc tests, repository tests or Testcontainers setups in the repository, and no frontend unit/end-to-end tests.

### 9.2 Manual validation performed during development

The API was exercised against the real running backend and PostgreSQL during development with PowerShell HTTP calls and `psql` checks. The scripts were temporary and are **not committed** to the repository, so they are not part of the build. The scenarios covered:

| Area | Checks performed | Expected result |
|---|---|---|
| Departments CRUD | Create, list, get, update, delete | 201/200/204; persisted rows |
| Department uniqueness | Duplicate name (including case variants) | 409 conflict |
| Department deletion rule | Delete while students/professors exist | 409 conflict |
| Students CRUD | Create, list, get, update, delete | 201/200/204 |
| Student uniqueness | Duplicate email; duplicate student number | 409 conflict |
| Student normalization | Lowercase student number stored uppercase | Uppercase value |
| Student cascade | Delete student with profile and enrollments | Dependents removed |
| Professors CRUD | Create, list, get, update, delete | 201/200/204 |
| Professor uniqueness | Duplicate email | 409 conflict |
| Professor deletion rule | Delete while teaching courses | 409 conflict |
| Courses CRUD | Create, list, get, update, delete | 201/200/204 |
| Course uniqueness | Duplicate code (including case variants) | 409 conflict |
| Course validation | Missing fields; credits outside 1..12 | 400 |
| Course deletion rule | Delete while enrollments exist | 409 conflict |
| Profile CRUD | Create, get, update; second profile for same student | 201/200; 409 |
| Profile missing | Get profile for student without one | 404 |
| Enrollment CRUD | Create, list, get, update, delete | 201/200/204 |
| Enrollment uniqueness | Same student/course twice | 409 conflict |
| Enrollment update | Change date/status/grade; lowercase grade stored uppercase | 200; normalized grade |
| Invalid IDs | GET/PUT/DELETE with nonexistent IDs | 404 |
| Malformed input | Bad JSON; invalid path/query type | 400 |
| Persistence | Direct `psql` row counts/lookups after API operations | Matches API state |
| Frontend integration | Vite dev server serves the app; API calls succeed cross-origin | HTML/JS served; CORS GET + OPTIONS preflight allowed |

A representative result: direct SQL counts matched the records created by the test scenario (departments, students, professors, courses, enrollments and profiles all counted), and cleanup restored the tables.

### 9.3 Frontend validation

- `npm run build` runs the strict TypeScript build (`tsc -b`) and Vite production build. It completed successfully with 45 transformed modules and generated `dist/index.html`, `dist/assets/index-<hash>.css` and `dist/assets/index-<hash>.js`.
- `tsc -b` enforces `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` and bundler module resolution (`tsconfig.app.json`), so type errors and unused imports fail the build.
- The dev server was started and confirmed to serve `index.html` and the transformed React entry module.
- Cross-origin integration was checked: a `GET` from the Vite origin and an `OPTIONS` preflight both succeeded against the API with the configured CORS rules.
- Form-level checks exist in the client (required fields, email shape, credits range, etc.), but they are UX aids; the backend remains authoritative.

### 9.4 What is not covered

- No automated API/controller integration tests are committed.
- No automated frontend tests.
- No code coverage measurement (no JaCoCo or similar configured).
- No CI pipeline.

For an academic defense, describe the automated test honestly (context-load smoke test) and the manual/scripted validation as **development-time verification**, not as a committed test suite.

---

## 10. Technical Challenges and Solutions

These are real issues encountered and resolved while building this project.

### 10.1 Spring Boot 4 MVC starter naming

**Problem:** Spring Boot 4 renamed the MVC starter to `spring-boot-starter-webmvc`. Reusing the older starter name from Boot 3 examples does not describe the same Boot 4 dependency set, so the project must use the current artifact to obtain the intended MVC/Jackson/servlet container combination.

**Solution:** `pom.xml` depends on `spring-boot-starter-webmvc` (alongside `spring-boot-starter-data-jpa`), which matches the Boot 4.2.0 dependency model used by this project.

### 10.2 Browser CORS failures between Vite and the API

**Problem:** the SPA runs on `http://localhost:5173` while the API runs on `http://localhost:8080`. Browsers block cross-origin calls unless the server explicitly allows them, so frontend requests failed even though the API worked via direct HTTP clients.

**Solution:** `CorsConfig` implements `WebMvcConfigurer` and allows `/api/**` from the two dev origins (`5173`, `3000`) for `GET`, `POST`, `PUT`, `DELETE` and `OPTIONS`. This also covers preflight requests.

### 10.3 Avoiding entity recursion and lazy-loading leaks in JSON

**Problem:** returning JPA entities directly would serialize bidirectional associations (for example student -> enrollments -> student), risking infinite recursion and exposing more data than needed. Lazy associations can also fail outside an open persistence context.

**Solution:** dedicated request/response DTOs. Responses contain scalar fields plus foreign-key IDs, and services map entities to DTOs explicitly. This keeps the JSON flat and predictable, avoids cycles, and decouples the API contract from the entity model.

### 10.4 Mapping database conflicts to meaningful HTTP responses

**Problem:** duplicate values, unique-constraint violations and deletion conflicts would otherwise produce generic 500 errors or expose SQL details. Relying only on pre-checks is also unsafe under concurrency.

**Solution:** services perform friendly pre-checks (`existsBy...`) and also catch `DataIntegrityViolationException` around `save`/`delete`. `GlobalExceptionHandler` maps `IllegalArgumentException` to 400, `IllegalStateException` and `DataIntegrityViolationException` to 409, and unknown exceptions to a generic 500. The client always receives `{status, message}`.

### 10.5 Referential integrity when deleting parent records

**Problem:** deleting a department, professor or course that is still referenced by other rows would violate foreign keys and fail at the database with an opaque error.

**Solution:** explicit existence checks in the service layer (`existsByDepartmentId`, `existsByProfessorId`, `existsByCourseId`) reject the operation with a clear 409 message, while the FK constraints and the catch block remain as the final safety net. Student deletion is intentionally different: profile and enrollments are configured with `cascade = ALL` and `orphanRemoval = true`, so the student and its dependents are removed together.

### 10.6 Modeling many-to-many with extra data

**Problem:** students and courses have a many-to-many relationship, but the relationship itself carries data (enrollment date, status, grade). A plain `@ManyToMany` join table cannot hold those fields cleanly.

**Solution:** an explicit `Enrollment` entity with two `@ManyToOne` associations and a unique constraint on `(student_id, course_id)`. This models the join as a first-class record that can be created, updated and deleted independently, and the database enforces "one enrollment per student per course".

### 10.7 One-to-one uniqueness

**Problem:** a student must have at most one profile, and the relationship must be navigable from the student.

**Solution:** `StudentProfile` owns the foreign key with `@OneToOne` + `@JoinColumn(unique = true)`; `Student.profile` is the inverse side (`mappedBy`) with cascade and orphan removal. A second profile is rejected by the service pre-check and the unique constraint.

### 10.8 "No profile" is a normal state, not an error

**Problem:** the profile endpoint returns 404 when a student has no profile yet. Treating that as a page-level error would make a normal state look broken.

**Solution:** the Students page catches the API error, checks `error instanceof ApiError && error.status === 404`, and renders the "no profile" state with a create form. Other errors are still surfaced normally.

### 10.9 Strict TypeScript build failures

**Problem:** the frontend build uses `tsc -b` with `noUnusedLocals`/`noUnusedParameters`, and an unused import (for example an unused button style constant in a dialog component) caused the production build to fail even though the dev server seemed fine.

**Solution:** removed the unused import and treated `npm run build` (not just `npm run dev`) as the completion check. This keeps the codebase clean under strict settings.

### 10.10 Test orchestration with a long-running backend

**Problem:** API validation requires the Spring Boot server to stay alive while many HTTP calls run. In this environment, long-running foreground servers were terminated by the command timeout, interrupting test runs.

**Solution:** validation was organized as a single script that starts the backend JAR, waits for the port to accept connections, runs all HTTP checks, stops the process and frees the port. This makes the verification repeatable within one command. (These scripts were temporary and are not part of the repository.)

### 10.11 Database name case sensitivity

**Problem:** PostgreSQL folds unquoted SQL identifiers to lowercase. Creating the database with `CREATE DATABASE univSystemDS;` produces `univsystemds`, which does not match the mixed-case `univSystemDS` in the JDBC URL.

**Solution:** the database is created with a quoted name (`CREATE DATABASE "univSystemDS";`), or the JDBC URL is adjusted to the actual lowercase name. The configured schema was verified against the correct database (six tables present).

---

## 11. Limitations and Future Improvements

### 11.1 Current limitations

| Area | Limitation |
|---|---|
| Security | No authentication, authorization, roles or password handling. All endpoints are public. |
| Transport security | Plain HTTP; no TLS configured. |
| API pagination | List endpoints return the entire table (`findAll()`), no paging or sorting parameters. |
| Search/filtering | Implemented client-side after loading all rows; no server-side query parameters. |
| Profile deletion | No `DELETE` profile endpoint; a profile can only be removed together with its student. |
| Grade validation | Grade is a free-text string normalized to uppercase; no allowed-grade list or numeric GPA calculation. |
| Enrollment rules | No capacity limits, prerequisites, credit-load limits, semester/term model or schedule conflict detection. |
| Schema management | `ddl-auto=update`; no versioned migrations (Flyway/Liquibase). |
| Data auditing | No `createdAt`/`updatedAt`, no `@Version` optimistic locking, no history. |
| Secrets | `application.properties` contains a local fallback database password; production should rely only on environment variables/secret storage. |
| CORS | Hard-coded to localhost dev origins. |
| Error details | The global handler returns messages but not field-level error collections or correlation IDs. |
| Automated tests | Only the context-load smoke test is committed; no MockMvc/Testcontainers/frontend tests, no coverage reporting, no CI. |
| Performance | No custom indexes beyond constraints; no fetch-join optimization for list mapping; no caching. |
| API docs | No OpenAPI/Swagger generation. |
| Deployment | No Docker/Compose files or production profile; designed to run locally. |

### 11.2 Realistic future improvements

- Add **Spring Security** with login and role-based access (admin vs read-only staff), plus secure password storage.
- Introduce **Flyway** migrations and replace `ddl-auto=update`.
- Add **pagination/sorting** and server-side search/filter parameters to list endpoints.
- Add a **profile delete** endpoint and define its behavior (delete only the profile, keep the student).
- Validate grades against an allowed scale, compute GPA, and add enrollment rules (capacity, prerequisites, term).
- Add **Bean Validation** (`spring-boot-starter-validation`) annotations or keep service validation and add field-level error payloads.
- Add **MockMvc integration tests** and **Testcontainers** for PostgreSQL, plus frontend tests with Vitest/Testing Library.
- Add **OpenAPI** documentation and a generated API client.
- Add **Docker Compose** (PostgreSQL + backend + frontend) for reproducible setup.
- Introduce `createdAt`/`updatedAt` auditing and `@Version` optimistic locking for concurrent edits.
- Move all secrets to environment variables and add production-safe CORS configuration.
- Consider disabling `spring.jpa.open-in-view` and using transactional service methods with fetch joins for DTO mapping.

---

## 12. Conclusion

The University Management System is a complete, working full-stack application that covers the full lifecycle of the core university records: departments, students, professors, courses, profiles and enrollments. The backend applies a clear layered architecture with DTO boundaries, service-level validation and centralized error handling, while the relational model enforces uniqueness, foreign keys, a one-to-one profile and a unique student/course enrollment pair. The frontend provides a typed, component-based administration UI that consumes the REST API, keeps navigation and counters in sync, and handles loading, empty, conflict and "no profile" states.

The project is intentionally scoped: it has no authentication, pagination or automated integration suite, and those gaps are documented rather than hidden. Within that scope, the implementation is consistent end to end, verified against a real PostgreSQL schema and exercised through manual HTTP and UI checks, making it suitable for demonstration and for the technical defense described below.

---

## 13. Important Concepts to Defend

### 13.1 Layered architecture and separation of concerns

**Concept:** Each layer has one responsibility: controllers handle HTTP, services handle business rules, repositories handle persistence, entities model data.

**In this project:** `StudentController` only maps routes and calls `StudentService`; `StudentService` validates and enforces uniqueness; `StudentRepository` only declares `existsBy...` queries; `Student` maps the table.

**Why it matters:** changes localize (for example a new validation rule goes in the service), controllers stay thin, and repositories remain reusable.

### 13.2 Dependency injection and inversion of control

**Concept:** Spring creates and wires objects instead of classes constructing their dependencies.

**In this project:** services and controllers use constructor injection (`StudentService(StudentRepository, DepartmentRepository)`); `@Service`, `@RestController`, `@Repository` (via Spring Data) and `@Configuration` are Spring-managed beans.

**Why it matters:** testability, loose coupling and a single wiring configuration.

### 13.3 DTO pattern

**Concept:** Separate transport objects from persistence entities.

**In this project:** `StudentRequest`/`StudentResponse`, `EnrollmentRequest`/`EnrollmentUpdateRequest`/`EnrollmentResponse`, etc. Response DTOs expose foreign-key IDs instead of entity graphs.

**Why it matters:** avoids infinite JSON recursion, prevents lazy-loading failures, hides internal fields, and lets request/response shapes evolve independently.

### 13.4 JPA/Hibernate ORM

**Concept:** Map Java objects to relational tables and let the ORM generate SQL.

**In this project:** `@Entity` + `@Table` classes map to the six tables; `@Column(nullable=false, unique=true, length=...)` shapes constraints; Hibernate generates DDL (with `ddl-auto=update`) and DML.

**Why it matters:** removes boilerplate JDBC code while keeping the relational model explicit.

### 13.5 Entity relationships (owning vs inverse side)

**Concept:** In JPA, the owning side holds the foreign key; the inverse side uses `mappedBy` and is not stored separately.

**In this project:** `Student.department` (`@ManyToOne`, owning) vs `Department.students` (`@OneToMany(mappedBy="department")`); `Enrollment.student`/`Enrollment.course` are owning many-to-one sides; `Student.enrollments` and `Course.enrollments` are inverse.

**Why it matters:** only the owning side changes the FK; misunderstanding this causes surprising updates or missing columns.

### 13.6 One-to-one mapping

**Concept:** A one-to-one relationship with a unique foreign key, where one side owns the key.

**In this project:** `StudentProfile.student` owns `student_id` (`unique = true`); `Student.profile` is `mappedBy="student"` with cascade and orphan removal.

**Why it matters:** the unique constraint enforces "at most one profile", and cascade/orphan removal keeps lifecycle aligned with the student.

### 13.7 Many-to-many through a join entity

**Concept:** When the relationship has attributes, model the join table as an entity instead of `@ManyToMany`.

**In this project:** `Enrollment` links `Student` and `Course` with `enrollmentDate`, `status`, `grade`, and a unique `(student_id, course_id)` constraint.

**Why it matters:** the enrollment is a real business record that can be updated and queried; a plain join table could not hold these fields cleanly.

### 13.8 Cascade types and orphan removal

**Concept:** Cascading propagates operations (persist/remove) from parent to children; orphan removal deletes children no longer referenced.

**In this project:** `Student.profile` and `Student.enrollments` use `cascade = CascadeType.ALL` and `orphanRemoval = true`; deleting a student removes profile and enrollments.

**Why it matters:** it expresses the real lifecycle rule and prevents orphaned rows. Other relationships deliberately do not cascade, which is why parent deletions are blocked instead.

### 13.9 Fetch types and lazy loading

**Concept:** `LAZY` loads an association on first access; `EAGER` loads it immediately.

**In this project:** all `@ManyToOne` and the owning `@OneToOne` are `FetchType.LAZY`. Services map to DTOs inside the request, where Spring Boot's default open-session-in-view keeps the persistence context available.

**Why it matters:** avoids unnecessary joins on every read; also explains why DTO mapping is done in the service/web request. A stricter production variant would use transactional service methods and fetch joins.

### 13.10 Repository pattern and derived queries

**Concept:** Spring Data generates repository implementations and derives queries from method names.

**In this project:** `existsByEmailIgnoreCase`, `existsByStudentIdAndCourseId`, `findByStudentId`, `existsByDepartmentId`, plus inherited CRUD from `JpaRepository`.

**Why it matters:** no hand-written SQL for simple access patterns; method names document intent.

### 13.11 REST principles and HTTP semantics

**Concept:** Resources are identified by URLs; standard methods express intent; status codes communicate outcomes; the API is stateless.

**In this project:** six resource paths under `/api`; `GET` (200), `POST` (201), `PUT` (200), `DELETE` (204); 400/404/409/500 for failures; no session state is kept between requests.

**Why it matters:** predictable clients, cache/proxy friendliness, and clear error handling.

### 13.12 Request validation and error contracts

**Concept:** Validate at the boundary and return consistent errors.

**In this project:** manual validation in services (`IllegalArgumentException` -> 400, `IllegalStateException` -> 409, `ResourceNotFoundException` -> 404), a global `@RestControllerAdvice` producing `{status, message}`, and client-side form checks for UX.

**Why it matters:** the API never leaks stack traces, errors are machine-readable, and the UI can display meaningful messages.

### 13.13 Database constraints and referential integrity

**Concept:** The database enforces correctness independently of application code.

**In this project:** primary keys (identity), unique constraints (department name, emails, student number, course code, profile student, enrollment pair), foreign keys, and a check constraint for the status enum.

**Why it matters:** protects against races and bugs; the service pre-checks provide friendly messages, while the constraints guarantee integrity.

### 13.14 Transactions and persistence context

**Concept:** A transaction groups database work; the persistence context tracks managed entities and flushes changes.

**In this project:** Spring Data repository methods are transactional; services load an entity, modify it, and call `save` (persist for new entities, merge for existing ones), and Hibernate flushes changes, relying on dirty checking. DTO mapping occurs while the persistence context is open during the request.

**Why it matters:** explains why updates work without explicit SQL and why lazy access during mapping succeeds in this configuration.

### 13.15 React state, props and hooks

**Concept:** State is local to a component; props pass data/callbacks down; hooks manage state and side effects.

**In this project:** `App` owns page/counts/addSignal; pages own lists and form state; `useEffect` loads data; `useMemo` builds lookup maps and filtered lists; `useCallback` stabilizes handlers.

**Why it matters:** lifting state to the right component avoids duplication and keeps the UI predictable without an external state library.

### 13.16 Controlled forms and conditional rendering

**Concept:** Form inputs are driven by React state and re-rendered on change; UI sections render conditionally on state.

**In this project:** all forms (`StudentForm`, `CourseForm`, `EnrollmentForm`, `ProfileForm`, etc.) are controlled; modals, drawers, loading states, empty states and error banners render based on booleans/values.

**Why it matters:** enables validation, editing existing records (pre-filled initial values), and consistent UX.

### 13.17 TypeScript typing and generics

**Concept:** Static types catch errors at build time; generics make reusable components type-safe.

**In this project:** interfaces mirror response DTOs; `ApiError` carries `status`; `DataTable<T>` and `Column<T>` are generic; `api.get<T>` returns `Promise<T>`; strict compiler options enforce cleanliness.

**Why it matters:** refactors are safer and API shape mismatches surface during `tsc -b`.

### 13.18 Vite, Tailwind and the build pipeline

**Concept:** Vite serves/bundles the app; Tailwind generates utility CSS from scanned class names.

**In this project:** `vite.config.ts` uses the React plugin; `tailwind.config.js` defines tokens and content globs; `npm run build` runs `tsc -b && vite build` and outputs hashed assets in `dist/`.

**Why it matters:** fast development with HMR, strict type checking in the production build, and a small utility-based stylesheet.

### 13.19 CORS

**Concept:** Browsers enforce the same-origin policy; the server must opt in to cross-origin requests.

**In this project:** `CorsConfig` allows `/api/**` from the Vite origin, including `OPTIONS` preflight.

**Why it matters:** without it, the separate frontend/backend deployment cannot call the API from the browser even though direct HTTP clients succeed.

### 13.20 Identity generation and schema evolution

**Concept:** `GenerationType.IDENTITY` delegates ID generation to the database; `ddl-auto=update` synchronizes schema from entities.

**In this project:** every `id` is a `bigint` identity column (`BY DEFAULT`); Hibernate creates/updates tables and constraints at startup.

**Why it matters:** simple, database-managed IDs; however, `ddl-auto=update` is a development convenience, and a production system should use versioned migrations.
