package com.matrokhin.rest.hotel_management.security;

import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.Role;
import com.matrokhin.rest.hotel_management.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class CurrentUserService {

    @Autowired
    private UserDAO userDAO;

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new ResponseStatusException(UNAUTHORIZED, "Authentication is required");
        }

        User user = resolveAuthenticatedUser(authentication);
        if (user == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Authenticated user was not found");
        }
        if (user.isBlocked()) {
            throw new ResponseStatusException(FORBIDDEN, "Your account is blocked");
        }
        return user;
    }

    private User resolveAuthenticatedUser(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser) {
            User bySubject = userDAO.getByGoogleSubject(oidcUser.getSubject());
            if (bySubject != null) {
                return bySubject;
            }
            return userDAO.getByEmail(oidcUser.getEmail());
        }

        User byUsername = userDAO.getByUsername(authentication.getName());
        if (byUsername != null) {
            return byUsername;
        }
        return userDAO.getByEmail(authentication.getName());
    }

    public boolean isAdmin(User user) {
        return user.getRole() == Role.ADMIN;
    }

    public boolean isHotelManager(User user) {
        return user.getRole() == Role.HOTEL_OWNER;
    }

    public void requireSameUserOrAdmin(int requestedUserId) {
        User currentUser = getCurrentUser();
        if (!isAdmin(currentUser) && currentUser.getId() != requestedUserId) {
            throw new ResponseStatusException(FORBIDDEN, "Access is allowed only for your own records");
        }
    }

    public void requireAdmin() {
        User currentUser = getCurrentUser();
        if (!isAdmin(currentUser)) {
            throw new ResponseStatusException(FORBIDDEN, "Admin access is required");
        }
    }
}
