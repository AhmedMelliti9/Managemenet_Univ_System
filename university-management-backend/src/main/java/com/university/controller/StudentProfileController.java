package com.university.controller;

import com.university.dto.StudentProfileRequest;
import com.university.dto.StudentProfileResponse;
import com.university.service.StudentProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/students/{id}/profile")
public class StudentProfileController {

    private final StudentProfileService studentProfileService;

    public StudentProfileController(StudentProfileService studentProfileService) {
        this.studentProfileService = studentProfileService;
    }

    @GetMapping
    public ResponseEntity<StudentProfileResponse> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(studentProfileService.getProfileByStudentId(id));
    }

    @PostMapping
    public ResponseEntity<StudentProfileResponse> createProfile(@PathVariable Long id,
                                                                @RequestBody StudentProfileRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentProfileService.createProfile(id, request));
    }

    @PutMapping
    public ResponseEntity<StudentProfileResponse> updateProfile(@PathVariable Long id,
                                                                @RequestBody StudentProfileRequest request) {
        return ResponseEntity.ok(studentProfileService.updateProfile(id, request));
    }
}
