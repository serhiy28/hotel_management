package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.Role;
import com.matrokhin.rest.hotel_management.json.request.UserBalanceTopUpRequest;
import com.matrokhin.rest.hotel_management.json.request.UserPasswordUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserProfileUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserRequest;
import com.matrokhin.rest.hotel_management.json.response.UserResponse;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import com.matrokhin.rest.hotel_management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private CurrentUserService currentUserService;

    @PostMapping("/")
    public UserResponse save(@RequestBody UserRequest userRequest) {
        return new UserResponse(userService.save(userRequest));
    }

    @PostMapping("/owner")
    public UserResponse saveOwner(@RequestBody UserRequest userRequest) {
        return new UserResponse(userService.saveOwner(userRequest));
    }

    @PostMapping("/admin")
    public UserResponse saveAdmin(@RequestBody UserRequest userRequest) {
        return new UserResponse(userService.saveAdmin(userRequest));
    }

    @GetMapping("/")
    public List<UserResponse> getAll() {
        List<User> users = userService.getAll();
        return users.stream().map(UserResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public UserResponse getById(@PathVariable("id") int id) {
        return new UserResponse(userService.getById(id));
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser() {
        return new UserResponse(currentUserService.getCurrentUser());
    }

    @PutMapping("/me")
    public UserResponse updateCurrentUser(@RequestBody UserProfileUpdateRequest userProfileUpdateRequest) {
        return new UserResponse(userService.updateCurrentUser(userProfileUpdateRequest));
    }

    @PutMapping("/me/password")
    public UserResponse updateCurrentUserPassword(@RequestBody UserPasswordUpdateRequest userPasswordUpdateRequest) {
        return new UserResponse(userService.updateCurrentUserPassword(userPasswordUpdateRequest));
    }

    @PostMapping("/me/top-up")
    public UserResponse topUpCurrentUserBalance(@RequestBody UserBalanceTopUpRequest userBalanceTopUpRequest) {
        return new UserResponse(userService.topUpCurrentUserBalance(userBalanceTopUpRequest));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") int id) {
        userService.delete(id);
    }

    @PutMapping("/{id}/role")
    public UserResponse updateRole(@PathVariable("id") int id, @RequestParam("role") Role role) {
        return new UserResponse(userService.updateRole(id, role));
    }

    @PutMapping("/{id}/block")
    public UserResponse block(@PathVariable("id") int id) {
        return new UserResponse(userService.setBlocked(id, true));
    }

    @PutMapping("/{id}/unblock")
    public UserResponse unblock(@PathVariable("id") int id) {
        return new UserResponse(userService.setBlocked(id, false));
    }
}
