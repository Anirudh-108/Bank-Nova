package com.banknova.auth.oauth;

public interface GoogleIdTokenVerifier {

    GoogleUserInfo verify(String idToken);
}
