# University Management System — Implementation Plan

This plan is derived from [Project.md](./Project.md) and defines the complete architecture, rules, constraints, and 10-task incremental execution roadmap for the University Management System.

---

## 1. Project Overview & Configuration Rules

- **Goal:** Build a simple University Management System allowing an administrator to manage **students**, **professors**, **departments**, **courses**, and **student enrollments**.
- **Architecture:** Spring Boot REST API backend + Next.js (TypeScript + Tailwind CSS) frontend + PostgreSQL database.
- **Core Principle:** Keep the application simple. Do not implement unnecessary features or complicated architecture.
- **Remote Repository:** `https://github.com/AhmedMelliti9/Managemenet_Univ_System.git`
- **Database Connection (`application.properties`):**
  ```properties
  spring.datasource.url=jdbc:postgresql://localhost:5432/management
  spring.datasource.username=postgres
  spring.datasource.password=postgresahmed
  spring.jpa.hibernate.ddl-auto=update
  ```
  > **Note:** Section 1 specifies database name `management` in the JDBC URL, while Task 1 mentions `university_management`. Ensure the PostgreSQL database created matches the `spring.datasource.url` value (`management`).

---

## 2. Technology Stack & Dependency Rules

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router) |
| Frontend Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Spring Boot |
| Backend Language | Java |
| Build Tool | Maven |
| ORM | Hibernate (default JPA implementation) |
| Persistence | Spring Data JPA |
| Database | PostgreSQL |
| Database Driver | PostgreSQL JDBC Driver |
| Boilerplate Reduction | Lombok (`@Getter`, `@Setter`, `@NoArgsConstructor`) |
| API | Spring Web / REST API |
| Version Control | Git and GitHub |
| API Testing | Postman |

### Strict Dependency Rule
- Create the Spring Boot project with **only**:
  - Spring Web
  - Spring Data JPA
  - PostgreSQL Driver
  - Lombok
- **Do not add unnecessary dependencies.**

---

## 3. Data Model & Database Relationships

### 3.1 Main Entities (6 Entities)

1. **Department**: `id`, `name`, `description`
2. **Student**: `id`, `firstName`, `lastName`, `email`, `studentNumber`, `department`
3. **StudentProfile**: `id`, `phoneNumber`, `address`, `dateOfBirth`
4. **Professor**: `id`, `firstName`, `lastName`, `email`, `specialization`, `department`
5. **Course**: `id`, `name`, `code`, `description`, `credits`, `professor`
6. **Enrollment**: `id`, `enrollmentDate`, `grade`, `status` (`ENROLLED`, `COMPLETED`, `CANCELLED`), `student`, `course`

### 3.2 JPA Relationships

| Entity | Relationship | Entity | Foreign Key / Notes |
|---|---|---|---|
| `Department` | `@OneToMany` ↔ `@ManyToOne` | `Student` | `student.department_id` |
| `Department` | `@OneToMany` ↔ `@ManyToOne` | `Professor` | `professor.department_id` |
| `Professor` | `@OneToMany` ↔ `@ManyToOne` | `Course` | `course.professor_id` |
| `Student` | `@OneToOne` ↔ `@OneToOne(mappedBy=...)` | `StudentProfile` | `student_profile.student_id` (must be **unique**) |
| `Student` | `@OneToMany` ↔ `@ManyToOne` | `Enrollment` | `enrollment.student_id` |
| `Course` | `@OneToMany` ↔ `@ManyToOne` | `Enrollment` | `enrollment.course_id` (Many-to-Many via intermediate entity) |

### 3.3 Entity & Database Rules
- **Do not generate database tables manually.** Let Hibernate create/update tables via `spring.jpa.hibernate.ddl-auto=update`.
- **Avoid `@Data` on JPA entities** because bidirectional relationships can cause recursive `toString()`, `equals()`, and `hashCode()` calls. Use `@Getter`, `@Setter`, and `@NoArgsConstructor` instead.
- **Do not expose recursive entity relationships in REST JSON responses.**
- **Do not write manual SQL queries** in repositories; use `JpaRepository` built-in methods (`save()`, `findAll()`, `findById()`, `deleteById()`, `existsById()`).

---

## 4. Project Structure

### 4.1 Backend Folder Structure (`university-management-backend/`)
Follow a simple layered architecture: **Controller → Service → Repository → Database**.

```text
university-management-backend/
├── src/main/
│   ├── java/com/university/
│   │   ├── UniversityManagementApplication.java
│   │   ├── entity/
│   │   │   ├── Department.java
│   │   │   ├── Student.java
│   │   │   ├── StudentProfile.java
│   │   │   ├── Professor.java
│   │   │   ├── Course.java
│   │   │   └── Enrollment.java
│   │   ├── repository/
│   │   │   ├── DepartmentRepository.java
│   │   │   ├── StudentRepository.java
│   │   │   ├── StudentProfileRepository.java
│   │   │   ├── ProfessorRepository.java
│   │   │   ├── CourseRepository.java
│   │   │   └── EnrollmentRepository.java
│   │   ├── service/
│   │   │   ├── DepartmentService.java
│   │   │   ├── StudentService.java
│   │   │   ├── StudentProfileService.java
│   │   │   ├── ProfessorService.java
│   │   │   ├── CourseService.java
│   │   │   └── EnrollmentService.java
│   │   ├── controller/
│   │   │   ├── DepartmentController.java
│   │   │   ├── StudentController.java
│   │   │   ├── StudentProfileController.java
│   │   │   ├── ProfessorController.java
│   │   │   ├── CourseController.java
│   │   │   └── EnrollmentController.java
│   │   └── dto/
│   │       ├── StudentRequest.java
│   │       ├── StudentResponse.java
│   │       ├── CourseRequest.java
│   │       └── CourseResponse.java
│   └── resources/
│       └── application.properties
├── src/test/
└── pom.xml
```

- **DTO Rule:** Keep DTOs simple. Introduce them where needed (especially to avoid returning nested/recursive JPA entities from the API).

### 4.2 Frontend Folder Structure (`university-management-frontend/`)

```text
university-management-frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Dashboard (stats)
│   │   ├── students/page.tsx         # Students CRUD + profile + enrolled courses
│   │   ├── professors/page.tsx       # Professors CRUD + taught courses
│   │   ├── departments/page.tsx      # Departments CRUD + students & professors
│   │   ├── courses/page.tsx          # Courses CRUD + assign professor + enrolled students
│   │   └── enrollments/page.tsx      # Enrollments CRUD + status/grade updates
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StudentForm.tsx
│   │   ├── ProfessorForm.tsx
│   │   ├── DepartmentForm.tsx
│   │   ├── CourseForm.tsx
│   │   └── EnrollmentForm.tsx
│   ├── services/
│   │   └── api.ts                    # Fetch client for http://localhost:8080/api
│   └── types/
│       ├── student.ts
│       ├── professor.ts
│       ├── department.ts
│       ├── course.ts
│       └── enrollment.ts
└── package.json
```

- **Frontend Data Rule:** **Do not store application data in `localStorage`.** PostgreSQL (via the Spring Boot API) is the single source of truth.
- **Frontend UX Rule:** Display loading and error states, use reusable form/table components, and support selecting related entities (department for student, professor for course, student & course for enrollment).

---

## 5. REST API Endpoints

- **Departments:** `GET /api/departments`, `GET /api/departments/{id}`, `POST /api/departments`, `PUT /api/departments/{id}`, `DELETE /api/departments/{id}`
- **Students:** `GET /api/students`, `GET /api/students/{id}`, `POST /api/students`, `PUT /api/students/{id}`, `DELETE /api/students/{id}`
- **Student Profiles:** `GET /api/students/{id}/profile`, `POST /api/students/{id}/profile`, `PUT /api/students/{id}/profile`
- **Professors:** `GET /api/professors`, `GET /api/professors/{id}`, `POST /api/professors`, `PUT /api/professors/{id}`, `DELETE /api/professors/{id}`
- **Courses:** `GET /api/courses`, `GET /api/courses/{id}`, `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`
- **Enrollments:** `GET /api/enrollments`, `GET /api/enrollments/{id}`, `POST /api/enrollments`, `PUT /api/enrollments/{id}`, `DELETE /api/enrollments/{id}`

---

## 6. Error Handling Rules

Keep error handling simple using basic exceptions and a simple `@RestControllerAdvice` if needed.

| Scenario | Expected HTTP Status |
|---|---|
| Resource created successfully | `201 Created` |
| Resource retrieved successfully | `200 OK` |
| Resource updated successfully | `200 OK` |
| Resource deleted successfully | `204 No Content` |
| Resource not found (e.g., invalid ID, missing department/professor/student/course) | `404 Not Found` |
| Invalid request data (e.g., missing required fields) | `400 Bad Request` |
| Duplicate student-course enrollment (or duplicate profile for student) | `409 Conflict` |

---

## 7. Incremental Execution Plan (10 Tasks)

Each task must be **completed and tested** before moving to the next one, ending with its required Git commit.

### Task 1 — Initialize the Project
- Create `university-management-backend` (Maven, Spring Web, Spring Data JPA, PostgreSQL Driver, Lombok) and `university-management-frontend` (Next.js, TypeScript, Tailwind CSS).
- Create PostgreSQL database and configure `application.properties` (`ddl-auto=update`).
- Verify Spring Boot starts, PostgreSQL connects, and Next.js starts. No business logic yet.
- **Commit:** `chore: initialize university management project`

### Task 2 — Create Entities and Database Relationships
- Create all 6 entities (`Department`, `Student`, `StudentProfile`, `Professor`, `Course`, `Enrollment`) with JPA annotations (`@Entity`, `@Id`, `@GeneratedValue`, `@OneToOne`, `@OneToMany`, `@ManyToOne`, `@JoinColumn`, `mappedBy`).
- Use Lombok (`@Getter`, `@Setter`, `@NoArgsConstructor`; no `@Data`).
- Verify Hibernate generates the tables and foreign keys in PostgreSQL.
- **Commit:** `feat: create entities and JPA relationships`

### Task 3 — Create Repository Layer
- Create `JpaRepository<Entity, Long>` interfaces for all 6 entities.
- Use built-in `JpaRepository` methods only (no manual SQL).
- **Commit:** `feat: implement Spring Data JPA repositories`

### Task 4 — Implement Department CRUD
- Implement `DepartmentService` and `DepartmentController` (`GET`, `POST`, `PUT`, `DELETE` on `/api/departments`).
- Return proper HTTP status codes (`200`, `201`, `204`, `404`) and test in Postman.
- **Commit:** `feat: implement department CRUD API`

### Task 5 — Implement Student CRUD and One-to-Many Relationship
- Implement `StudentService`, `StudentController`, and DTOs (`StudentRequest`, `StudentResponse`) supporting `departmentId`.
- Look up `Department` by ID before saving `Student` (fail with `404` if missing).
- Verify FK `department_id` in PostgreSQL and test in Postman.
- **Commit:** `feat: implement student CRUD and department relationship`

### Task 6 — Implement Professor and Course Management
- Implement `ProfessorService` / `ProfessorController` (with `departmentId`) and `CourseService` / `CourseController` (with `professorId` and `CourseRequest` / `CourseResponse`).
- Verify `One-to-Many` relationships and FKs in PostgreSQL; test in Postman.
- **Commit:** `feat: implement professor and course CRUD`

### Task 7 — Implement Student Profile (One-to-One)
- Implement `StudentProfileService` and `StudentProfileController` (`GET`, `POST`, `PUT` `/api/students/{id}/profile`).
- Enforce 1-to-1 uniqueness (`student_id` unique; prevent two profiles for one student).
- Test in Postman.
- **Commit:** `feat: implement student profile one-to-one relationship`

### Task 8 — Implement Enrollment (Many-to-Many)
- Implement `EnrollmentService` and `EnrollmentController` (`/api/enrollments`).
- Validate `studentId` and `courseId` exist, and prevent duplicate `(studentId, courseId)` enrollments (`409 Conflict`).
- Support updating `status` and `grade`, and deleting enrollments. Test in Postman.
- **Commit:** `feat: implement student course enrollment`

### Task 9 — Build the Next.js Frontend
- Build `services/api.ts`, TypeScript types in `src/types/`, layout components (`Navbar`, `Sidebar`), reusable forms, and all 6 pages (Dashboard, Students, Professors, Departments, Courses, Enrollments).
- Ensure loading/error states, relational dropdowns, and full CRUD integration against `http://localhost:8080/api`.
- **Commit:** `feat: build Next.js university management frontend`

### Task 10 — Testing, Review, and Documentation
- **Backend Verification:** All CRUD endpoints, relationships, invalid IDs (`404`), missing required fields (`400`), duplicate enrollment (`409`), PostgreSQL persistence, and no recursive JSON responses.
- **Frontend Verification:** All pages, CRUD flows, loading/error states, backend sync.
- **Code Review:** Remove unused code, ensure clean naming, avoid duplication, keep architecture simple.
- **Documentation:** Create `README.md` with project description, tech stack, DB setup, backend/frontend setup & run instructions, features, and DB relationship diagram/explanation.
- **Commit:** `docs: add README and finalize university management system`

---

## 8. Git Rules & Commit Sequence

- Check `git status` before every commit.
- One commit per logical unit of work; **never commit commented-out code**.
- Test each task before moving to the next.
- Required commit sequence:
  1. `chore: initialize university management project`
  2. `feat: create entities and JPA relationships`
  3. `feat: implement Spring Data JPA repositories`
  4. `feat: implement department CRUD API`
  5. `feat: implement student CRUD and department relationship`
  6. `feat: implement professor and course CRUD`
  7. `feat: implement student profile one-to-one relationship`
  8. `feat: implement student course enrollment`
  9. `feat: build Next.js university management frontend`
  10. `docs: add README and finalize university management system`

---

## 9. Scope Exclusions (What NOT to Implement)

Do **not** implement any of the following:
- Authentication, JWT, Spring Security, or Role-Based Access Control (RBAC)
- Microservices, Docker, or Kubernetes
- Payment systems or Email notifications
- Redis or caching
- Complex reporting, advanced search, or pagination
- Complicated design patterns
