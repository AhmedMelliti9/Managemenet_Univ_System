package com.university.service;

import com.university.dto.StudentProfileRequest;
import com.university.dto.StudentProfileResponse;
import com.university.entity.Student;
import com.university.entity.StudentProfile;
import com.university.exception.BadRequestException;
import com.university.exception.ConflictException;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.StudentProfileRepository;
import com.university.repository.StudentRepository;
import org.springframework.stereotype.Service;

@Service
public class StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final StudentRepository studentRepository;

    public StudentProfileService(StudentProfileRepository studentProfileRepository,
                                 StudentRepository studentRepository) {
        this.studentProfileRepository = studentProfileRepository;
        this.studentRepository = studentRepository;
    }

    public StudentProfileResponse getProfileByStudentId(Long studentId) {
        ensureStudentExists(studentId);
        StudentProfile profile = studentProfileRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for student id: " + studentId));
        return toResponse(profile);
    }

    public StudentProfileResponse createProfile(Long studentId, StudentProfileRequest request) {
        validateRequest(request);
        Student student = findStudentById(studentId);

        if (studentProfileRepository.existsByStudentId(studentId)) {
            throw new ConflictException("Student already has a profile with student id: " + studentId);
        }

        StudentProfile profile = new StudentProfile();
        applyFields(profile, request);
        profile.setStudent(student);
        return toResponse(studentProfileRepository.save(profile));
    }

    public StudentProfileResponse updateProfile(Long studentId, StudentProfileRequest request) {
        validateRequest(request);
        ensureStudentExists(studentId);
        StudentProfile profile = studentProfileRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for student id: " + studentId));

        applyFields(profile, request);
        return toResponse(studentProfileRepository.save(profile));
    }

    private Student findStudentById(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentId));
    }

    private void ensureStudentExists(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found with id: " + studentId);
        }
    }

    private void validateRequest(StudentProfileRequest request) {
        if (request == null || isBlank(request.getPhoneNumber()) || isBlank(request.getAddress())) {
            throw new BadRequestException("phoneNumber and address are required");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private void applyFields(StudentProfile profile, StudentProfileRequest request) {
        profile.setPhoneNumber(request.getPhoneNumber().trim());
        profile.setAddress(request.getAddress().trim());
        profile.setDateOfBirth(request.getDateOfBirth());
    }

    private StudentProfileResponse toResponse(StudentProfile profile) {
        Student student = profile.getStudent();
        Long studentId = student != null ? student.getId() : null;
        String studentName = student != null ? student.getFirstName() + " " + student.getLastName() : null;
        return new StudentProfileResponse(
                profile.getId(),
                profile.getPhoneNumber(),
                profile.getAddress(),
                profile.getDateOfBirth(),
                studentId,
                studentName
        );
    }
}
