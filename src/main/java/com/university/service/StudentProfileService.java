package com.university.service;

import com.university.dto.studentprofile.ProfileRequest;
import com.university.dto.studentprofile.ProfileResponse;
import com.university.entity.Student;
import com.university.entity.StudentProfile;
import com.university.exception.ResourceNotFoundException;
import com.university.repository.StudentProfileRepository;
import com.university.repository.StudentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final StudentRepository studentRepository;

    public StudentProfileService(StudentProfileRepository studentProfileRepository,
                                 StudentRepository studentRepository) {
        this.studentProfileRepository = studentProfileRepository;
        this.studentRepository = studentRepository;
    }

    public ProfileResponse findByStudentId(Long studentId) {
        getStudentOrThrow(studentId);
        StudentProfile profile = studentProfileRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not found for student id: " + studentId));
        return toResponse(profile);
    }

    public ProfileResponse create(Long studentId, ProfileRequest request) {
        Student student = getStudentOrThrow(studentId);

        if (studentProfileRepository.existsByStudentId(studentId)) {
            throw new IllegalStateException("Student already has a profile.");
        }

        String phoneNumber = validateRequired(request.getPhoneNumber(), "Phone number");
        String address = validateRequired(request.getAddress(), "Address");
        LocalDate dateOfBirth = validateDateOfBirth(request.getDateOfBirth());

        StudentProfile profile = new StudentProfile();
        profile.setPhoneNumber(phoneNumber);
        profile.setAddress(address);
        profile.setDateOfBirth(dateOfBirth);
        profile.setStudent(student);

        try {
            return toResponse(studentProfileRepository.save(profile));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException("Student already has a profile.");
        }
    }

    public ProfileResponse update(Long studentId, ProfileRequest request) {
        getStudentOrThrow(studentId);
        StudentProfile profile = studentProfileRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not found for student id: " + studentId));

        String phoneNumber = validateRequired(request.getPhoneNumber(), "Phone number");
        String address = validateRequired(request.getAddress(), "Address");
        LocalDate dateOfBirth = validateDateOfBirth(request.getDateOfBirth());

        profile.setPhoneNumber(phoneNumber);
        profile.setAddress(address);
        profile.setDateOfBirth(dateOfBirth);

        return toResponse(studentProfileRepository.save(profile));
    }

    private Student getStudentOrThrow(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + studentId));
    }

    private String validateRequired(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required.");
        }
        return value.trim();
    }

    private LocalDate validateDateOfBirth(LocalDate dateOfBirth) {
        if (dateOfBirth == null) {
            throw new IllegalArgumentException("Date of birth is required.");
        }
        return dateOfBirth;
    }

    private ProfileResponse toResponse(StudentProfile profile) {
        return new ProfileResponse(
                profile.getId(),
                profile.getStudent().getId(),
                profile.getPhoneNumber(),
                profile.getAddress(),
                profile.getDateOfBirth());
    }
}
