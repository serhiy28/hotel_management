package com.matrokhin.rest.hotel_management.security;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final RestAuthenticationEntryPoint restAuthenticationEntryPoint;
    private final GoogleOidcUserService googleOidcUserService;
    private final GoogleAuthenticationSuccessHandler googleAuthenticationSuccessHandler;
    private final ClientRegistrationRepository clientRegistrationRepository;

    public SecurityConfig(
            RestAuthenticationEntryPoint restAuthenticationEntryPoint,
            GoogleOidcUserService googleOidcUserService,
            GoogleAuthenticationSuccessHandler googleAuthenticationSuccessHandler,
            ObjectProvider<ClientRegistrationRepository> clientRegistrationRepositoryProvider
    ) {
        this.restAuthenticationEntryPoint = restAuthenticationEntryPoint;
        this.googleOidcUserService = googleOidcUserService;
        this.googleAuthenticationSuccessHandler = googleAuthenticationSuccessHandler;
        this.clientRegistrationRepository = clientRegistrationRepositoryProvider.getIfAvailable();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests((request) -> request
                        .requestMatchers(
                                "/",
                                "/index.html",
                                "/hotel.html",
                                "/booking.html",
                                "/login.html",
                                "/audit.html",
                                "/styles.css",
                                "/app.js",
                                "/app-overrides.js",
                                "/hotel-details.js",
                                "/booking-details.js",
                                "/login.js",
                                "/audit.js",
                                "/oauth2/**",
                                "/login/oauth2/**",
                                "/error"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET, "/auth/providers").permitAll()
                        .requestMatchers(HttpMethod.POST, "/auth/login", "/user/", "/user/owner").permitAll()
                        .requestMatchers(HttpMethod.GET, "/hotel/", "/hotel/*", "/hotel/city/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/room/", "/room/*", "/room/hotel/*", "/room/search").permitAll()
                        .requestMatchers(HttpMethod.GET, "/review/", "/review/*", "/review/hotel/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/city/*", "/city/country/*", "/country/").permitAll()
                        .requestMatchers(HttpMethod.POST, "/hotel/").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/hotel/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/room/import/file").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/room/").hasRole("HOTEL_OWNER")
                        .requestMatchers(HttpMethod.PUT, "/room/*").hasRole("HOTEL_OWNER")
                        .requestMatchers(HttpMethod.GET, "/hotel/owner/*").hasAnyRole("HOTEL_OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/report/admin/summary").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/report/owner/*/summary", "/report/owner/*/hotels").hasAnyRole("HOTEL_OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/booking/").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/booking/user/*").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/booking/managed", "/booking/*").hasAnyRole("CLIENT", "HOTEL_OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/booking/").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/booking/cancel/*", "/booking/confirm/*").hasAnyRole("CLIENT", "HOTEL_OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/booking/*").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/payment/", "/review/").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/payment/*", "/payment/booking/*", "/payment/user/*").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/wallet-transaction/me", "/wallet-transaction/user/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/review/user/*").hasAnyRole("CLIENT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/audit/").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/audit/user/*").hasAnyRole("CLIENT", "HOTEL_OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/user/me").authenticated()
                        .requestMatchers(HttpMethod.POST, "/user/me/top-up", "/auth/logout").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/user/me", "/user/me/password").authenticated()
                        .requestMatchers(HttpMethod.GET, "/user/*", "/user/").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/user/admin").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/user/*/role", "/user/*/block", "/user/*/unblock").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/user/*").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/country/", "/city/").hasRole("ADMIN")
                        .anyRequest().denyAll()
                )
                .csrf(csrf -> csrf.disable())
                .exceptionHandling(exception -> exception.authenticationEntryPoint(restAuthenticationEntryPoint))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED));

        if (isGoogleLoginConfigured()) {
            http.oauth2Login(oauth2 -> oauth2
                    .loginPage("/login.html")
                    .userInfoEndpoint(userInfo -> userInfo.oidcUserService(googleOidcUserService))
                    .successHandler(googleAuthenticationSuccessHandler)
                    .failureUrl("/login.html?oauth=error")
            );
        }
        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    private boolean isGoogleLoginConfigured() {
        return clientRegistrationRepository != null
                && clientRegistrationRepository.findByRegistrationId("google") != null;
    }
}
