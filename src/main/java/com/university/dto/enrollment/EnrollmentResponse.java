package com.university.dto.enrollment;

import com.university.entity.EnrollmentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentResponse {

    private Long id;

    private Long studentId;

    private Long courseId;

    private LocalDate enrollmentDate;

    private EnrollmentStatus status;

    private String grade;
}
