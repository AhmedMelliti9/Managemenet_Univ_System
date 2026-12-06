package com.university.service;

import com.university.dto.DepartmentRequest;
import com.university.dto.DepartmentResponse;
import com.university.entity.Department;
import com.university.exception.BadRequestException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    public DepartmentResponse getDepartmentById(Long id) {
        return toResponse(findDepartmentById(id));
    }

    public DepartmentResponse createDepartment(DepartmentRequest request) {
        validateRequest(request);
        Department department = new Department();
        department.setName(request.getName().trim());
        department.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        return toResponse(departmentRepository.save(department));
    }

    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        validateRequest(request);
        Department department = findDepartmentById(id);
        department.setName(request.getName().trim());
        department.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        return toResponse(departmentRepository.save(department));
    }

    public void deleteDepartment(Long id) {
        Department department = findDepartmentById(id);
        departmentRepository.delete(department);
    }

    private Department findDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    private void validateRequest(DepartmentRequest request) {
        if (request == null || request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("Department name is required");
        }
    }

    private DepartmentResponse toResponse(Department department) {
        return new DepartmentResponse(department.getId(), department.getName(), department.getDescription());
    }
}
