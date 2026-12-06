package com.university.service;

import com.university.dto.StudentRequest;
import com.university.dto.StudentResponse;
import com.university.entity.Department;
import com.university.entity.Student;
import com.university.exception.BadRequestException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.DepartmentRepository;
import com.university.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;

    public StudentService(StudentRepository studentRepository, DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream().map(this::toResponse).toList();
    }

    public StudentResponse getStudentById(Long id) {
        return toResponse(findStudentById(id));
    }

    public StudentResponse createStudent(StudentRequest request) {
        validateRequest(request);
        Department department = findDepartmentById(request.getDepartmentId());

        Student student = new Student();
        applyFields(student, request, department);
        return toResponse(studentRepository.save(student));
    }

    public StudentResponse updateStudent(Long id, StudentRequest request) {
        validateRequest(request);
        Student student = findStudentById(id);
        Department department = findDepartmentById(request.getDepartmentId());

        applyFields(student, request, department);
        return toResponse(studentRepository.save(student));
    }

    public void deleteStudent(Long id) {
        Student student = findStudentById(id);
        studentRepository.delete(student);
    }

    private Student findStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    private Department findDepartmentById(Long departmentId) {
        if (departmentId == null) {
            throw new BadRequestException("Department ID is required");
        }
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + departmentId));
    }

    private void validateRequest(StudentRequest request) {
        if (request == null
                || isBlank(request.getFirstName())
                || isBlank(request.getLastName())
                || isBlank(request.getEmail())
                || isBlank(request.getStudentNumber())) {
            throw new BadRequestException("firstName, lastName, email, and studentNumber are required");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private void applyFields(Student student, StudentRequest request, Department department) {
        student.setFirstName(request.getFirstName().trim());
        student.setLastName(request.getLastName().trim());
        student.setEmail(request.getEmail().trim());
        student.setStudentNumber(request.getStudentNumber().trim());
        student.setDepartment(department);
    }

    private StudentResponse toResponse(Student student) {
        Long deptId = student.getDepartment() != null ? student.getDepartment().getId() : null;
        String deptName = student.getDepartment() != null ? student.getDepartment().getName() : null;
        return new StudentResponse(
                student.getId(),
                student.getFirstName(),
                student.getLastName(),
                student.getEmail(),
                student.getStudentNumber(),
                deptId,
                deptName
        );
    }
}
