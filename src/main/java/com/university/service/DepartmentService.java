package com.university.service;

import com.university.dto.department.DepartmentRequest;
import com.university.dto.department.DepartmentResponse;
import com.university.entity.Department;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.DepartmentRepository;
import com.university.repository.ProfessorRepository;
import com.university.repository.StudentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final StudentRepository studentRepository;
    private final ProfessorRepository professorRepository;

    public DepartmentService(DepartmentRepository departmentRepository,
                             StudentRepository studentRepository,
                             ProfessorRepository professorRepository) {
        this.departmentRepository = departmentRepository;
        this.studentRepository = studentRepository;
        this.professorRepository = professorRepository;
    }

    public List<DepartmentResponse> findAll() {
        return departmentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public DepartmentResponse findById(Long id) {
        Department department = getDepartmentOrThrow(id);
        return toResponse(department);
    }

    public DepartmentResponse create(DepartmentRequest request) {
        String name = validateName(request.getName());
        String description = validateDescription(request.getDescription());

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalStateException("Department name already exists: " + name);
        }

        Department department = new Department();
        department.setName(name);
        department.setDescription(description);

        try {
            return toResponse(departmentRepository.save(department));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Department name already exists: " + name);
        }
    }

    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department department = getDepartmentOrThrow(id);

        String name = validateName(request.getName());
        String description = validateDescription(request.getDescription());

        if (!department.getName().equalsIgnoreCase(name)
                && departmentRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalStateException("Department name already exists: " + name);
        }

        department.setName(name);
        department.setDescription(description);

        try {
            return toResponse(departmentRepository.save(department));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Department name already exists: " + name);
        }
    }

    public void delete(Long id) {
        Department department = getDepartmentOrThrow(id);

        if (studentRepository.existsByDepartmentId(id)
                || professorRepository.existsByDepartmentId(id)) {
            throw new IllegalStateException(
                    "Department cannot be deleted because students or professors are assigned to it.");
        }

        try {
            departmentRepository.delete(department);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "Department cannot be deleted because students or professors are assigned to it.");
        }
    }

    private Department getDepartmentOrThrow(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + id));
    }

    private String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Department name is required.");
        }
        return name.trim();
    }

    private String validateDescription(String description) {
        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException("Department description is required.");
        }
        String trimmed = description.trim();
        if (trimmed.length() > 1000) {
            throw new IllegalArgumentException(
                    "Department description must not exceed 1000 characters.");
        }
        return trimmed;
    }

    private DepartmentResponse toResponse(Department department) {
        return new DepartmentResponse(
                department.getId(),
                department.getName(),
                department.getDescription());
    }
}
