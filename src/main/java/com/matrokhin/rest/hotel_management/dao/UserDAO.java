package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.User;

import java.util.List;

public interface UserDAO {

    User save(User user);

    List<User> getAll();

    User getById(int id);

    User getByUsername(String username);

    User getByEmail(String email);

    User getByGoogleSubject(String googleSubject);

    void delete(int id);
}
