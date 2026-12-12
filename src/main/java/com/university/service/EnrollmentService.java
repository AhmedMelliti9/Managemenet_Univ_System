package com.university.service;

import com.university.dto.enrollment.EnrollmentRequest;
import com.university.dto.enrollment.EnrollmentResponse;
import com.university.dto.enrollment.EnrollmentUpdateRequest;
import com.university.entity.Course;
import com.university.entity.Enrollment;
import com.university.entity.EnrollmentStatus;
import com.university.entity.Student;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.CourseRepository;
import com.university.repository.EnrollmentRepository;
import com.university.repository.StudentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             StudentRepository studentRepository,
                             CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
    }

    public List<EnrollmentResponse> findAll() {
        return enrollmentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public EnrollmentResponse findById(Long id) {
        Enrollment enrollment = getEnrollmentOrThrow(id);
        return toResponse(enrollment);
    }

    public EnrollmentResponse create(EnrollmentRequest request) {
        Student student = getStudentOrThrow(request.getStudentId());
        Course course = getCourseOrThrow(request.getCourseId());
        LocalDate enrollmentDate = validateEnrollmentDate(request.getEnrollmentDate());
        EnrollmentStatus status = validateStatus(request.getStatus());
        String grade = normalizeGrade(request.getGrade());

        if (enrollmentRepository.existsByStudentIdAndCourseId(
                student.getId(), course.getId())) {
            throw new IllegalStateException(
                    "Student is already enrolled in this course.");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrollmentDate(enrollmentDate);
        enrollment.setStatus(status);
        enrollment.setGrade(grade);

        try {
            return toResponse(enrollmentRepository.save(enrollment));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Student is already enrolled in this course.");
        }
    }

    public EnrollmentResponse update(Long id, EnrollmentUpdateRequest request) {
        Enrollment enrollment = getEnrollmentOrThrow(id);

        LocalDate enrollmentDate = validateEnrollmentDate(request.getEnrollmentDate());
        EnrollmentStatus status = validateStatus(request.getStatus());
        String grade = normalizeGrade(request.getGrade());

        enrollment.setEnrollmentDate(enrollmentDate);
        enrollment.setStatus(status);
        enrollment.setGrade(grade);

        return toResponse(enrollmentRepository.save(enrollment));
    }

    public void delete(Long id) {
        Enrollment enrollment = getEnrollmentOrThrow(id);
        enrollmentRepository.delete(enrollment);
    }

    private Enrollment getEnrollmentOrThrow(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Enrollment not found with id: " + id));
    }

    private Student getStudentOrThrow(Long studentId) {
        if (studentId == null) {
            throw new IllegalArgumentException("Student id is required.");
        }
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + studentId));
    }

    private Course getCourseOrThrow(Long courseId) {
        if (courseId == null) {
            throw new IllegalArgumentException("Course id is required.");
        }
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Course not found with id: " + courseId));
    }

    private LocalDate validateEnrollmentDate(LocalDate enrollmentDate) {
        if (enrollmentDate == null) {
            throw new IllegalArgumentException("Enrollment date is required.");
        }
        return enrollmentDate;
    }

    private EnrollmentStatus validateStatus(EnrollmentStatus status) {
        if (status == null) {
            throw new IllegalArgumentException("Enrollment status is required.");
        }
        return status;
    }

    private String normalizeGrade(String grade) {
        if (grade == null || grade.isBlank()) {
            return null;
        }
        return grade.trim().toUpperCase();
    }

    private EnrollmentResponse toResponse(Enrollment enrollment) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getStudent().getId(),
                enrollment.getCourse().getId(),
                enrollment.getEnrollmentDate(),
                enrollment.getStatus(),
                enrollment.getGrade());
    }
}
