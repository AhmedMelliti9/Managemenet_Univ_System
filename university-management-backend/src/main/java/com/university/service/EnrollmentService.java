package com.university.service;

import com.university.dto.EnrollmentRequest;
import com.university.dto.EnrollmentResponse;
import com.university.entity.Course;
import com.university.entity.Enrollment;
import com.university.entity.Student;
import com.university.exception.BadRequestException;
import com.university.exception.ConflictException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.CourseRepository;
import com.university.repository.EnrollmentRepository;
import com.university.repository.StudentRepository;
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

    public List<EnrollmentResponse> getAllEnrollments() {
        return enrollmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    public EnrollmentResponse getEnrollmentById(Long id) {
        return toResponse(findEnrollmentById(id));
    }

    public EnrollmentResponse createEnrollment(EnrollmentRequest request) {
        if (request == null || request.getStudentId() == null || request.getCourseId() == null) {
            throw new BadRequestException("studentId and courseId are required");
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + request.getStudentId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + request.getCourseId()));

        if (enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new ConflictException("Student is already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrollmentDate(request.getEnrollmentDate() != null ? request.getEnrollmentDate() : LocalDate.now());
        enrollment.setStatus(isBlank(request.getStatus()) ? "ENROLLED" : request.getStatus().trim().toUpperCase());
        enrollment.setGrade(request.getGrade() != null ? request.getGrade().trim() : null);

        return toResponse(enrollmentRepository.save(enrollment));
    }

    public EnrollmentResponse updateEnrollment(Long id, EnrollmentRequest request) {
        if (request == null) {
            throw new BadRequestException("Request body is required");
        }
        Enrollment enrollment = findEnrollmentById(id);

        if (!isBlank(request.getStatus())) {
            enrollment.setStatus(request.getStatus().trim().toUpperCase());
        }
        enrollment.setGrade(request.getGrade() != null ? request.getGrade().trim() : null);
        if (request.getEnrollmentDate() != null) {
            enrollment.setEnrollmentDate(request.getEnrollmentDate());
        }

        return toResponse(enrollmentRepository.save(enrollment));
    }

    public void deleteEnrollment(Long id) {
        Enrollment enrollment = findEnrollmentById(id);
        enrollmentRepository.delete(enrollment);
    }

    private Enrollment findEnrollmentById(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private EnrollmentResponse toResponse(Enrollment enrollment) {
        Student student = enrollment.getStudent();
        Course course = enrollment.getCourse();
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getEnrollmentDate(),
                enrollment.getGrade(),
                enrollment.getStatus(),
                student != null ? student.getId() : null,
                student != null ? student.getFirstName() + " " + student.getLastName() : null,
                course != null ? course.getId() : null,
                course != null ? course.getName() : null,
                course != null ? course.getCode() : null
        );
    }
}
