package com.university.controller;

import com.university.dto.studentprofile.ProfileRequest;
import com.university.dto.studentprofile.ProfileResponse;
import com.university.service.StudentProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/students/{studentId}/profile")
public class StudentProfileController {

    private final StudentProfileService studentProfileService;

    public StudentProfileController(StudentProfileService studentProfileService) {
        this.studentProfileService = studentProfileService;
    }

    @GetMapping
    public ProfileResponse findByStudentId(@PathVariable Long studentId) {
        return studentProfileService.findByStudentId(studentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProfileResponse create(@PathVariable Long studentId,
                                  @RequestBody ProfileRequest request) {
        return studentProfileService.create(studentId, request);
    }

    @PutMapping
    public ProfileResponse update(@PathVariable Long studentId,
                                  @RequestBody ProfileRequest request) {
        return studentProfileService.update(studentId, request);
    }
}
