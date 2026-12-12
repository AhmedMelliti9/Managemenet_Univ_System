package com.university.service;

import com.university.dto.course.CourseRequest;
import com.university.dto.course.CourseResponse;
import com.university.entity.Course;
import com.university.entity.Professor;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.CourseRepository;
import com.university.repository.EnrollmentRepository;
import com.university.repository.ProfessorRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final ProfessorRepository professorRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseService(CourseRepository courseRepository,
                         ProfessorRepository professorRepository,
                         EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.professorRepository = professorRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    public List<CourseResponse> findAll() {
        return courseRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CourseResponse findById(Long id) {
        Course course = getCourseOrThrow(id);
        return toResponse(course);
    }

    public CourseResponse create(CourseRequest request) {
        String name = validateRequired(request.getName(), "Course name");
        String code = validateCode(request.getCode());
        String description = validateDescription(request.getDescription());
        Integer credits = validateCredits(request.getCredits());
        Professor professor = getProfessorOrThrow(request.getProfessorId());

        if (courseRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalStateException("Course code already exists: " + code);
        }

        Course course = new Course();
        course.setName(name);
        course.setCode(code);
        course.setDescription(description);
        course.setCredits(credits);
        course.setProfessor(professor);

        try {
            return toResponse(courseRepository.save(course));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Course code already exists: " + code);
        }
    }

    public CourseResponse update(Long id, CourseRequest request) {
        Course course = getCourseOrThrow(id);

        String name = validateRequired(request.getName(), "Course name");
        String code = validateCode(request.getCode());
        String description = validateDescription(request.getDescription());
        Integer credits = validateCredits(request.getCredits());
        Professor professor = getProfessorOrThrow(request.getProfessorId());

        if (!course.getCode().equalsIgnoreCase(code)
                && courseRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalStateException("Course code already exists: " + code);
        }

        course.setName(name);
        course.setCode(code);
        course.setDescription(description);
        course.setCredits(credits);
        course.setProfessor(professor);

        try {
            return toResponse(courseRepository.save(course));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Course code already exists: " + code);
        }
    }

    public void delete(Long id) {
        Course course = getCourseOrThrow(id);

        if (enrollmentRepository.existsByCourseId(id)) {
            throw new IllegalStateException(
                    "Course cannot be deleted while enrollments exist.");
        }

        try {
            courseRepository.delete(course);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Course cannot be deleted while enrollments exist.");
        }
    }

    private Course getCourseOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Course not found with id: " + id));
    }

    private Professor getProfessorOrThrow(Long professorId) {
        if (professorId == null) {
            throw new IllegalArgumentException("Professor id is required.");
        }
        return professorRepository.findById(professorId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Professor not found with id: " + professorId));
    }

    private String validateRequired(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required.");
        }
        return value.trim();
    }

    private String validateCode(String code) {
        String trimmed = validateRequired(code, "Course code");
        return trimmed.toUpperCase();
    }

    private String validateDescription(String description) {
        String trimmed = validateRequired(description, "Course description");
        if (trimmed.length() > 1000) {
            throw new IllegalArgumentException(
                    "Course description must not exceed 1000 characters.");
        }
        return trimmed;
    }

    private Integer validateCredits(Integer credits) {
        if (credits == null) {
            throw new IllegalArgumentException("Course credits are required.");
        }
        if (credits < 1 || credits > 12) {
            throw new IllegalArgumentException(
                    "Course credits must be between 1 and 12.");
        }
        return credits;
    }

    private CourseResponse toResponse(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getName(),
                course.getCode(),
                course.getDescription(),
                course.getCredits(),
                course.getProfessor().getId());
    }
}
