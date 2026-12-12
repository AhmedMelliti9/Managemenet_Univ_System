# University Management System

## Project Description
This project is a simple University Management System for an administrator to manage departments, students, professors, courses, student profiles, and enrollments. It follows a simple full-stack architecture:
- Spring Boot REST API backend
- Next.js (TypeScript + Tailwind CSS) frontend
- PostgreSQL database

The backend exposes REST endpoints under `http://localhost:8080/api`, and the frontend consumes them from `http://localhost:3000`. PostgreSQL is the single source of truth (no `localStorage` is used for application data).

## Technology Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Backend | Spring Boot 4, Java 21, Spring Web, Spring Data JPA |
| ORM | Hibernate (JPA implementation) |
| Database | PostgreSQL (JDBC driver) |
| Build Tools | Maven (backend), npm/Next.js (frontend) |
| Boilerplate | Lombok (`@Getter`, `@Setter`, `@NoArgsConstructor`) |

## Database Setup
1. Install PostgreSQL and make sure it is running on `localhost:5432`.
2. Create the database used by the backend:
   ```sql
   CREATE DATABASE management;
   ```
3. Backend datasource configuration (`university-management-backend/src/main/resources/application.properties`):
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/management
   spring.datasource.username=postgres
   spring.datasource.password=postgresahmed
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   ```
4. Tables are created/updated automatically by Hibernate (`ddl-auto=update`). No manual SQL schema scripts are required.

## Backend Setup and Run
### Prerequisites
- Java 21
- PostgreSQL running with the `management` database
- Maven is optional because the project includes the Maven Wrapper (`mvnw.cmd`)

### Run
```powershell
cd university-management-backend
.\mvnw.cmd spring-boot:run
```

The API starts at `http://localhost:8080`.

### Build / Verify
```powershell
cd university-management-backend
.\mvnw.cmd -DskipTests compile
```

## Frontend Setup and Run
### Prerequisites
- Node.js and npm

### Install and Run
```powershell
cd university-management-frontend
npm install
npm run dev
```

The frontend starts at `http://localhost:3000`.

### Build / Lint
```powershell
cd university-management-frontend
npm run build
npm run lint
```

## Docker Setup and Run
The application can also run with Docker Compose. The published images are:

- `mellitiahmed/university-management-backend:1.0`
- `mellitiahmed/university-management-frontend:1.0`

### Prerequisites
- Docker Desktop or Docker Engine with Compose v2

### Run
1. Create a `.env` file in the repository root:
   ```env
   POSTGRES_DB=management
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=choose-a-strong-password
   ```
2. Pull and start the stack:
   ```bash
   docker compose pull
   docker compose up -d
   ```
3. Open `http://localhost:3000`. The API is available at `http://localhost:8080/api`.

Services started by Compose:
- `frontend`: Next.js frontend on port `3000`
- `backend`: Spring Boot API on port `8080`
- `db`: PostgreSQL 16, available only inside the Docker network

Data is stored in the named volume `management-postgres-data`, so it survives container restarts and `docker compose down`. To rebuild the images from source, run `docker compose up -d --build`.

## Features
- Departments: create, list, edit, delete.
- Students: create, list, edit, delete; assign each student to a department.
- Student Profile: view/create/update one profile per student (phone, address, date of birth).
- Professors: create, list, edit, delete; assign each professor to a department.
- Courses: create, list, edit, delete; assign each course to a professor.
- Enrollments: enroll a student in a course, list, update status/grade, delete; prevents duplicate student-course enrollment.
- Dashboard: shows counts and quick navigation.
- UI states: loading and error messages, relational dropdowns for linked entities.

## REST API Overview
Base URL: `http://localhost:8080/api`

- Departments: `GET/POST /departments`, `GET/PUT/DELETE /departments/{id}`
- Students: `GET/POST /students`, `GET/PUT/DELETE /students/{id}`
- Student Profile: `GET/POST/PUT /students/{id}/profile`
- Professors: `GET/POST /professors`, `GET/PUT/DELETE /professors/{id}`
- Courses: `GET/POST /courses`, `GET/PUT/DELETE /courses/{id}`
- Enrollments: `GET/POST /enrollments`, `GET/PUT/DELETE /enrollments/{id}`

### HTTP Status Codes
- `200 OK`: successful GET/PUT
- `201 Created`: successful POST
- `204 No Content`: successful DELETE
- `400 Bad Request`: missing/invalid required data
- `404 Not Found`: missing resource or invalid related ID
- `409 Conflict`: duplicate enrollment or duplicate student profile

## Work Principle of Each Layer

### 1. Frontend (Presentation Layer) - Next.js
**Location:** `university-management-frontend/src/`

**How it works:**
- Pages in `src/app/*/page.tsx` render the UI for each module (dashboard, students, professors, departments, courses, enrollments).
- Reusable form components in `src/components/` handle user input (e.g. `StudentForm`, `CourseForm`).
- The frontend does not access the database directly. It calls backend REST endpoints through `src/services/api.ts`.
- `api.ts` uses `fetch` with `Content-Type: application/json`, parses JSON responses, and throws readable errors (including backend error messages).
- TypeScript types in `src/types/` define the shape of API requests/responses to keep UI code consistent.
- Each page manages loading/error/data state with React hooks, loads data on mount, and refreshes after create/update/delete actions.
- Relational fields are selected via dropdowns (department for student/professor, professor for course, student/course for enrollment), so the UI sends IDs that the backend can resolve.

**Principle:** UI collects input -> calls API service -> displays backend response/state. No business persistence in the browser.

### 2. Controller Layer (API/HTTP Layer) - Spring Web
**Location:** `university-management-backend/src/main/java/com/university/controller/`

**How it works:**
- Controllers define REST endpoints with `@RestController` and `@RequestMapping`.
- Each method maps an HTTP action (`@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`) to a service method.
- Controllers receive path variables (`id`) and JSON bodies (`@RequestBody` DTO/request objects).
- Controllers do not contain business logic or database code; they delegate to services.
- Controllers return `ResponseEntity` with proper HTTP status codes (`200`, `201`, `204`).

**Principle:** Translate HTTP requests into service calls and service results into HTTP responses.

### 3. DTO Layer (API Contract Layer)
**Location:** `university-management-backend/src/main/java/com/university/dto/`

**How it works:**
- Request DTOs (`StudentRequest`, `CourseRequest`, etc.) define the data the client is allowed to send (including relation IDs like `departmentId`, `professorId`, `studentId`, `courseId`).
- Response DTOs (`StudentResponse`, `CourseResponse`, etc.) define safe, flat data returned to the client (including resolved names like `departmentName`).
- Services convert Entities <-> DTOs.

**Principle:** Keep the API contract simple and prevent exposing recursive JPA entity graphs in JSON.

### 4. Service Layer (Business Logic Layer)
**Location:** `university-management-backend/src/main/java/com/university/service/`

**How it works:**
- Services contain the application rules and orchestration.
- They validate required fields and throw `BadRequestException` for invalid input.
- They resolve related entities by ID using repositories (e.g. student needs department, course needs professor, enrollment needs student + course).
- If a required resource does not exist, they throw `ResourceNotFoundException`.
- They enforce business constraints:
  - one profile per student (`existsByStudentId` check -> `ConflictException`)
  - no duplicate enrollment for same student/course (`existsByStudentIdAndCourseId` -> `ConflictException`)
- They map entities to response DTOs so controllers return clean JSON.

**Principle:** All business decisions happen here; controllers stay thin and repositories stay simple.

### 5. Repository Layer (Data Access Layer) - Spring Data JPA
**Location:** `university-management-backend/src/main/java/com/university/repository/`

**How it works:**
- Each repository extends `JpaRepository<Entity, Long>`.
- Repositories provide built-in CRUD methods (`findAll`, `findById`, `save`, `delete`, `existsById`) with no manual SQL.
- A few derived query methods are used for business checks (`findByStudentId`, `existsByStudentId`, `existsByStudentIdAndCourseId`).

**Principle:** Abstract database access; let Spring Data JPA generate queries.

### 6. Entity/Model Layer (Persistence Mapping Layer) - JPA/Hibernate
**Location:** `university-management-backend/src/main/java/com/university/entity/`

**How it works:**
- Entities represent database tables and relationships using JPA annotations (`@Entity`, `@Id`, `@GeneratedValue`, `@OneToMany`, `@ManyToOne`, `@OneToOne`, `@JoinColumn`).
- Lombok generates getters/setters/constructors; `@Data` is avoided to prevent recursive `toString/equals/hashCode` issues in bidirectional relations.
- Hibernate uses these mappings to create/update tables and foreign keys.

**Principle:** Define the domain structure and how Java objects map to relational tables.

### 7. Exception Handling Layer (Cross-cutting)
**Location:** `university-management-backend/src/main/java/com/university/exception/`

**How it works:**
- Custom exceptions represent error cases (`ResourceNotFoundException`, `BadRequestException`, `ConflictException`).
- `GlobalExceptionHandler` (`@RestControllerAdvice`) catches them and returns consistent JSON errors with the correct HTTP status.

**Principle:** Centralize error-to-HTTP mapping for clean, predictable API behavior.

### 8. Configuration Layer
**Location:** `university-management-backend/src/main/java/com/university/config/WebConfig.java`

**How it works:**
- Configures CORS for `/api/**` to allow the Next.js frontend (`http://localhost:3000`) to call the backend during local development.

**Principle:** Enable frontend-backend communication safely in local dev.

## Database Relationship Diagram / Explanation

```text
Department (1) ----< (many) Student
Department (1) ----< (many) Professor
Professor  (1) ----< (many) Course
Student    (1) ----1 (one)  StudentProfile
Student    (1) ----< (many) Enrollment >---- (1) Course
```

### Relationship Details
- **Department -> Student (One-to-Many):** one department has many students; each student belongs to one department (`student.department_id`).
- **Department -> Professor (One-to-Many):** one department has many professors; each professor belongs to one department (`professor.department_id`).
- **Professor -> Course (One-to-Many):** one professor teaches many courses; each course is assigned to one professor (`course.professor_id`).
- **Student <-> StudentProfile (One-to-One):** one student has at most one profile; profile owns FK (`student_profile.student_id`, unique).
- **Student <-> Course via Enrollment (Many-to-Many through intermediate entity):** `Enrollment` links `student_id` and `course_id` and stores extra fields (`enrollmentDate`, `status`, `grade`). Duplicate `(student, course)` pairs are blocked by service validation.

## End-to-End Request Flow (Example)
Example: "Create a student"
1. User fills the student form in Next.js and selects a department.
2. Frontend `api.ts` sends `POST /api/students` with JSON (`departmentId` included).
3. `StudentController` receives the request and calls `StudentService.createStudent(...)`.
4. `StudentService` validates input, loads the `Department` by ID, creates a `Student` entity, and saves it via `StudentRepository`.
5. Repository uses Spring Data JPA/Hibernate to persist the row in PostgreSQL.
6. Service returns a `StudentResponse` DTO; controller responds with `201 Created`.
7. Frontend refreshes list and displays the new student.

## Notes / Verification Status
- Backend CRUD endpoints, relationship mappings, DTO responses, and exception handling are implemented.
- Frontend pages/components are implemented and connected to the backend API.
- Frontend production build passes (`npm run build`).
- Frontend lint currently reports existing `react-hooks/set-state-in-effect` rule violations in page/form components (build and TypeScript still pass).

## Repository
- Remote: `https://github.com/AhmedMelliti9/Managemenet_Univ_System.git`
