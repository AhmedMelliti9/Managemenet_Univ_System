package com.university.dto.studentprofile;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProfileResponse {

    private Long id;

    private Long studentId;

    private String phoneNumber;

    private String address;

    private LocalDate dateOfBirth;
}
