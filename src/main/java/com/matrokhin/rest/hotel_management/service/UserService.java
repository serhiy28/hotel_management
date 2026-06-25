package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.Role;
import com.matrokhin.rest.hotel_management.json.request.UserBalanceTopUpRequest;
import com.matrokhin.rest.hotel_management.json.request.UserPasswordUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserProfileUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserRequest;

import java.util.List;

public interface UserService {

    User save(UserRequest userRequest);

    List<User> getAll();

    User getById(int id);

    User saveOwner(UserRequest userRequest);

    User saveAdmin(UserRequest userRequest);

    User registerOrLinkGoogleUser(String email, String firstName, String lastName, String googleSubject);

    User updateCurrentUser(UserProfileUpdateRequest userProfileUpdateRequest);

    User updateCurrentUserPassword(UserPasswordUpdateRequest userPasswordUpdateRequest);

    User topUpCurrentUserBalance(UserBalanceTopUpRequest userBalanceTopUpRequest);

    User updateRole(int id, Role role);

    User setBlocked(int id, boolean blocked);

    void delete(int id);
}
