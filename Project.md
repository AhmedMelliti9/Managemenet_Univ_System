# University Management System

## 1. Project Overview

Build a simple University Management System that allows an administrator to manage students, professors, departments, courses, and student enrollments.

The application will have a REST API backend developed with Spring Boot and a frontend developed with Next.js.

PostgreSQL will be used as the database.

The main objective is to practice:
- Spring Boot application architecture.
- Controller, Service, Repository, and Entity layers.
- REST API development and CRUD operations.
- Hibernate and Spring Data JPA.
- One-to-One, One-to-Many, and Many-to-Many relationships.
- Connecting a Next.js frontend to a Spring Boot backend.
- Database relationships using PostgreSQL.

**Keep the application simple. Do not implement unnecessary features or complicated architecture.**
**push to this github repo: 'https://github.com/AhmedMelliti9/Managemenet_Univ_System.git'
for postgreSQL connction: 
spring.datasource.url=jdbc:postgresql://localhost:5432/management
spring.datasource.username=postgres
spring.datasource.password=postgresahmed
---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Frontend Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Spring Boot |
| Backend Language | Java |
| Build Tool | Maven |
| ORM | Hibernate |
| Persistence | Spring Data JPA |
| Database | PostgreSQL |
| Database Driver | PostgreSQL JDBC Driver |
| Boilerplate Reduction | Lombok |
| API | Spring Web / REST API |
| Version Control | Git and GitHub |
| API Testing | Postman |

### Backend Dependencies

Create the Spring Boot project with the following dependencies:

- Spring Web
- Spring Data JPA
- PostgreSQL Driver
- Lombok

Use Maven as the build tool.

**Important:**
- Spring Data JPA provides the JPA integration.
- Hibernate is the default JPA implementation used by Spring Boot.
- PostgreSQL Driver allows Spring Boot to communicate with PostgreSQL.
- Lombok reduces boilerplate code using annotations such as `@Getter`, `@Setter`, and `@NoArgsConstructor`.

Do not add unnecessary dependencies.

---

## 3. Main Entities

The application will have six main entities.

### 3.1 Department

Represents a university department.

Attributes:
- id
- name
- description

Example: Computer Science, Business, Mathematics.

### 3.2 Student

Represents a university student.

Attributes:
- id
- firstName
- lastName
- email
- studentNumber
- department

### 3.3 StudentProfile

Contains additional information about a student.

Attributes:
- id
- phoneNumber
- address
- dateOfBirth

### 3.4 Professor

Represents a university professor.

Attributes:
- id
- firstName
- lastName
- email
- specialization
- department

### 3.5 Course

Represents a university course.

Attributes:
- id
- name
- code
- description
- credits
- professor

### 3.6 Enrollment

Represents the registration of a student in a course.

Attributes:
- id
- enrollmentDate
- grade
- status
- student
- course

Status examples:
- ENROLLED
- COMPLETED
- CANCELLED

---

## 4. Database Relationships

Implement the following relationships using JPA annotations.

### Relationship 1 — One-to-Many

**Department → Students**

One department can have multiple students.

- Department uses `@OneToMany`.
- Student uses `@ManyToOne`.

The Student table contains the foreign key `department_id`.

### Relationship 2 — One-to-Many

**Professor → Courses**

One professor can teach multiple courses.

- Professor uses `@OneToMany`.
- Course uses `@ManyToOne`.

The Course table contains the foreign key `professor_id`.

### Relationship 3 — One-to-One

**Student → StudentProfile**

One student has one profile.

- Student uses `@OneToOne`.
- StudentProfile uses `@OneToOne` with `mappedBy`.

The StudentProfile table contains the foreign key `student_id`, which must be unique.

### Relationship 4 — Many-to-Many

**Students ↔ Courses**

A student can enroll in multiple courses, and a course can have multiple students.

Implement this relationship through the Enrollment entity.

- Student uses `@OneToMany` with Enrollment.
- Course uses `@OneToMany` with Enrollment.
- Enrollment uses `@ManyToOne` with Student.
- Enrollment uses `@ManyToOne` with Course.

The Enrollment table acts as the join table and contains:
- student_id
- course_id
- enrollment_date
- grade
- status

This is a Many-to-Many relationship implemented using an intermediate entity.

### Relationship 5 — Department → Professors

One department can have multiple professors.

- Department uses `@OneToMany`.
- Professor uses `@ManyToOne`.

### Database Summary

| Entity | Relationship | Entity |
|---|---|---|
| Department | One-to-Many | Student |
| Department | One-to-Many | Professor |
| Professor | One-to-Many | Course |
| Student | One-to-One | StudentProfile |
| Student | One-to-Many | Enrollment |
| Course | One-to-Many | Enrollment |

---

## 5. Backend Architecture

Use a simple layered architecture.

Each layer must have one clear responsibility.

- **Entity:** Represents database tables and relationships.
- **Repository:** Communicates with the database using Spring Data JPA.
- **Service:** Contains application logic.
- **Controller:** Exposes REST API endpoints.
- **DTO:** Used for request and response objects where needed.

### Backend Folder Structure

```text
university-management-backend/
│
├── src/
│   ├── main/
│   │   ├── java/com/university/
│   │   │   │
│   │   │   ├── UniversityManagementApplication.java
│   │   │   │
│   │   │   ├── entity/
│   │   │   │   ├── Department.java
│   │   │   │   ├── Student.java
│   │   │   │   ├── StudentProfile.java
│   │   │   │   ├── Professor.java
│   │   │   │   ├── Course.java
│   │   │   │   └── Enrollment.java
│   │   │   │
│   │   │   ├── repository/
│   │   │   │   ├── DepartmentRepository.java
│   │   │   │   ├── StudentRepository.java
│   │   │   │   ├── StudentProfileRepository.java
│   │   │   │   ├── ProfessorRepository.java
│   │   │   │   ├── CourseRepository.java
│   │   │   │   └── EnrollmentRepository.java
│   │   │   │
│   │   │   ├── service/
│   │   │   │   ├── DepartmentService.java
│   │   │   │   ├── StudentService.java
│   │   │   │   ├── StudentProfileService.java
│   │   │   │   ├── ProfessorService.java
│   │   │   │   ├── CourseService.java
│   │   │   │   └── EnrollmentService.java
│   │   │   │
│   │   │   ├── controller/
│   │   │   │   ├── DepartmentController.java
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── StudentProfileController.java
│   │   │   │   ├── ProfessorController.java
│   │   │   │   ├── CourseController.java
│   │   │   │   └── EnrollmentController.java
│   │   │   │
│   │   │   └── dto/
│   │   │       ├── StudentRequest.java
│   │   │       ├── StudentResponse.java
│   │   │       ├── CourseRequest.java
│   │   │       └── CourseResponse.java
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
└── pom.xml
```

Keep DTOs simple. You do not need a DTO for every entity immediately. Introduce them when needed, especially to avoid returning nested JPA entities directly from the API.

---

## 6. Frontend Architecture

Use Next.js with TypeScript and Tailwind CSS.

### Frontend Folder Structure

```text
university-management-frontend/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── students/
│   │   │   └── page.tsx
│   │   ├── professors/
│   │   │   └── page.tsx
│   │   ├── departments/
│   │   │   └── page.tsx
│   │   ├── courses/
│   │   │   └── page.tsx
│   │   └── enrollments/
│   │       └── page.tsx
│   │
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StudentForm.tsx
│   │   ├── ProfessorForm.tsx
│   │   ├── DepartmentForm.tsx
│   │   ├── CourseForm.tsx
│   │   └── EnrollmentForm.tsx
│   │
│   ├── services/
│   │   └── api.ts
│   │
│   └── types/
│       ├── student.ts
│       ├── professor.ts
│       ├── department.ts
│       ├── course.ts
│       └── enrollment.ts
│
└── package.json
```

### Frontend Pages

**Dashboard**
- Display total students.
- Display total professors.
- Display total courses.
- Display total departments.

**Students**
- Display all students.
- Add a student.
- Edit a student.
- Delete a student.
- View student profile.
- View enrolled courses.

**Professors**
- Display all professors.
- Add, edit and delete professors.
- View courses taught by a professor.

**Departments**
- Display all departments.
- Add, edit and delete departments.
- View students and professors in a department.

**Courses**
- Display all courses.
- Add, edit and delete courses.
- Assign a professor to a course.
- View enrolled students.

**Enrollments**
- Enroll a student in a course.
- Display all enrollments.
- Update enrollment status or grade.
- Delete an enrollment.

---

## 7. REST API Endpoints

Use the following endpoints.

### Departments

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/departments | Get all departments |
| GET | /api/departments/{id} | Get department by ID |
| POST | /api/departments | Create department |
| PUT | /api/departments/{id} | Update department |
| DELETE | /api/departments/{id} | Delete department |

### Students

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students | Get all students |
| GET | /api/students/{id} | Get student by ID |
| POST | /api/students | Create student |
| PUT | /api/students/{id} | Update student |
| DELETE | /api/students/{id} | Delete student |

### Professors

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/professors | Get all professors |
| GET | /api/professors/{id} | Get professor by ID |
| POST | /api/professors | Create professor |
| PUT | /api/professors/{id} | Update professor |
| DELETE | /api/professors/{id} | Delete professor |

### Courses

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/courses | Get all courses |
| GET | /api/courses/{id} | Get course by ID |
| POST | /api/courses | Create course |
| PUT | /api/courses/{id} | Update course |
| DELETE | /api/courses/{id} | Delete course |

### Enrollments

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/enrollments | Get all enrollments |
| GET | /api/enrollments/{id} | Get enrollment by ID |
| POST | /api/enrollments | Enroll a student in a course |
| PUT | /api/enrollments/{id} | Update enrollment |
| DELETE | /api/enrollments/{id} | Delete enrollment |

### Student Profiles

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students/{id}/profile | Get student profile |
| POST | /api/students/{id}/profile | Create student profile |
| PUT | /api/students/{id}/profile | Update student profile |

---

## 8. Development Tasks (10 Tasks)

Implement the application incrementally.

Each task must be completed and tested before moving to the next one.

### Task 1 — Initialize the Project

Create two separate projects:

1. Spring Boot backend using Maven.
2. Next.js frontend using TypeScript.

Configure the required Spring Boot dependencies:
- Spring Web
- Spring Data JPA
- PostgreSQL Driver
- Lombok

Configure Tailwind CSS in Next.js.

Create the PostgreSQL database:

`university_management`

Configure `application.properties` with:
- Database URL
- Database username
- Database password
- PostgreSQL driver
- JPA configuration

Use `spring.jpa.hibernate.ddl-auto=update` during development.

Verify that:
- Spring Boot starts successfully.
- PostgreSQL connection works.
- Next.js starts successfully.

Do not implement any business functionality yet.

Commit: `"chore: initialize university management project"`

---

### Task 2 — Create Entities and Database Relationships

Create the six entities:

- Department
- Student
- StudentProfile
- Professor
- Course
- Enrollment

Implement the relationships defined in Section 4 using JPA annotations.

Use:
- `@Entity`
- `@Id`
- `@GeneratedValue`
- `@OneToOne`
- `@OneToMany`
- `@ManyToOne`
- `@JoinColumn`
- `mappedBy`

Use Lombok to reduce boilerplate code.

Important:
- Do not generate database tables manually.
- Let Hibernate create/update the tables.
- Avoid `@Data` on entities because bidirectional relationships can cause recursive `toString`, `equals`, and `hashCode` calls.
- Avoid returning entity relationships recursively in REST responses.

Verify that Hibernate creates the expected tables and foreign keys in PostgreSQL.

Commit: `"feat: create entities and JPA relationships"`

---

### Task 3 — Create Repository Layer

Create one repository interface for each entity.

Each repository should extend `JpaRepository`.

Example:

`StudentRepository extends JpaRepository<Student, Long>`

Create repositories for:
- Department
- Student
- StudentProfile
- Professor
- Course
- Enrollment

Do not write SQL queries manually.

Use the methods already provided by JpaRepository:
- save()
- findAll()
- findById()
- deleteById()
- existsById()

Commit: `"feat: implement Spring Data JPA repositories"`

---

### Task 4 — Implement Department CRUD

Implement the Department service and controller.

Required functionality:

- Create a department.
- Get all departments.
- Get a department by ID.
- Update a department.
- Delete a department.

Use the following architecture:

Controller → Service → Repository → Database

Expose the endpoints defined in the Department API section.

Return appropriate HTTP status codes:
- 200 OK
- 201 Created
- 404 Not Found

Test all endpoints using Postman.

Commit: `"feat: implement department CRUD API"`

---

### Task 5 — Implement Student CRUD and One-to-Many Relationship

Implement StudentService and StudentController.

Required functionality:

- Create a student.
- Get all students.
- Get a student by ID.
- Update a student.
- Delete a student.

When creating a student, allow assigning an existing department using `departmentId`.

Example request:

```json
{
  "firstName": "Ahmed",
  "lastName": "Melliti",
  "email": "ahmed@example.com",
  "studentNumber": "STU001",
  "departmentId": 1
}
```

The service must find the department using its ID before saving the student.

Verify that:
- A department can have multiple students.
- Each student belongs to one department.
- The foreign key is stored correctly in PostgreSQL.

Test all endpoints using Postman.

Commit: `"feat: implement student CRUD and department relationship"`

---

### Task 6 — Implement Professor and Course Management

Implement Professor and Course services and controllers.

Professor functionality:
- Create professor.
- Get all professors.
- Get professor by ID.
- Update professor.
- Delete professor.

Course functionality:
- Create course.
- Get all courses.
- Get course by ID.
- Update course.
- Delete course.

When creating a professor, allow assigning an existing department using `departmentId`.

When creating a course, allow assigning an existing professor using `professorId`.

Example course request:

```json
{
  "name": "Database Systems",
  "code": "CS301",
  "description": "Introduction to database systems",
  "credits": 3,
  "professorId": 1
}
```

Verify that:
- One professor can teach multiple courses.
- Each course has one professor.
- Foreign keys are correctly stored.

Test all endpoints using Postman.

Commit: `"feat: implement professor and course CRUD"`

---

### Task 7 — Implement Student Profile (One-to-One)

Implement StudentProfileService and StudentProfileController.

Required functionality:
- Create a profile for a student.
- Get a student's profile.
- Update a student's profile.

A profile must belong to exactly one student.

Use the student ID to associate the profile with an existing student.

Verify that:
- One student has at most one profile.
- Two different profiles cannot belong to the same student.
- The foreign key in StudentProfile is unique.

Test the endpoints using Postman.

Commit: `"feat: implement student profile one-to-one relationship"`

---

### Task 8 — Implement Enrollment (Many-to-Many)

Implement EnrollmentService and EnrollmentController.

This task connects Students and Courses through the Enrollment entity.

Required functionality:
- Enroll a student in a course.
- Get all enrollments.
- Get enrollment by ID.
- Update enrollment grade and status.
- Delete an enrollment.

Example request:

```json
{
  "studentId": 1,
  "courseId": 1,
  "enrollmentDate": "2026-12-01",
  "status": "ENROLLED",
  "grade": null
}
```

The service must:
- Find the student by ID.
- Find the course by ID.
- Create the enrollment.
- Save the enrollment.

Verify that:
- A student can enroll in multiple courses.
- A course can have multiple students.
- Each enrollment references one student and one course.
- The same student cannot enroll in the same course twice.

Test all endpoints using Postman.

Commit: `"feat: implement student course enrollment"`

---

### Task 9 — Build the Next.js Frontend

Create a simple and clean university administration dashboard.

Use Next.js, TypeScript and Tailwind CSS.

Implement:

1. Dashboard with basic statistics.
2. Students page with CRUD operations.
3. Professors page with CRUD operations.
4. Departments page with CRUD operations.
5. Courses page with CRUD operations.
6. Enrollments page with CRUD operations.

Create an API service file to communicate with Spring Boot.

Example:

```typescript
const API_URL = "http://localhost:8080/api";

export async function getStudents() {
  const response = await fetch(`${API_URL}/students`);

  if (!response.ok) {
    throw new Error("Failed to fetch students");
  }

  return response.json();
}
```

Use reusable components for forms and tables where appropriate.

Requirements:
- Display data from the backend.
- Add new records through forms.
- Edit existing records.
- Delete records.
- Display loading and error states.
- Allow selecting an existing department when creating a student.
- Allow selecting an existing professor when creating a course.
- Allow selecting a student and course when creating an enrollment.

Do not store application data in localStorage. PostgreSQL is the source of truth.

Commit: `"feat: build Next.js university management frontend"`

---

### Task 10 — Testing, Review and Documentation

Review the complete application.

Backend:
- Verify all CRUD endpoints.
- Test relationships.
- Test invalid IDs.
- Test missing required fields.
- Test duplicate student-course enrollment.
- Verify data persistence in PostgreSQL.

Frontend:
- Verify all pages.
- Test create, update and delete operations.
- Verify that frontend data reflects backend changes.
- Test loading and error states.

Code review:
- Remove unused code.
- Use clear variable and class names.
- Avoid duplicated logic.
- Keep the architecture simple.
- Verify that the application does not expose recursive entity relationships in JSON responses.

Create a README.md containing:
- Project description.
- Technology stack.
- Database setup.
- Backend installation and execution.
- Frontend installation and execution.
- Main features.
- Database relationship diagram or explanation.

Commit: `"docs: add README and finalize university management system"`

---

## 9. Error Handling Requirements

Keep error handling simple.

| Scenario | Expected HTTP Status |
|---|---|
| Resource created successfully | 201 Created |
| Resource retrieved successfully | 200 OK |
| Resource updated successfully | 200 OK |
| Resource deleted successfully | 204 No Content |
| Resource not found | 404 Not Found |
| Invalid request data | 400 Bad Request |
| Duplicate student-course enrollment | 409 Conflict |

Examples:
- Creating a student with a non-existent department ID must fail.
- Creating a course with a non-existent professor ID must fail.
- Enrolling a student in a non-existent course must fail.
- Enrolling the same student in the same course twice must fail.

Do not build a complicated exception-handling framework. Use simple exceptions and a basic `@RestControllerAdvice` if needed.

---

## 10. Git Requirements

Use Git throughout development.

Each task must have at least one logical commit.

Required commit sequence:

```text
chore: initialize university management project
feat: create entities and JPA relationships
feat: implement Spring Data JPA repositories
feat: implement department CRUD API
feat: implement student CRUD and department relationship
feat: implement professor and course CRUD
feat: implement student profile one-to-one relationship
feat: implement student course enrollment
feat: build Next.js university management frontend
docs: add README and finalize university management system
```

Rules:
- One commit should represent one logical unit of work.
- Use clear commit messages.
- Do not commit commented-out code.
- Check `git status` before committing.
- Test your work before moving to the next task.

---

## 11. Project Scope — What NOT to Implement

To keep this project suitable for a beginner academic assignment, do not implement:

- Authentication or JWT.
- Role-based access control.
- Spring Security.
- Microservices.
- Docker or Kubernetes.
- Payment systems.
- Email notifications.
- Complex reporting.
- Redis or caching.
- Advanced search or pagination.
- Complicated design patterns.

Focus on CRUD, REST APIs, database relationships, and frontend/backend integration.

---

