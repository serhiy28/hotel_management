package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.AuthProvider;
import com.matrokhin.rest.hotel_management.entity.Role;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.WalletTransactionType;
import com.matrokhin.rest.hotel_management.json.request.UserBalanceTopUpRequest;
import com.matrokhin.rest.hotel_management.json.request.UserPasswordUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserProfileUpdateRequest;
import com.matrokhin.rest.hotel_management.json.request.UserRequest;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class UserServiceImpl implements UserService {

    private final UserDAO userDAO;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUserService;
    private final AuditLogService auditLogService;
    private final WalletTransactionService walletTransactionService;

    public UserServiceImpl(
            UserDAO userDAO,
            PasswordEncoder passwordEncoder,
            CurrentUserService currentUserService,
            AuditLogService auditLogService,
            WalletTransactionService walletTransactionService
    ) {
        this.userDAO = userDAO;
        this.passwordEncoder = passwordEncoder;
        this.currentUserService = currentUserService;
        this.auditLogService = auditLogService;
        this.walletTransactionService = walletTransactionService;
    }

    @Override
    @Transactional
    public User save(UserRequest userRequest) {
        validateUserRequest(userRequest, true, null);
        User user = mapUserRequestToUser(userRequest, null);
        user.setRole(Role.CLIENT);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setGoogleSubject(null);
        user.setEmailVerified(user.getEmail() != null);
        user.setBlocked(false);
        user.setBalance(BigDecimal.ZERO);
        return userDAO.save(user);
    }

    @Override
    @Transactional
    public List<User> getAll() {
        return userDAO.getAll();
    }

    @Override
    @Transactional
    public User getById(int id) {
        return userDAO.getById(id);
    }

    @Override
    @Transactional
    public User saveOwner(UserRequest userRequest) {
        validateUserRequest(userRequest, true, null);
        User user = mapUserRequestToUser(userRequest, null);
        user.setRole(Role.HOTEL_OWNER);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setGoogleSubject(null);
        user.setEmailVerified(user.getEmail() != null);
        user.setBlocked(false);
        user.setBalance(BigDecimal.ZERO);
        return userDAO.save(user);
    }

    @Override
    @Transactional
    public User saveAdmin(UserRequest userRequest) {
        validateUserRequest(userRequest, true, null);
        User user = mapUserRequestToUser(userRequest, null);
        user.setRole(Role.ADMIN);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setGoogleSubject(null);
        user.setEmailVerified(user.getEmail() != null);
        user.setBlocked(false);
        user.setBalance(BigDecimal.ZERO);
        return userDAO.save(user);
    }

    @Override
    @Transactional
    public User registerOrLinkGoogleUser(String email, String firstName, String lastName, String googleSubject) {
        String normalizedEmail = normalizeOptionalValue(email);
        String normalizedGoogleSubject = normalizeOptionalValue(googleSubject);
        if (normalizedEmail == null || normalizedGoogleSubject == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Google account data is incomplete");
        }

        User existingBySubject = userDAO.getByGoogleSubject(normalizedGoogleSubject);
        if (existingBySubject != null) {
            mergeGoogleProfile(existingBySubject, firstName, lastName, normalizedEmail, normalizedGoogleSubject);
            return userDAO.save(existingBySubject);
        }

        User existingByEmail = userDAO.getByEmail(normalizedEmail);
        if (existingByEmail != null) {
            mergeGoogleProfile(existingByEmail, firstName, lastName, normalizedEmail, normalizedGoogleSubject);
            return userDAO.save(existingByEmail);
        }

        User newUser = new User();
        newUser.setUsername(generateUniqueUsernameFromEmail(normalizedEmail));
        newUser.setFirstName(resolveName(firstName, "Google"));
        newUser.setLastName(resolveName(lastName, "User"));
        newUser.setEmail(normalizedEmail);
        newUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        newUser.setPhone(null);
        newUser.setRole(Role.CLIENT);
        newUser.setAuthProvider(AuthProvider.GOOGLE);
        newUser.setGoogleSubject(normalizedGoogleSubject);
        newUser.setEmailVerified(true);
        newUser.setBlocked(false);
        newUser.setBalance(BigDecimal.ZERO);
        return userDAO.save(newUser);
    }

    @Override
    @Transactional
    public User updateCurrentUser(UserProfileUpdateRequest userProfileUpdateRequest) {
        User currentUser = currentUserService.getCurrentUser();
        validateProfileUpdate(userProfileUpdateRequest, currentUser);

        currentUser.setFirstName(userProfileUpdateRequest.getFirstName().trim());
        currentUser.setLastName(userProfileUpdateRequest.getLastName().trim());
        currentUser.setEmail(normalizeOptionalValue(userProfileUpdateRequest.getEmail()));
        if (currentUser.getEmail() == null) {
            currentUser.setEmailVerified(false);
        } else if (currentUser.getAuthProvider() != AuthProvider.LOCAL) {
            currentUser.setEmailVerified(true);
        }
        currentUser.setPhone(normalizeOptionalValue(userProfileUpdateRequest.getPhone()));

        User updatedUser = userDAO.save(currentUser);
        auditLogService.logAction(
                updatedUser,
                "USER_PROFILE_UPDATED",
                "User",
                updatedUser.getId(),
                "Own profile updated"
        );
        return updatedUser;
    }

    @Override
    @Transactional
    public User updateCurrentUserPassword(UserPasswordUpdateRequest userPasswordUpdateRequest) {
        if (userPasswordUpdateRequest == null
                || userPasswordUpdateRequest.getNewPassword() == null
                || userPasswordUpdateRequest.getNewPassword().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "New password is required");
        }
        if (userPasswordUpdateRequest.getNewPassword().trim().length() < 6) {
            throw new ResponseStatusException(BAD_REQUEST, "Password must contain at least 6 characters");
        }

        User currentUser = currentUserService.getCurrentUser();
        currentUser.setPassword(passwordEncoder.encode(userPasswordUpdateRequest.getNewPassword().trim()));
        if (currentUser.getAuthProvider() == AuthProvider.GOOGLE) {
            currentUser.setAuthProvider(AuthProvider.LOCAL_AND_GOOGLE);
        }

        User updatedUser = userDAO.save(currentUser);
        auditLogService.logAction(
                updatedUser,
                "USER_PASSWORD_UPDATED",
                "User",
                updatedUser.getId(),
                "Local password configured or updated"
        );
        return updatedUser;
    }

    @Override
    @Transactional
    public User topUpCurrentUserBalance(UserBalanceTopUpRequest userBalanceTopUpRequest) {
        if (userBalanceTopUpRequest == null || userBalanceTopUpRequest.getAmount() == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Top-up amount is required");
        }
        if (userBalanceTopUpRequest.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "Top-up amount must be greater than zero");
        }

        User currentUser = currentUserService.getCurrentUser();
        currentUser.setBalance(currentUser.getBalance().add(userBalanceTopUpRequest.getAmount()));
        User updatedUser = userDAO.save(currentUser);
        walletTransactionService.logTransaction(
                updatedUser,
                WalletTransactionType.TOP_UP,
                userBalanceTopUpRequest.getAmount(),
                updatedUser.getBalance(),
                "Balance top-up by current user"
        );
        auditLogService.logAction(
                updatedUser,
                "USER_BALANCE_TOP_UP",
                "User",
                updatedUser.getId(),
                "Balance increased by " + userBalanceTopUpRequest.getAmount()
        );
        return updatedUser;
    }

    @Override
    @Transactional
    public User updateRole(int id, Role role) {
        User user = getExistingUser(id);
        validateRoleChange(user, role);
        user.setRole(role);
        User updatedUser = userDAO.save(user);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "USER_ROLE_CHANGED",
                "User",
                updatedUser.getId(),
                "Role changed to " + updatedUser.getRole().name()
        );
        return updatedUser;
    }

    @Override
    @Transactional
    public User setBlocked(int id, boolean blocked) {
        User user = getExistingUser(id);
        if (currentUserService.getCurrentUser().getId() == id) {
            throw new ResponseStatusException(BAD_REQUEST, "You cannot block or unblock your own account");
        }
        user.setBlocked(blocked);
        User updatedUser = userDAO.save(user);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                blocked ? "USER_BLOCKED" : "USER_UNBLOCKED",
                "User",
                updatedUser.getId(),
                blocked ? "User account blocked" : "User account unblocked"
        );
        return updatedUser;
    }

    @Override
    @Transactional
    public void delete(int id) {
        User user = getExistingUser(id);
        if (currentUserService.getCurrentUser().getId() == id) {
            throw new ResponseStatusException(BAD_REQUEST, "You cannot delete your own account");
        }
        if ((user.getOwnedHotels() != null && !user.getOwnedHotels().isEmpty())
                || (user.getBookings() != null && !user.getBookings().isEmpty())) {
            throw new ResponseStatusException(CONFLICT, "User has related hotels or bookings. Block the account instead of deleting it");
        }
        userDAO.delete(id);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "USER_DELETED",
                "User",
                id,
                "User deleted"
        );
    }

    private User mapUserRequestToUser(UserRequest userRequest, User user) {
        if (user == null) {
            user = new User();
        }

        user.setUsername(userRequest.getUsername().trim());
        user.setFirstName(userRequest.getFirstName().trim());
        user.setLastName(userRequest.getLastName().trim());
        user.setEmail(normalizeOptionalValue(userRequest.getEmail()));
        user.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        user.setPhone(normalizeOptionalValue(userRequest.getPhone()));
        return user;
    }

    private User getExistingUser(int id) {
        User user = userDAO.getById(id);
        if (user == null) {
            throw new ResponseStatusException(NOT_FOUND, "User not found");
        }
        return user;
    }

    private void validateRoleChange(User user, Role role) {
        if (role == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Role is required");
        }
        if (currentUserService.getCurrentUser().getId() == user.getId()) {
            throw new ResponseStatusException(BAD_REQUEST, "You cannot change your own role");
        }
    }

    private void validateProfileUpdate(UserProfileUpdateRequest userProfileUpdateRequest, User currentUser) {
        if (userProfileUpdateRequest.getFirstName() == null || userProfileUpdateRequest.getFirstName().trim().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "First name is required");
        }
        if (userProfileUpdateRequest.getLastName() == null || userProfileUpdateRequest.getLastName().trim().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "Last name is required");
        }

        String normalizedEmail = normalizeOptionalValue(userProfileUpdateRequest.getEmail());
        User existingByEmail = userDAO.getByEmail(normalizedEmail);
        if (normalizedEmail != null && existingByEmail != null && existingByEmail.getId() != currentUser.getId()) {
            throw new ResponseStatusException(CONFLICT, "Email is already used by another user");
        }
    }

    private void validateUserRequest(UserRequest userRequest, boolean passwordRequired, Integer currentUserId) {
        if (userRequest.getUsername() == null || userRequest.getUsername().trim().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "Username is required");
        }
        if (userRequest.getFirstName() == null || userRequest.getFirstName().trim().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "First name is required");
        }
        if (userRequest.getLastName() == null || userRequest.getLastName().trim().isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST, "Last name is required");
        }
        if (passwordRequired && (userRequest.getPassword() == null || userRequest.getPassword().isBlank())) {
            throw new ResponseStatusException(BAD_REQUEST, "Password is required");
        }

        User existingByUsername = userDAO.getByUsername(userRequest.getUsername().trim());
        if (existingByUsername != null && (currentUserId == null || existingByUsername.getId() != currentUserId)) {
            throw new ResponseStatusException(CONFLICT, "Username is already used by another user");
        }

        String normalizedEmail = normalizeOptionalValue(userRequest.getEmail());
        User existingByEmail = userDAO.getByEmail(normalizedEmail);
        if (normalizedEmail != null && existingByEmail != null && (currentUserId == null || existingByEmail.getId() != currentUserId)) {
            throw new ResponseStatusException(CONFLICT, "Email is already used by another user");
        }
    }

    private void mergeGoogleProfile(User user, String firstName, String lastName, String email, String googleSubject) {
        user.setGoogleSubject(googleSubject);
        user.setEmail(email);
        user.setEmailVerified(true);
        if (user.getAuthProvider() == AuthProvider.LOCAL) {
            user.setAuthProvider(AuthProvider.LOCAL_AND_GOOGLE);
        } else if (user.getAuthProvider() != AuthProvider.LOCAL_AND_GOOGLE) {
            user.setAuthProvider(AuthProvider.GOOGLE);
        }
        if (firstName != null && !firstName.isBlank()) {
            user.setFirstName(firstName.trim());
        }
        if (lastName != null && !lastName.isBlank()) {
            user.setLastName(lastName.trim());
        }
    }

    private String generateUniqueUsernameFromEmail(String email) {
        String base = email.substring(0, email.indexOf('@'))
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9._-]", "");
        if (base.isBlank()) {
            base = "google_user";
        }

        String candidate = base;
        int counter = 1;
        while (userDAO.getByUsername(candidate) != null) {
            candidate = base + "_" + counter;
            counter++;
        }
        return candidate;
    }

    private String resolveName(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private String normalizeOptionalValue(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
