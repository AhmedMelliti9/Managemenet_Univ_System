package com.university.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class EnrollmentRequest {
    private Long studentId;
    private Long courseId;
    private LocalDate enrollmentDate;
    private String status;
    private String grade;
}
