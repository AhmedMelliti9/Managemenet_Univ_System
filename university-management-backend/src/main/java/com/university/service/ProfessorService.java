package com.university.service;

import com.university.dto.ProfessorRequest;
import com.university.dto.ProfessorResponse;
import com.university.entity.Department;
import com.university.entity.Professor;
import com.university.exception.BadRequestException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.DepartmentRepository;
import com.university.repository.ProfessorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProfessorService {

    private final ProfessorRepository professorRepository;
    private final DepartmentRepository departmentRepository;

    public ProfessorService(ProfessorRepository professorRepository, DepartmentRepository departmentRepository) {
        this.professorRepository = professorRepository;
        this.departmentRepository = departmentRepository;
    }

    public List<ProfessorResponse> getAllProfessors() {
        return professorRepository.findAll().stream().map(this::toResponse).toList();
    }

    public ProfessorResponse getProfessorById(Long id) {
        return toResponse(findProfessorById(id));
    }

    public ProfessorResponse createProfessor(ProfessorRequest request) {
        validateRequest(request);
        Department department = findDepartmentById(request.getDepartmentId());

        Professor professor = new Professor();
        applyFields(professor, request, department);
        return toResponse(professorRepository.save(professor));
    }

    public ProfessorResponse updateProfessor(Long id, ProfessorRequest request) {
        validateRequest(request);
        Professor professor = findProfessorById(id);
        Department department = findDepartmentById(request.getDepartmentId());

        applyFields(professor, request, department);
        return toResponse(professorRepository.save(professor));
    }

    public void deleteProfessor(Long id) {
        Professor professor = findProfessorById(id);
        professorRepository.delete(professor);
    }

    private Professor findProfessorById(Long id) {
        return professorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Professor not found with id: " + id));
    }

    private Department findDepartmentById(Long departmentId) {
        if (departmentId == null) {
            throw new BadRequestException("Department ID is required");
        }
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + departmentId));
    }

    private void validateRequest(ProfessorRequest request) {
        if (request == null
                || isBlank(request.getFirstName())
                || isBlank(request.getLastName())
                || isBlank(request.getEmail())
                || isBlank(request.getSpecialization())) {
            throw new BadRequestException("firstName, lastName, email, and specialization are required");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private void applyFields(Professor professor, ProfessorRequest request, Department department) {
        professor.setFirstName(request.getFirstName().trim());
        professor.setLastName(request.getLastName().trim());
        professor.setEmail(request.getEmail().trim());
        professor.setSpecialization(request.getSpecialization().trim());
        professor.setDepartment(department);
    }

    private ProfessorResponse toResponse(Professor professor) {
        Long deptId = professor.getDepartment() != null ? professor.getDepartment().getId() : null;
        String deptName = professor.getDepartment() != null ? professor.getDepartment().getName() : null;
        return new ProfessorResponse(
                professor.getId(),
                professor.getFirstName(),
                professor.getLastName(),
                professor.getEmail(),
                professor.getSpecialization(),
                deptId,
                deptName
        );
    }
}
