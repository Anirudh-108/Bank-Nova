package com.banknova.auth.security;

import com.banknova.auth.entity.User;
import com.banknova.auth.entity.UserStatus;
import com.banknova.auth.repository.UserRepository;
import com.banknova.common.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.LOCKED) {
            throw new LockedException("Account is locked");
        }

        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new DisabledException("Account is inactive");
        }

        return AuthenticatedUser.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .password(user.getPassword() != null ? user.getPassword() : "")
                .build();
    }
}
