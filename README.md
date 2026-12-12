# University Management System

A full-stack academic project that manages the core records of a university: departments,
students, professors, courses, student profiles, and course enrollments. The backend is a
Spring Boot REST API that stores everything in PostgreSQL; the frontend is a React +
TypeScript single-page application that consumes that API.

The project is intentionally kept simple and readable — no authentication, no microservices —
so every layer (entity, repository, service, controller, UI) can be explained during an
academic presentation. An optional Docker deployment is included for running the full stack.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Architecture](#architecture)
5. [Project Structure](#project-structure)
6. [Database Design](#database-design)
7. [Relationships Explained](#relationships-explained)
8. [Deletion Rules and Cascades](#deletion-rules-and-cascades)
9. [API Reference](#api-reference)
10. [Validation Rules](#validation-rules)
11. [Error Handling](#error-handling)
12. [Frontend Guide](#frontend-guide)
13. [Getting Started](#getting-started)
14. [Docker Deployment](#docker-deployment)
15. [Testing Performed](#testing-performed)
16. [Design Decisions](#design-decisions)
17. [Scope and Limitations](#scope-and-limitations)
18. [Appendix A — Relationship Reference (for diagrams)](#appendix-a--relationship-reference-for-diagrams)
19. [Appendix B — Layer-by-Layer Reference](#appendix-b--layer-by-layer-reference)
20. [Appendix C — REST API Mapping](#appendix-c--rest-api-mapping)

---

## Overview

A university is organized into **departments**. Each department has **students** and
**professors**. A professor teaches **courses**, and a course can have many students
**enrolled** in it. Each student may optionally have exactly one **profile** with personal
contact details.

The system exposes CRUD operations for every one of these records, with the exception that a
student profile is created/updated through the student it belongs to and is removed together
with that student.

All business rules are enforced in the backend, so the same rules apply no matter which client
calls the API.

---

## Features

- Department management (create, read, update, delete).
- Student management linked to a department.
- Professor management linked to a department.
- Course management linked to a professor.
- One-to-one student profile management.
- Course enrollment management with status and optional grade.
- Prevent duplicate records (unique names, emails, student numbers, course codes).
- Prevent duplicate enrollments of the same student in the same course.
- Protect data integrity: entities referenced by others cannot be deleted.
- Cascade cleanup of a student's profile and enrollments when the student is deleted.
- Search and filtering in the frontend (by text and by department/status).
- Loading, empty, and error states throughout the UI.
- Responsive dashboard with live totals and recent activity.
- Consistent JSON error contract for the whole API.

---

## Technology Stack

| Layer          | Technology                                                        |
| -------------- | ----------------------------------------------------------------- |
| Language       | Java 17 target (runs on newer JDKs), TypeScript                    |
| Backend        | Spring Boot 4.2.0, Spring MVC, Spring Data JPA                    |
| Persistence    | Hibernate ORM, PostgreSQL 18                                       |
| Build tool     | Maven (with Maven Wrapper `mvnw`)                                  |
| Boilerplate    | Lombok (`@Getter`, `@Setter`, `@NoArgsConstructor`, etc.)          |
| Database driver| PostgreSQL JDBC driver                                             |
| Frontend       | React 19, TypeScript, Vite                                         |
| Styling        | Tailwind CSS v3 with custom design tokens                          |
| HTTP client    | Browser `fetch` wrapped in a small typed API client                |

No extra libraries beyond the standard Spring Boot starters and the Vite/React/Tailwind
toolchain are used.

---

## Architecture

The backend follows the classic layered Spring Boot architecture:

```
HTTP request
    |
    v
Controller  (@RestController)        -> maps URL + HTTP method to a service call
    |
    v
Service     (@Service)               -> validation, business rules, transactions
    |
    v
Repository  (JpaRepository)          -> database access through derived queries
    |
    v
Entity      (@Entity)                -> mapped to a PostgreSQL table
```

DTOs (`Request` / `Response` records-as-plain-classes) sit between the HTTP layer and the
entities. Controllers never return JPA entities directly, which avoids lazy-loading problems
and recursive JSON serialization (for example `Department -> Student -> Department`).

The frontend talks to the backend over JSON:

```
React page -> services/api.ts -> fetch -> http://localhost:8080/api/... -> Spring Boot
```

`services/api.ts` centralizes the base URL, JSON serialization, and error extraction so every
page behaves consistently.

---

## Project Structure

```
Univ_Management_System/
|-- pom.xml
|-- mvnw, mvnw.cmd
|-- project.md                     # original assignment specification
|-- plan.md                        # project plan derived from the specification
|-- README.md
|-- src/main/java/com/university/
|   |-- UniversityManagementApplication.java
|   |-- config/
|   |   `-- CorsConfig.java        # allows the Vite dev server origins
|   |-- controller/                # REST endpoints
|   |-- dto/                       # request and response objects per feature
|   |-- entity/                    # JPA entities and EnrollmentStatus enum
|   |-- exception/                 # ResourceNotFoundException + handler
|   |-- repository/                # Spring Data JPA interfaces
|   `-- service/                   # business logic and validation
|-- src/main/resources/
|   `-- application.properties     # server + PostgreSQL configuration
`-- university-management-frontend/
    |-- index.html
    |-- package.json
    |-- tailwind.config.js
    |-- .env                       # VITE_API_URL
    `-- src/
        |-- App.tsx                # page navigation and shared state
        |-- services/api.ts        # typed fetch wrapper
        |-- types/                 # TypeScript models
        |-- components/
        |   |-- common/            # Icon, Modal, Drawer, DataTable, etc.
        |   |-- forms/             # one form per feature
        |   `-- layout/            # Sidebar, Header, AppLayout
        `-- pages/                 # Dashboard, Departments, Students, ...
```

---

## Database Design

Database name: **`univSystemDS`**.

Six tables are created by Hibernate (`spring.jpa.hibernate.ddl-auto=update`):

```
departments
    1        *
    |--------< students >--------1 student_profiles
    |             |
    |             | *                       * 
    |             |--------< enrollments >--------|
    |                      |                     |
    |                      | *                   | 1
    |                      v                     v
    |                   courses <-------------- professors
    |                                               ^
    |                     *                         | *
    `--------------------< (department_id) ---------`
```

Read it as:

- one department has many students; one department has many professors;
- one professor teaches many courses;
- many students enroll in many courses (through `enrollments`);
- one student has at most one profile.

### Entities and columns

**Department** (`departments`)

| Column        | Type          | Constraints                  |
| ------------- | ------------- | ---------------------------- |
| `id`          | bigint        | primary key, identity        |
| `name`        | varchar       | not null, unique             |
| `description` | varchar(1000) | not null                     |

**Student** (`students`)

| Column           | Type    | Constraints                              |
| ---------------- | ------- | ---------------------------------------- |
| `id`             | bigint  | primary key, identity                    |
| `first_name`     | varchar | not null                                 |
| `last_name`      | varchar | not null                                 |
| `email`          | varchar | not null, unique                         |
| `student_number` | varchar | not null, unique                         |
| `department_id`  | bigint  | not null, FK -> `departments.id`         |

**Professor** (`professors`)

| Column           | Type    | Constraints                              |
| ---------------- | ------- | ---------------------------------------- |
| `id`             | bigint  | primary key, identity                    |
| `first_name`     | varchar | not null                                 |
| `last_name`      | varchar | not null                                 |
| `email`          | varchar | not null, unique                         |
| `specialization` | varchar | not null                                 |
| `department_id`  | bigint  | not null, FK -> `departments.id`         |

**Course** (`courses`)

| Column         | Type          | Constraints                              |
| -------------- | ------------- | ---------------------------------------- |
| `id`           | bigint        | primary key, identity                    |
| `name`         | varchar       | not null                                 |
| `code`         | varchar       | not null, unique                         |
| `description`  | varchar(1000) | not null                                 |
| `credits`      | integer       | not null                                 |
| `professor_id` | bigint        | not null, FK -> `professors.id`          |

**StudentProfile** (`student_profiles`)

| Column         | Type    | Constraints                                  |
| -------------- | ------- | -------------------------------------------- |
| `id`           | bigint  | primary key, identity                        |
| `phone_number` | varchar | not null                                     |
| `address`      | varchar | not null                                     |
| `date_of_birth`| date    | not null                                     |
| `student_id`   | bigint  | not null, unique, FK -> `students.id`        |

The `unique` constraint on `student_id` is what makes the relationship truly one-to-one.

**Enrollment** (`enrollments`)

| Column            | Type    | Constraints                                             |
| ----------------- | ------- | ------------------------------------------------------- |
| `id`              | bigint  | primary key, identity                                   |
| `enrollment_date` | date    | not null                                                |
| `grade`           | varchar | nullable                                                |
| `status`          | varchar | not null (`ENROLLED`, `COMPLETED`, `CANCELLED`)         |
| `student_id`      | bigint  | not null, FK -> `students.id`                           |
| `course_id`       | bigint  | not null, FK -> `courses.id`                            |

Unique constraint: `(student_id, course_id)` — a student cannot enroll twice in the same course.

---

## Relationships Explained

JPA relationships are just Java object references annotated so Hibernate can translate them
into foreign keys.

### One-to-Many and Many-to-One — Department -> Student

- Java: `Department` has `List<Student> students` annotated `@OneToMany(mappedBy = "department")`.
- Java: `Student` has a `Department department` annotated `@ManyToOne` with
  `@JoinColumn(name = "department_id")`.
- `mappedBy` means "the `Student` class owns the foreign key".
- The database stores one `department_id` on each student row. This is the **many-to-one** side,
  and it is the side that actually holds the data. The department's list is the inverse side.

The same pattern is used for:

- `Department` -> `Professor` (one department has many professors).
- `Professor` -> `Course` (one professor teaches many courses).
- `Student` -> `Enrollment` and `Course` -> `Enrollment` (explained below).

### One-to-One — Student <-> StudentProfile

- `Student` has `StudentProfile profile` annotated `@OneToOne(mappedBy = "student")` with
  `cascade = ALL` and `orphanRemoval = true`.
- `StudentProfile` has `Student student` annotated `@OneToOne` with a `student_id` foreign key
  that is also `unique`.
- Because the foreign key is unique, a student can have at most one profile, and a profile
  belongs to exactly one student.
- The service creates the profile explicitly (`POST /students/{id}/profile`) and rejects a
  second profile for the same student.
- Cascade + orphan removal mean that deleting a student also deletes their profile row.

### Many-to-Many — Student <-> Course through Enrollment

A real many-to-many with extra data (date, status, grade) should not be modeled with a hidden
join table. Instead, the project uses an explicit **join entity**: `Enrollment`.

- `Student` has many `Enrollment` objects.
- `Course` has many `Enrollment` objects.
- `Enrollment` has one `Student` and one `Course` (`@ManyToOne` on both).
- The `enrollments` table therefore acts as the join table plus business fields.

This gives the "many students take many courses" behavior:

```
student_id | course_id
-----------+----------
    1      |    10        (student 1 takes course 10)
    1      |    11        (student 1 takes course 11)
    2      |    10        (student 2 also takes course 10)
```

The pair `(student_id, course_id)` is unique, so the same student cannot be enrolled twice in
the same course. `Enrollment` also stores a status and an optional grade, which a plain
many-to-many join table could not represent cleanly.

### Enum persistence

`EnrollmentStatus` is stored with `@Enumerated(EnumType.STRING)`, so the database contains
readable values `ENROLLED`, `COMPLETED`, `CANCELLED` instead of numeric indexes.

---

## Deletion Rules and Cascades

The service layer enforces the rules below and returns HTTP `409 Conflict` when an operation
would break referential integrity.

| Operation                                | Result                                                        |
| ---------------------------------------- | ------------------------------------------------------------- |
| Delete a student                         | Allowed. Their profile and enrollments are removed with them (cascade + orphan removal). |
| Delete a department with students/professors | Blocked: "Department cannot be deleted because students or professors are assigned to it." |
| Delete a professor who teaches courses   | Blocked: "Professor cannot be deleted while teaching courses." |
| Delete a course that has enrollments     | Blocked: "Course cannot be deleted while enrollments exist."   |
| Delete an enrollment                     | Allowed.                                                       |
| Delete a profile directly                | Not exposed. The profile is removed together with its student. |

The clean order to remove interdependent data is:

```
enrollments -> courses -> professor -> students -> department
```

---

## API Reference

Base URL: `http://localhost:8080/api`

All request and response bodies are JSON. Controllers return DTOs such as
`DepartmentResponse` or `StudentResponse`, never raw entities.

### Departments

| Method | Path                    | Success | Body          |
| ------ | ----------------------- | ------- | ------------- |
| GET    | `/departments`          | 200     | none          |
| GET    | `/departments/{id}`     | 200     | none          |
| POST   | `/departments`          | 201     | `DepartmentRequest` |
| PUT    | `/departments/{id}`     | 200     | `DepartmentRequest` |
| DELETE | `/departments/{id}`     | 204     | none          |

`DepartmentRequest`:

```json
{ "name": "Computer Science", "description": "Software and computing department" }
```

### Students

| Method | Path                 | Success | Body             |
| ------ | -------------------- | ------- | ---------------- |
| GET    | `/students`          | 200     | none             |
| GET    | `/students/{id}`     | 200     | none             |
| POST   | `/students`          | 201     | `StudentRequest` |
| PUT    | `/students/{id}`     | 200     | `StudentRequest` |
| DELETE | `/students/{id}`     | 204     | none             |

`StudentRequest`:

```json
{
  "firstName": "Alice",
  "lastName": "Nour",
  "email": "alice@university.edu",
  "studentNumber": "S-2025-001",
  "departmentId": 1
}
```

### Student Profiles (one-to-one)

| Method | Path                              | Success | Body             |
| ------ | --------------------------------- | ------- | ---------------- |
| GET    | `/students/{studentId}/profile`    | 200     | none             |
| POST   | `/students/{studentId}/profile`    | 201     | `ProfileRequest` |
| PUT    | `/students/{studentId}/profile`    | 200     | `ProfileRequest` |

`ProfileRequest`:

```json
{
  "phoneNumber": "+1234567890",
  "address": "123 Campus Road",
  "dateOfBirth": "2003-04-12"
}
```

### Professors

| Method | Path                   | Success | Body               |
| ------ | ---------------------- | ------- | ------------------ |
| GET    | `/professors`          | 200     | none               |
| GET    | `/professors/{id}`     | 200     | none               |
| POST   | `/professors`          | 201     | `ProfessorRequest` |
| PUT    | `/professors/{id}`     | 200     | `ProfessorRequest` |
| DELETE | `/professors/{id}`     | 204     | none               |

`ProfessorRequest`:

```json
{
  "firstName": "Karim",
  "lastName": "Haddad",
  "email": "karim@university.edu",
  "specialization": "Databases",
  "departmentId": 1
}
```

### Courses

| Method | Path                | Success | Body            |
| ------ | ------------------- | ------- | --------------- |
| GET    | `/courses`          | 200     | none            |
| GET    | `/courses/{id}`     | 200     | none            |
| POST   | `/courses`          | 201     | `CourseRequest` |
| PUT    | `/courses/{id}`     | 200     | `CourseRequest` |
| DELETE | `/courses/{id}`     | 204     | none            |

`CourseRequest`:

```json
{
  "name": "Database Systems",
  "code": "CS301",
  "description": "Relational databases and SQL",
  "credits": 3,
  "professorId": 1
}
```

### Enrollments

| Method | Path                  | Success | Body                      |
| ------ | --------------------- | ------- | ------------------------- |
| GET    | `/enrollments`        | 200     | none                      |
| GET    | `/enrollments/{id}`   | 200     | none                      |
| POST   | `/enrollments`        | 201     | `EnrollmentRequest`       |
| PUT    | `/enrollments/{id}`   | 200     | `EnrollmentUpdateRequest` |
| DELETE | `/enrollments/{id}`   | 204     | none                      |

`EnrollmentRequest` (create):

```json
{
  "studentId": 1,
  "courseId": 1,
  "enrollmentDate": "2025-09-01",
  "status": "ENROLLED",
  "grade": null
}
```

`EnrollmentUpdateRequest` (update — student and course are intentionally immutable):

```json
{
  "enrollmentDate": "2025-09-01",
  "status": "COMPLETED",
  "grade": "A"
}
```

### Normalization rules

- Student numbers are trimmed and stored in upper case.
- Course codes are trimmed and stored in upper case.
- Enrollment grades are trimmed and stored in upper case; blank grades become `null`.

---

## Validation Rules

Validation is implemented manually in the service layer (no extra validation dependency was
added). Violations return `400 Bad Request`.

| Field                    | Rule                                                        |
| ------------------------ | ----------------------------------------------------------- |
| Department name          | required, trimmed, unique (case-insensitive)                |
| Department description   | required, trimmed, max 1000 characters                      |
| Student first/last name  | required, trimmed                                           |
| Student email            | required, must look like an email, unique (case-insensitive)|
| Student number           | required, trimmed, upper-cased, unique (case-insensitive)   |
| Student departmentId     | required, must reference an existing department             |
| Professor first/last name| required, trimmed                                           |
| Professor email          | required, must look like an email, unique (case-insensitive)|
| Professor specialization | required, trimmed                                           |
| Professor departmentId   | required, must reference an existing department             |
| Course name              | required, trimmed                                           |
| Course code              | required, trimmed, upper-cased, unique (case-insensitive)   |
| Course description       | required, trimmed, max 1000 characters                      |
| Course credits           | required, between 1 and 12                                  |
| Course professorId       | required, must reference an existing professor              |
| Profile phone/address    | required, trimmed                                           |
| Profile dateOfBirth      | required                                                    |
| Enrollment date          | required                                                    |
| Enrollment status        | required, one of `ENROLLED`, `COMPLETED`, `CANCELLED`       |
| Enrollment grade         | optional; blank becomes `null`; otherwise trimmed + upper-case |

---

## Error Handling

`GlobalExceptionHandler` converts exceptions into a consistent JSON body:

```json
{
  "status": 404,
  "message": "Department not found with id: 99"
}
```

| Exception                              | HTTP status | Meaning                          |
| -------------------------------------- | ----------- | -------------------------------- |
| `ResourceNotFoundException`            | 404         | The requested id does not exist  |
| `IllegalArgumentException`             | 400         | Invalid input / missing value    |
| `IllegalStateException`                | 409         | Business rule or duplicate       |
| `DataIntegrityViolationException`      | 409         | Database constraint violated     |
| `HttpMessageNotReadableException`      | 400         | Malformed JSON or bad enum value |
| `MethodArgumentTypeMismatchException`  | 400         | Non-numeric id in the URL        |
| `NoResourceFoundException`             | 404         | Unknown route                    |
| Other exceptions                       | 500         | Unexpected server error          |

The frontend reads `message` from this body and displays it to the user (in a form or a
confirmation dialog) instead of a generic failure message.

---

## Frontend Guide

The frontend is a single-page app with local state; no router or global state library is used.

### Pages

| Page          | What it shows                                                                 |
| ------------- | ----------------------------------------------------------------------------- |
| Dashboard     | KPI cards (students, professors, courses, departments), department directory, recent enrollments. |
| Departments   | Department table with search, create/edit modal, delete confirmation, detail drawer. |
| Students      | Student table with search + department filter, profile create/edit inside a drawer, CRUD. |
| Professors    | Professor table with search + department filter, courses-taught drawer, CRUD.  |
| Courses       | Course table with search, roster drawer (students, status, grade), CRUD.       |
| Enrollments   | Enrollment table with search + status filter, create/update forms, delete.     |

### Navigation and shared state (`App.tsx`)

- `page` decides which page component is rendered.
- `counts` feeds the sidebar badges and is refreshed after any mutation through
  `refreshCounts`.
- `addSignal` is a counter incremented by the header's contextual button
  ("Add Student", "Enroll Student", ...). Pages watch it with `useEffect` to open their create
  form. It resets to `0` when the user navigates, so returning to a page does not reopen a form.

### Reusable components

- `DataTable` — typed generic table with empty state.
- `Modal`, `Drawer`, `ConfirmDialog` — dialogs and slide-over panels.
- `SearchBar`, `LoadingState`, `EmptyState`, `StatusText`, `Icon`.
- `components/forms/*` — a form per feature, each receiving an optional `initial` value for
  edit mode.
- `components/layout/*` — sidebar, header, and the responsive app shell.

### API client (`services/api.ts`)

- Reads the base URL from `VITE_API_URL`.
- Serializes/deserializes JSON.
- Throws `ApiError` on non-2xx responses, preserving the backend `status` and `message`.
- `getErrorMessage` turns any thrown value into a display string.

---

## Getting Started

### Prerequisites

- JDK 17 or newer.
- Maven Wrapper is included (`mvnw` / `mvnw.cmd`) — a separate Maven install is not required.
- PostgreSQL 14+ installed and running on `localhost:5432` (developed with PostgreSQL 18).
- Node.js 18+ and npm.

### 1. Create the database

Connect to PostgreSQL and create an empty database:

```sql
CREATE DATABASE "univSystemDS";
```

The tables are created automatically by Hibernate on first start
(`spring.jpa.hibernate.ddl-auto=update`).

### 2. Configure the backend

`src/main/resources/application.properties` contains:

```properties
server.port=8080
spring.datasource.url=jdbc:postgresql://localhost:5432/univSystemDS
spring.datasource.username=postgres
spring.datasource.password=${DB_PASSWORD:<fallback>}
spring.jpa.hibernate.ddl-auto=update
```

Set your PostgreSQL password through the `DB_PASSWORD` environment variable instead of
hard-coding it in a file that could be shared:

```powershell
# PowerShell
$env:DB_PASSWORD = "<your-postgres-password>"
```

```bash
# bash / zsh
export DB_PASSWORD="<your-postgres-password>"
```

If `DB_PASSWORD` is not set, the fallback value inside `application.properties` is used. For a
public repository, edit that fallback so no real password is stored.

### 3. Run the backend

From the project root:

```powershell
.\mvnw.cmd spring-boot:run
```

```bash
./mvnw spring-boot:run
```

The API listens on `http://localhost:8080/api`. Quick check:

```powershell
Invoke-RestMethod http://localhost:8080/api/departments
```

### 4. Run the frontend

```powershell
cd university-management-frontend
npm install
npm run dev
```

Open the URL printed by Vite (by default `http://localhost:5173`). The frontend calls
`VITE_API_URL` from `university-management-frontend/.env`:

```properties
VITE_API_URL=http://localhost:8080/api
```

Production build:

```powershell
npm run build
```

The build must pass `tsc -b` (type checking) before Vite bundles the app.

### 5. CORS

`CorsConfig` allows the frames below to call `/api/**`:

- `http://localhost:5173` (Vite default)
- `http://localhost:3000`

If you change the frontend port, update `CorsConfig` as well.

---

## Docker Deployment

The application is also published as two public Docker Hub images:

- `mellitiahmed/university-management-backend:1.0`
- `mellitiahmed/university-management-frontend:1.0`

The Compose stack runs PostgreSQL, the Spring Boot API on `8080`, and the Vite frontend
(served by nginx) on `5173`. The frontend proxies `/api/` to the backend through nginx, so the
browser uses the same origin.

### Run from Docker Hub

1. Create a `.env` file in the project root:

   ```env
   POSTGRES_DB=univSystemDS
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=choose-a-strong-password
   ```

2. Pull and start the stack:

   ```bash
   docker compose pull
   docker compose up -d
   ```

3. Open `http://localhost:5173`. The API is available at `http://localhost:8080/api`.

Data is stored in the named volume `univ-management-postgres-data`, so it survives container
restarts and `docker compose down`. Use `docker compose down -v` only when you intentionally
want to delete the database.

### Rebuild from source

```bash
docker compose up -d --build
```

---

## Testing Performed

Backend verification was done against a running instance of the packaged application using
HTTP requests and direct PostgreSQL queries.

**Backend API + database (47 assertions, all passed):**

- Department CRUD, duplicate name (409), invalid id (404), missing name (400), non-numeric id (400).
- Professor CRUD, duplicate email (409), invalid department (404).
- Student CRUD, duplicate email/student number (409), missing fields (400), invalid department (404), student-number normalization.
- Course CRUD, duplicate code (409), invalid professor (404), invalid credits (400), course-code normalization.
- Student profile create/read/update, duplicate profile (409), missing profile (404), invalid student (404).
- Enrollment create/update/delete, duplicate enrollment (409), invalid status (400), invalid student/course (404), grade normalization.
- Many-to-many check: one student enrolled in two courses and a second student enrolled in the same course.
- PostgreSQL row check confirming persisted enrollments, profile, courses, students, and department.
- Deletion restrictions: professor with courses (409), course with enrollments (409), department with students/professors (409).
- Unknown route (404).
- Cleanup of all test data.

**Frontend + integration (all passed):**

- `tsc -b && vite build` completes successfully.
- Vite dev server serves `index.html` with the React root and app title.
- React entry module is served and transformed.
- Backend returns `200` to a request with the frontend `Origin`.
- CORS preflight `OPTIONS` allows the frontend origin.

---

## Design Decisions

- **DTOs instead of entities in controllers.** Prevents infinite JSON recursion between
  bidirectional relationships and hides internal fields.
- **Manual validation in services.** Keeps the dependency list small and makes the rules
  explicit and easy to explain; no `spring-boot-starter-validation` was added.
- **Explicit join entity for the many-to-many.** `Enrollment` carries `status`, `grade`, and
  `enrollmentDate`, which a plain `@ManyToMany` join table cannot model cleanly.
- **`IDENTITY` primary keys.** Simple, database-generated ids that are easy to inspect in psql.
- **Unique constraints at both levels.** The services check for duplicates for friendly
  messages, and the database enforces uniqueness as a final safety net.
- **Simple frontend state.** `useState` + props are enough for this size of app; adding a
  router or state library would be unnecessary complexity.
- **Vite dev proxy is not used.** The app calls the backend URL directly and CORS is configured
  on the backend, which is closer to how a deployed client would behave.

---

## Scope and Limitations

Intentionally **not** included, in line with the assignment scope:

- Authentication, JWT, Spring Security, or role-based access control.
- Docker, Kubernetes, caching, messaging, or microservices.
- Pagination or server-side search (search/filtering happens in the browser).
- Email notifications, payments, or advanced reporting.

The project uses `ddl-auto=update` to keep setup simple for an academic environment. In a
production system this would be replaced by versioned migrations (for example Flyway) and the
database password would come only from a secret store, never from a committed file.

---

# Appendices

The three appendices below bring together everything needed to draw the diagrams and explain
the project orally: the exact JPA relationships, the responsibility of every layer, and the
mapping between REST endpoints and Java methods.

---

## Appendix A — Relationship Reference (for diagrams)

### A.1 Cardinality cheat sheet

| From          | To             | Cardinality             | Foreign key                              | Owning side        |
| ------------- | -------------- | ----------------------- | ---------------------------------------- | ------------------ |
| Department    | Student        | 1 -> 0..*               | `students.department_id`                 | `Student`          |
| Student       | Department     | * -> 1                  | `students.department_id`                 | `Student`          |
| Department    | Professor      | 1 -> 0..*               | `professors.department_id`               | `Professor`        |
| Professor     | Department     | * -> 1                  | `professors.department_id`               | `Professor`        |
| Professor     | Course         | 1 -> 0..*               | `courses.professor_id`                   | `Course`           |
| Course        | Professor      | * -> 1                  | `courses.professor_id`                   | `Course`           |
| Student       | StudentProfile | 1 -> 0..1               | `student_profiles.student_id` (unique)   | `StudentProfile`   |
| StudentProfile| Student        | 1 -> 1                  | `student_profiles.student_id` (unique)   | `StudentProfile`   |
| Student       | Enrollment     | 1 -> 0..*               | `enrollments.student_id`                 | `Enrollment`       |
| Enrollment    | Student        | * -> 1                  | `enrollments.student_id`                 | `Enrollment`       |
| Course        | Enrollment     | 1 -> 0..*               | `enrollments.course_id`                  | `Enrollment`       |
| Enrollment    | Course         | * -> 1                  | `enrollments.course_id`                  | `Enrollment`       |
| Student       | Course         | * -> * (through Enrollment) | unique (`student_id`, `course_id`)   | `Enrollment`       |

### A.2 Diagram notation

Plain arrows:

```
Department 1 ──────── 0..* Student
Department 1 ──────── 0..* Professor
Professor  1 ──────── 0..* Course
Student    1 ──────── 0..1 StudentProfile
Student    1 ──────── 0..* Enrollment 0..* ──────── 1 Course
```

Crow's-foot style:

```
Department ||──o{ Student          (one department, zero-or-many students)
Department ||──o{ Professor
Professor  ||──o{ Course
Student    ||──o| StudentProfile   (zero-or-one profile, at most one)
Student    ||──o{ Enrollment
Course     ||──o{ Enrollment
Student    }o──|| Enrollment ||──o{ Course   (many-to-many through Enrollment)
```

A student has exactly **one** department, but a department can exist with **zero** students.
A student may have **zero or one** profile (the `unique` foreign key allows at most one).
A student and a course are linked **only** through an `Enrollment` row.

### A.3 Every relationship in detail

#### 1. Department -> Student (one-to-many / many-to-one)

`Department` (inverse side):

```java
@OneToMany(mappedBy = "department")
private List<Student> students;
```

`Student` (owning side):

```java
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "department_id", nullable = false)
private Department department;
```

- The database stores the link as `students.department_id` (NOT NULL).
- `mappedBy = "department"` says: the `Student.department` field owns the foreign key.
- `optional = false` / `nullable = false` make the department mandatory for a student.
- `LAZY` means the department row is loaded only when the object is actually used; the
  services convert entities to DTOs and read `department.getId()`, so no extra query is needed
  when only the id is serialized.

#### 2. Department -> Professor (one-to-many / many-to-one)

`Department` (inverse side):

```java
@OneToMany(mappedBy = "department")
private List<Professor> professors;
```

`Professor` (owning side):

```java
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "department_id", nullable = false)
private Department department;
```

- A department can contain many professors; each professor belongs to exactly one department.
- Stored in `professors.department_id`.

#### 3. Professor -> Course (one-to-many / many-to-one)

`Professor` (inverse side):

```java
@OneToMany(mappedBy = "professor")
private List<Course> courses;
```

`Course` (owning side):

```java
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "professor_id", nullable = false)
private Professor professor;
```

- One professor teaches many courses; each course has exactly one professor.
- Stored in `courses.professor_id`.

#### 4. Student <-> StudentProfile (one-to-one)

`Student` (inverse side, with cascade):

```java
@OneToOne(mappedBy = "student",
        cascade = CascadeType.ALL,
        orphanRemoval = true)
private StudentProfile profile;
```

`StudentProfile` (owning side):

```java
@OneToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "student_id", nullable = false, unique = true)
private Student student;
```

- The `unique = true` on `student_id` is what enforces "one profile per student" at the
  database level.
- `cascade = ALL` + `orphanRemoval = true` mean that saving/deleting the student also applies
  to the profile. In practice the project creates the profile through
  `POST /api/students/{studentId}/profile`, and deleting the student removes the profile row.
- The service rejects a second profile for the same student with `409 Conflict`.

#### 5. Student -> Enrollment and Course -> Enrollment (join entity)

`Enrollment` (owning side for both links):

```java
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "student_id", nullable = false)
private Student student;

@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "course_id", nullable = false)
private Course course;
```

`Student` (inverse side, with cascade):

```java
@OneToMany(mappedBy = "student",
        cascade = CascadeType.ALL,
        orphanRemoval = true)
private List<Enrollment> enrollments;
```

`Course` (inverse side, no cascade):

```java
@OneToMany(mappedBy = "course")
private List<Enrollment> enrollments;
```

- An enrollment row connects exactly one student and exactly one course.
- Deleting a student cascades to their enrollments.
- Deleting a course is blocked while enrollments reference it (`409`), so the
  `Course.enrollments` list intentionally has no cascade.

Table constraint on `Enrollment`:

```java
@Table(
        name = "enrollments",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"student_id", "course_id"}
        )
)
```

This prohibits the same student from being enrolled twice in the same course.

#### 6. Student <-> Course (many-to-many through Enrollment)

There is **no** `@ManyToMany` annotation in the project. The many-to-many is modeled with the
explicit `Enrollment` join entity so it can also hold `enrollmentDate`, `status`, and `grade`.

Example rows:

| `student_id` | `course_id` | `status`    | `grade` |
| ------------ | ----------- | ----------- | ------- |
| 1            | 10          | `ENROLLED`  | `null`  |
| 1            | 11          | `COMPLETED` | `A`     |
| 2            | 10          | `ENROLLED`  | `null`  |

- Student 1 is enrolled in two courses.
- Course 10 has two students.
- Together this is the many-to-many relationship.

### A.4 Owning/inverse and fetch summary

| Relationship                          | Owning side (has the FK)              | Inverse side (`mappedBy`) | Fetch type | Cascade            |
| ------------------------------------- | ------------------------------------- | ------------------------- | ---------- | ------------------ |
| Department 1-* Student                | `Student.department`                  | `Department.students`     | LAZY       | none               |
| Department 1-* Professor              | `Professor.department`                | `Department.professors`   | LAZY       | none               |
| Professor 1-* Course                  | `Course.professor`                    | `Professor.courses`       | LAZY       | none               |
| Student 1-1 StudentProfile            | `StudentProfile.student`              | `Student.profile`         | LAZY       | ALL + orphanRemoval|
| Student 1-* Enrollment                | `Enrollment.student`                  | `Student.enrollments`     | LAZY       | ALL + orphanRemoval|
| Course 1-* Enrollment                 | `Enrollment.course`                   | `Course.enrollments`      | LAZY       | none               |
| Student *-* Course (via Enrollment)   | `Enrollment.student` + `.course`      | the two lists above       | LAZY       | see above          |

---

## Appendix B — Layer-by-Layer Reference

### B.1 Layer overview

| Layer       | Package                        | Contains                                                                 | Responsibility                                             | Main annotations / API                       |
| ----------- | ------------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------- |
| Entity      | `com.university.entity`        | 6 entities + `EnrollmentStatus` enum                                     | Map Java objects to PostgreSQL tables and relationships     | `@Entity`, `@Table`, `@Id`, `@Column`, `@ManyToOne`, `@OneToMany`, `@OneToOne`, `@JoinColumn`, `@Enumerated` |
| Repository  | `com.university.repository`    | 6 `JpaRepository` interfaces                                             | Database access with derived query methods                  | extends `JpaRepository<Entity, Long>`        |
| Service     | `com.university.service`       | 6 `@Service` classes                                                     | Validation, business rules, entity -> DTO conversion        | `@Service`, constructor injection            |
| Controller  | `com.university.controller`    | 6 `@RestController` classes                                              | Expose REST endpoints, choose HTTP status codes             | `@RestController`, `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@ResponseStatus` |
| DTO         | `com.university.dto.*`         | Request/response classes per feature                                     | Define the JSON shape without exposing entities             | plain classes (no JPA annotations)           |
| Exception   | `com.university.exception`     | `ResourceNotFoundException`, `GlobalExceptionHandler`                    | Convert exceptions into `{ status, message }` JSON          | `@RestControllerAdvice`, `@ExceptionHandler` |
| Config      | `com.university.config`        | `CorsConfig`                                                             | Allow the frontend origin to call `/api/**`                 | `@Configuration`, `WebMvcConfigurer`         |
| Bootstrap   | `com.university`               | `UniversityManagementApplication`                                        | Start Spring Boot and scan the packages                     | `@SpringBootApplication`                     |

### B.2 Entity layer — `entity/`

Files:

- `Department.java`
- `Student.java`
- `Professor.java`
- `Course.java`
- `StudentProfile.java`
- `Enrollment.java`
- `EnrollmentStatus.java` (enum: `ENROLLED`, `COMPLETED`, `CANCELLED`)

Contains only field declarations, relationship annotations, and Lombok getters/setters.
No HTTP code, no DTO logic, no service logic.

### B.3 Repository layer — `repository/`

Files and their derived methods:

| Interface                   | Entity          | Methods                                                                 |
| --------------------------- | --------------- | ----------------------------------------------------------------------- |
| `DepartmentRepository`      | `Department`    | `existsByNameIgnoreCase(name)`                                          |
| `StudentRepository`         | `Student`       | `existsByEmailIgnoreCase`, `existsByStudentNumberIgnoreCase`, `existsByDepartmentId` |
| `ProfessorRepository`       | `Professor`     | `existsByEmailIgnoreCase`, `existsByDepartmentId`                        |
| `CourseRepository`          | `Course`        | `existsByCodeIgnoreCase`, `existsByProfessorId`                          |
| `StudentProfileRepository`  | `StudentProfile`| `findByStudentId`, `existsByStudentId`                                   |
| `EnrollmentRepository`      | `Enrollment`    | `existsByStudentIdAndCourseId`, `existsByCourseId`                       |

Spring Data JPA generates the SQL for these method names; only the interfaces are written.
Every interface also inherits `findAll`, `findById`, `save`, `delete`, `deleteById`, `count`,
etc. from `JpaRepository`.

### B.4 Service layer — `service/`

Files:

- `DepartmentService`
- `StudentService`
- `ProfessorService`
- `CourseService`
- `StudentProfileService`
- `EnrollmentService`

Each service:

1. Validates and trims request fields (throws `IllegalArgumentException` -> 400).
2. Checks business rules such as uniqueness and deletion restrictions
   (throws `IllegalStateException` -> 409).
3. Resolves foreign keys through the repositories (for example `getDepartmentOrThrow`).
4. Builds/updates entities and saves them with the repository.
5. Converts entities to response DTOs using a private `toResponse(...)` method.

Services are injected into controllers through constructor injection. They do not know about
HTTP, JSON, or status codes — exceptions are translated centrally by the global handler.

Examples:

- `StudentService.create` validates names, email, and student number, resolves the department,
  rejects duplicates, saves the student, and returns `StudentResponse`.
- `DepartmentService.delete` refuses to delete a department that still has students or
  professors.
- `EnrollmentService.update` changes only date, status, and grade; student and course are kept
  unchanged by design.

### B.5 Controller layer — `controller/`

Files:

- `DepartmentController` — base path `/api/departments`
- `StudentController` — `/api/students`
- `ProfessorController` — `/api/professors`
- `CourseController` — `/api/courses`
- `StudentProfileController` — `/api/students/{studentId}/profile`
- `EnrollmentController` — `/api/enrollments`

Controllers are thin: they receive the request body as a DTO, call one service method, and
return the response DTO. `@ResponseStatus` sets `201 Created` for POST and `204 No Content`
for DELETE; other operations use the default `200 OK`.

### B.6 DTO layer — `dto/`

| Feature        | Package                       | Request class(es)                                                | Response class       |
| -------------- | ----------------------------- | ---------------------------------------------------------------- | -------------------- |
| Department     | `dto.department`              | `DepartmentRequest`                                              | `DepartmentResponse` |
| Student        | `dto.student`                 | `StudentRequest`                                                 | `StudentResponse`    |
| Professor      | `dto.professor`               | `ProfessorRequest`                                               | `ProfessorResponse`  |
| Course         | `dto.course`                  | `CourseRequest`                                                  | `CourseResponse`     |
| Student profile| `dto.studentprofile`          | `ProfileRequest`                                                 | `ProfileResponse`    |
| Enrollment     | `dto.enrollment`              | `EnrollmentRequest` (create), `EnrollmentUpdateRequest` (update) | `EnrollmentResponse` |

Request DTO fields (used as JSON body):

- `DepartmentRequest`: `name`, `description`
- `StudentRequest`: `firstName`, `lastName`, `email`, `studentNumber`, `departmentId`
- `ProfessorRequest`: `firstName`, `lastName`, `email`, `specialization`, `departmentId`
- `CourseRequest`: `name`, `code`, `description`, `credits`, `professorId`
- `ProfileRequest`: `phoneNumber`, `address`, `dateOfBirth`
- `EnrollmentRequest`: `studentId`, `courseId`, `enrollmentDate`, `status`, `grade`
- `EnrollmentUpdateRequest`: `enrollmentDate`, `status`, `grade` (no student/course)

Response DTO fields always include `id`; child references are returned as ids
(`departmentId`, `professorId`, `studentId`, `courseId`) rather than nested objects, which
avoids recursion and keeps the JSON flat.

### B.7 Exception layer — `exception/`

- `ResourceNotFoundException` — thrown when an id does not exist; mapped to `404`.
- `GlobalExceptionHandler` — `@RestControllerAdvice` that maps exceptions to
  `{ "status": <code>, "message": "<text>" }`.

Mapping summary: `ResourceNotFoundException` -> 404, `IllegalArgumentException` ->
400, `IllegalStateException` -> 409, `DataIntegrityViolationException` -> 409,
`HttpMessageNotReadableException` -> 400, `MethodArgumentTypeMismatchException` -> 400,
`NoResourceFoundException` -> 404, anything else -> 500.

### B.8 Config and bootstrap

- `config/CorsConfig` — implements `WebMvcConfigurer`, allows `GET`, `POST`, `PUT`, `DELETE`,
  `OPTIONS` from `http://localhost:5173` and `http://localhost:3000` on `/api/**`.
- `UniversityManagementApplication` — `@SpringBootApplication` entry point; component scanning
  starts at `com.university`, which covers `controller`, `service`, `repository`, `entity`,
  `dto`, `exception`, and `config`.

### B.9 How a request travels (example: `POST /api/students`)

1. Browser calls `http://localhost:8080/api/students` with a JSON body.
2. Spring MVC matches `StudentController.create` because of `@PostMapping`.
3. Jackson deserializes the body into `StudentRequest`.
4. `StudentService.create` validates fields, loads the department through
   `DepartmentRepository.findById`, checks duplicates through `StudentRepository`, builds a
   `Student` entity, and calls `StudentRepository.save`.
5. Hibernate issues the `INSERT INTO students (...)` statement.
6. The saved entity is converted to `StudentResponse`.
7. Jackson serializes the response; `@ResponseStatus(HttpStatus.CREATED)` returns `201`.
8. If a rule fails, the service throws, `GlobalExceptionHandler` catches it, and the browser
   receives the matching `4xx` JSON error.

```
Browser -> Controller -> Service -> Repository (JpaRepository) -> Hibernate -> PostgreSQL
                    ^                                              |
                    +---------------- JSON DTO <------------------+
```

---

## Appendix C — REST API Mapping

Base URL: `http://localhost:8080/api`. Every controller method below has a matching service
method with the same operation name.

### C.1 Endpoint-to-method table

#### Departments — `DepartmentController`

| HTTP   | Path                 | Controller method | Request DTO        | Response DTO        | Success |
| ------ | -------------------- | ----------------- | ------------------ | ------------------- | ------- |
| GET    | `/departments`       | `findAll`         | none               | `List<DepartmentResponse>` | 200 |
| GET    | `/departments/{id}`  | `findById`        | none               | `DepartmentResponse`| 200     |
| POST   | `/departments`       | `create`          | `DepartmentRequest`| `DepartmentResponse`| 201     |
| PUT    | `/departments/{id}`  | `update`          | `DepartmentRequest`| `DepartmentResponse`| 200     |
| DELETE | `/departments/{id}`  | `delete`          | none               | none                | 204     |

#### Students — `StudentController`

| HTTP   | Path              | Controller method | Request DTO     | Response DTO          | Success |
| ------ | ----------------- | ----------------- | --------------- | --------------------- | ------- |
| GET    | `/students`       | `findAll`         | none            | `List<StudentResponse>` | 200   |
| GET    | `/students/{id}`  | `findById`        | none            | `StudentResponse`     | 200     |
| POST   | `/students`       | `create`          | `StudentRequest`| `StudentResponse`     | 201     |
| PUT    | `/students/{id}`  | `update`          | `StudentRequest`| `StudentResponse`     | 200     |
| DELETE | `/students/{id}`  | `delete`          | none            | none                  | 204     |

#### Student profiles — `StudentProfileController`

| HTTP | Path                            | Controller method | Request DTO      | Response DTO      | Success |
| ---- | ------------------------------- | ----------------- | ---------------- | ----------------- | ------- |
| GET  | `/students/{studentId}/profile` | `findByStudentId` | none             | `ProfileResponse` | 200     |
| POST | `/students/{studentId}/profile` | `create`          | `ProfileRequest` | `ProfileResponse` | 201     |
| PUT  | `/students/{studentId}/profile` | `update`          | `ProfileRequest` | `ProfileResponse` | 200     |

There is no profile DELETE endpoint; the profile is removed with its student.

#### Professors — `ProfessorController`

| HTTP   | Path                  | Controller method | Request DTO        | Response DTO              | Success |
| ------ | --------------------- | ----------------- | ------------------ | ------------------------- | ------- |
| GET    | `/professors`         | `findAll`         | none               | `List<ProfessorResponse>` | 200     |
| GET    | `/professors/{id}`    | `findById`        | none               | `ProfessorResponse`       | 200     |
| POST   | `/professors`         | `create`          | `ProfessorRequest` | `ProfessorResponse`       | 201     |
| PUT    | `/professors/{id}`    | `update`          | `ProfessorRequest` | `ProfessorResponse`       | 200     |
| DELETE | `/professors/{id}`    | `delete`          | none               | none                      | 204     |

#### Courses — `CourseController`

| HTTP   | Path             | Controller method | Request DTO     | Response DTO           | Success |
| ------ | ---------------- | ----------------- | --------------- | ---------------------- | ------- |
| GET    | `/courses`       | `findAll`         | none            | `List<CourseResponse>` | 200     |
| GET    | `/courses/{id}`  | `findById`        | none            | `CourseResponse`       | 200     |
| POST   | `/courses`       | `create`          | `CourseRequest` | `CourseResponse`       | 201     |
| PUT    | `/courses/{id}`  | `update`          | `CourseRequest` | `CourseResponse`       | 200     |
| DELETE | `/courses/{id}`  | `delete`          | none            | none                   | 204     |

#### Enrollments — `EnrollmentController`

| HTTP   | Path                | Controller method | Request DTO                 | Response DTO             | Success |
| ------ | ------------------- | ----------------- | --------------------------- | ------------------------ | ------- |
| GET    | `/enrollments`      | `findAll`         | none                        | `List<EnrollmentResponse>` | 200   |
| GET    | `/enrollments/{id}` | `findById`        | none                        | `EnrollmentResponse`     | 200     |
| POST   | `/enrollments`      | `create`          | `EnrollmentRequest`         | `EnrollmentResponse`     | 201     |
| PUT    | `/enrollments/{id}` | `update`          | `EnrollmentUpdateRequest`   | `EnrollmentResponse`     | 200     |
| DELETE | `/enrollments/{id}` | `delete`          | none                        | none                     | 204     |

### C.2 Endpoint summary (28 endpoints)

```
Departments:  GET /api/departments
              GET /api/departments/{id}
              POST /api/departments
              PUT /api/departments/{id}
              DELETE /api/departments/{id}

Students:     GET /api/students
              GET /api/students/{id}
              POST /api/students
              PUT /api/students/{id}
              DELETE /api/students/{id}

Profiles:     GET /api/students/{studentId}/profile
              POST /api/students/{studentId}/profile
              PUT /api/students/{studentId}/profile

Professors:   GET /api/professors
              GET /api/professors/{id}
              POST /api/professors
              PUT /api/professors/{id}
              DELETE /api/professors/{id}

Courses:      GET /api/courses
              GET /api/courses/{id}
              POST /api/courses
              PUT /api/courses/{id}
              DELETE /api/courses/{id}

Enrollments:  GET /api/enrollments
              GET /api/enrollments/{id}
              POST /api/enrollments
              PUT /api/enrollments/{id}
              DELETE /api/enrollments/{id}
```

### C.3 Naming conventions used by the API

- Resource names are plural nouns (`/departments`, `/students`, `/courses`).
- The id of a single resource goes in the path (`/students/5`).
- A sub-resource is nested under its owner (`/students/5/profile`).
- `POST` creates, `PUT` fully updates, `DELETE` removes, `GET` reads.
- Request bodies use the `Request` DTOs; responses use the `Response` DTOs.
- No endpoint returns a JPA entity, so no relationship data is serialized recursively.
- Foreign keys are referenced in requests by id (`departmentId`, `professorId`,
  `studentId`, `courseId`), and returned in responses as the same id fields.
