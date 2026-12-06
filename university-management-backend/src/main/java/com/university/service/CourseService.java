package com.university.service;

import com.university.dto.CourseRequest;
import com.university.dto.CourseResponse;
import com.university.entity.Course;
import com.university.entity.Professor;
import com.university.exception.BadRequestException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.CourseRepository;
import com.university.repository.ProfessorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final ProfessorRepository professorRepository;

    public CourseService(CourseRepository courseRepository, ProfessorRepository professorRepository) {
        this.courseRepository = courseRepository;
        this.professorRepository = professorRepository;
    }

    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAll().stream().map(this::toResponse).toList();
    }

    public CourseResponse getCourseById(Long id) {
        return toResponse(findCourseById(id));
    }

    public CourseResponse createCourse(CourseRequest request) {
        validateRequest(request);
        Professor professor = findProfessorById(request.getProfessorId());

        Course course = new Course();
        applyFields(course, request, professor);
        return toResponse(courseRepository.save(course));
    }

    public CourseResponse updateCourse(Long id, CourseRequest request) {
        validateRequest(request);
        Course course = findCourseById(id);
        Professor professor = findProfessorById(request.getProfessorId());

        applyFields(course, request, professor);
        return toResponse(courseRepository.save(course));
    }

    public void deleteCourse(Long id) {
        Course course = findCourseById(id);
        courseRepository.delete(course);
    }

    private Course findCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    private Professor findProfessorById(Long professorId) {
        if (professorId == null) {
            throw new BadRequestException("Professor ID is required");
        }
        return professorRepository.findById(professorId)
                .orElseThrow(() -> new ResourceNotFoundException("Professor not found with id: " + professorId));
    }

    private void validateRequest(CourseRequest request) {
        if (request == null
                || isBlank(request.getName())
                || isBlank(request.getCode())
                || request.getCredits() == null
                || request.getCredits() <= 0) {
            throw new BadRequestException("name, code, and positive credits are required");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private void applyFields(Course course, CourseRequest request, Professor professor) {
        course.setName(request.getName().trim());
        course.setCode(request.getCode().trim());
        course.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        course.setCredits(request.getCredits());
        course.setProfessor(professor);
    }

    private CourseResponse toResponse(Course course) {
        Long profId = course.getProfessor() != null ? course.getProfessor().getId() : null;
        String profName = course.getProfessor() != null
                ? course.getProfessor().getFirstName() + " " + course.getProfessor().getLastName()
                : null;
        return new CourseResponse(
                course.getId(),
                course.getName(),
                course.getCode(),
                course.getDescription(),
                course.getCredits(),
                profId,
                profName
        );
    }
}
