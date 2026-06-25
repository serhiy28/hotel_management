package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.AuthProvider;
import com.matrokhin.rest.hotel_management.entity.Role;
import com.matrokhin.rest.hotel_management.entity.User;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UserResponse {

    private int id;
    private String username;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private Role role;
    private AuthProvider authProvider;
    private boolean emailVerified;
    private boolean blocked;
    private BigDecimal balance;

    public UserResponse(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.email = user.getEmail();
        this.phone = user.getPhone();
        this.role = user.getRole();
        this.authProvider = user.getAuthProvider();
        this.emailVerified = user.isEmailVerified();
        this.blocked = user.isBlocked();
        this.balance = user.getBalance();
    }
}
