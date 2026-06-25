package com.matrokhin.rest.hotel_management.json.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserProfileUpdateRequest {

    private String firstName;
    private String lastName;
    private String email;
    private String phone;
}
