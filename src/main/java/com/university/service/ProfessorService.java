package com.university.service;

import com.university.dto.professor.ProfessorRequest;
import com.university.dto.professor.ProfessorResponse;
import com.university.entity.Department;
import com.university.entity.Professor;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.CourseRepository;
import com.university.repository.DepartmentRepository;
import com.university.repository.ProfessorRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class ProfessorService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final ProfessorRepository professorRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;

    public ProfessorService(ProfessorRepository professorRepository,
                            DepartmentRepository departmentRepository,
                            CourseRepository courseRepository) {
        this.professorRepository = professorRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
    }

    public List<ProfessorResponse> findAll() {
        return professorRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProfessorResponse findById(Long id) {
        Professor professor = getProfessorOrThrow(id);
        return toResponse(professor);
    }

    public ProfessorResponse create(ProfessorRequest request) {
        String firstName = validateRequired(request.getFirstName(), "Professor first name");
        String lastName = validateRequired(request.getLastName(), "Professor last name");
        String email = validateEmail(request.getEmail());
        String specialization = validateRequired(request.getSpecialization(), "Professor specialization");
        Department department = getDepartmentOrThrow(request.getDepartmentId());

        if (professorRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalStateException("Professor email already exists: " + email);
        }

        Professor professor = new Professor();
        professor.setFirstName(firstName);
        professor.setLastName(lastName);
        professor.setEmail(email);
        professor.setSpecialization(specialization);
        professor.setDepartment(department);

        try {
            return toResponse(professorRepository.save(professor));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Professor email already exists: " + email);
        }
    }

    public ProfessorResponse update(Long id, ProfessorRequest request) {
        Professor professor = getProfessorOrThrow(id);

        String firstName = validateRequired(request.getFirstName(), "Professor first name");
        String lastName = validateRequired(request.getLastName(), "Professor last name");
        String email = validateEmail(request.getEmail());
        String specialization = validateRequired(request.getSpecialization(), "Professor specialization");
        Department department = getDepartmentOrThrow(request.getDepartmentId());

        if (!professor.getEmail().equalsIgnoreCase(email)
                && professorRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalStateException("Professor email already exists: " + email);
        }

        professor.setFirstName(firstName);
        professor.setLastName(lastName);
        professor.setEmail(email);
        professor.setSpecialization(specialization);
        professor.setDepartment(department);

        try {
            return toResponse(professorRepository.save(professor));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Professor email already exists: " + email);
        }
    }

    public void delete(Long id) {
        Professor professor = getProfessorOrThrow(id);

        if (courseRepository.existsByProfessorId(id)) {
            throw new IllegalStateException(
                    "Professor cannot be deleted while teaching courses.");
        }

        try {
            professorRepository.delete(professor);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Professor cannot be deleted while teaching courses.");
        }
    }

    private Professor getProfessorOrThrow(Long id) {
        return professorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Professor not found with id: " + id));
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
        String trimmed = validateRequired(email, "Professor email");
        if (!EMAIL_PATTERN.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Professor email format is invalid.");
        }
        return trimmed;
    }

    private ProfessorResponse toResponse(Professor professor) {
        return new ProfessorResponse(
                professor.getId(),
                professor.getFirstName(),
                professor.getLastName(),
                professor.getEmail(),
                professor.getSpecialization(),
                professor.getDepartment().getId());
    }
}
