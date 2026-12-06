package com.university.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class StudentProfileRequest {
    private String phoneNumber;
    private String address;
    private LocalDate dateOfBirth;
}
