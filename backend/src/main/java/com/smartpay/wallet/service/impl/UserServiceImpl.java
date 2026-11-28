package com.smartpay.wallet.service.impl;

import com.smartpay.wallet.dto.request.ChangePasswordRequest;
import com.smartpay.wallet.dto.request.UpdateProfileRequest;
import com.smartpay.wallet.dto.response.UserProfileResponse;
import com.smartpay.wallet.entity.User;
import com.smartpay.wallet.exception.BadRequestException;
import com.smartpay.wallet.exception.ResourceNotFoundException;
import com.smartpay.wallet.repository.UserRepository;
import com.smartpay.wallet.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(String email) {
        User user = userRepository.findByEmailWithWallet(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return UserProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().name())
                .accountStatus(user.getAccountStatus().name())
                .walletId(user.getWallet() != null ? user.getWallet().getWalletId() : null)
                .memberSince(user.getCreatedAt())
                .build();
    }

    @Override
    @Transactional
    public UserProfileResponse updateUserProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmailWithWallet(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (request.getPhoneNumber() != null && !request.getPhoneNumber().trim().isEmpty()) {
            String newPhone = request.getPhoneNumber().trim();
            if (!newPhone.equalsIgnoreCase(user.getPhoneNumber()) && userRepository.existsByPhoneNumber(newPhone)) {
                throw new BadRequestException("Phone number " + newPhone + " is already in use by another account.");
            }
            user.setPhoneNumber(newPhone);
        }

        user.setFullName(request.getFullName().trim());
        User savedUser = userRepository.save(user);

        log.info("Profile updated for user: {}", savedUser.getEmail());

        return UserProfileResponse.builder()
                .id(savedUser.getId())
                .fullName(savedUser.getFullName())
                .email(savedUser.getEmail())
                .phoneNumber(savedUser.getPhoneNumber())
                .role(savedUser.getRole().name())
                .accountStatus(savedUser.getAccountStatus().name())
                .walletId(savedUser.getWallet() != null ? savedUser.getWallet().getWalletId() : null)
                .memberSince(savedUser.getCreatedAt())
                .build();
    }

    @Override
    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password does not match.");
        }

        if (request.getNewPassword().equals(request.getCurrentPassword())) {
            throw new BadRequestException("New password cannot be the same as your old password.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password successfully updated for user: {}", email);
    }
}

