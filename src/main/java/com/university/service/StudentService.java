package com.university.service;

import com.university.dto.student.StudentRequest;
import com.university.dto.student.StudentResponse;
import com.university.entity.Department;
import com.university.entity.Student;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.DepartmentRepository;
import com.university.repository.StudentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class StudentService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;

    public StudentService(StudentRepository studentRepository,
                          DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    public List<StudentResponse> findAll() {
        return studentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public StudentResponse findById(Long id) {
        Student student = getStudentOrThrow(id);
        return toResponse(student);
    }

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
            throw new IllegalStateException(
                    "Student number already exists: " + studentNumber);
        }

        Student student = new Student();
        student.setFirstName(firstName);
        student.setLastName(lastName);
        student.setEmail(email);
        student.setStudentNumber(studentNumber);
        student.setDepartment(department);

        try {
            return toResponse(studentRepository.save(student));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Student email or student number already exists.");
        }
    }

    public StudentResponse update(Long id, StudentRequest request) {
        Student student = getStudentOrThrow(id);

        String firstName = validateRequired(request.getFirstName(), "Student first name");
        String lastName = validateRequired(request.getLastName(), "Student last name");
        String email = validateEmail(request.getEmail());
        String studentNumber = validateStudentNumber(request.getStudentNumber());
        Department department = getDepartmentOrThrow(request.getDepartmentId());

        if (!student.getEmail().equalsIgnoreCase(email)
                && studentRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalStateException("Student email already exists: " + email);
        }
        if (!student.getStudentNumber().equalsIgnoreCase(studentNumber)
                && studentRepository.existsByStudentNumberIgnoreCase(studentNumber)) {
            throw new IllegalStateException(
                    "Student number already exists: " + studentNumber);
        }

        student.setFirstName(firstName);
        student.setLastName(lastName);
        student.setEmail(email);
        student.setStudentNumber(studentNumber);
        student.setDepartment(department);

        try {
            return toResponse(studentRepository.save(student));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Student email or student number already exists.");
        }
    }

    public void delete(Long id) {
        Student student = getStudentOrThrow(id);
        studentRepository.delete(student);
    }

    private Student getStudentOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + id));
    }

    private Department getDepartmentOrThrow(Long departmentId) {
        if (departmentId == null) {
            throw new IllegalArgumentException("Department id is required.");
        }
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + departmentId));
    }

    private String validateRequired(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required.");
        }
        return value.trim();
    }

    private String validateEmail(String email) {
        String trimmed = validateRequired(email, "Student email");
        if (!EMAIL_PATTERN.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Student email format is invalid.");
        }
        return trimmed;
    }

    private String validateStudentNumber(String studentNumber) {
        String trimmed = validateRequired(studentNumber, "Student number");
        return trimmed.toUpperCase();
    }

    private StudentResponse toResponse(Student student) {
        return new StudentResponse(
                student.getId(),
                student.getFirstName(),
                student.getLastName(),
                student.getEmail(),
                student.getStudentNumber(),
                student.getDepartment().getId());
    }
}
