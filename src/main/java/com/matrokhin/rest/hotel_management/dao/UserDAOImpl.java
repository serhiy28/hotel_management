package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.User;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class UserDAOImpl implements UserDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public User save(User user) {
        User newUser = entityManager.merge(user);
        user.setId(newUser.getId());
        return user;
    }

    @Override
    public List<User> getAll() {
        Query query = entityManager.createQuery("from User");
        return query.getResultList();
    }

    @Override
    public User getById(int id) {
        return entityManager.find(User.class, id);
    }

    @Override
    public User getByUsername(String username) {
        Query query = entityManager.createQuery("from User where username = :username");
        query.setParameter("username", username);
        List<User> users = query.getResultList();
        return users.isEmpty() ? null : users.get(0);
    }

    @Override
    public User getByEmail(String email) {
        if (email == null) {
            return null;
        }
        Query query = entityManager.createQuery("from User where email = :email");
        query.setParameter("email", email);
        List<User> users = query.getResultList();
        return users.isEmpty() ? null : users.get(0);
    }

    @Override
    public User getByGoogleSubject(String googleSubject) {
        if (googleSubject == null) {
            return null;
        }
        Query query = entityManager.createQuery("from User where googleSubject = :googleSubject");
        query.setParameter("googleSubject", googleSubject);
        List<User> users = query.getResultList();
        return users.isEmpty() ? null : users.get(0);
    }

    @Override
    public void delete(int id) {
        Query query = entityManager.createQuery("delete from User where id = :id");
        query.setParameter("id", id);
        query.executeUpdate();
    }
}
