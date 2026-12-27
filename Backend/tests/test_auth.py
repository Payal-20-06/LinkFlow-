def test_register_and_login(client):
    # Register a user
    resp = client.post(
        "/api/v1/auth/register",
        json={"name": "Tester", "email": "tester@example.com", "password": "Secret123"},
    )
    assert resp.status_code in (200, 201)
    data = resp.json()
    assert "user" in data
    assert "id" in data["user"]

    # Login with the created user
    resp2 = client.post(
        "/api/v1/auth/login",
        json={"email": "tester@example.com", "password": "Secret123"},
    )
    assert resp2.status_code == 200
    token = resp2.json().get("access_token")
    assert token and isinstance(token, str)


def test_2fa_full_flow(client):
    import pyotp

    reg = client.post(
        "/api/v1/auth/register",
        json={"name": "TwoFA User", "email": "twofa@example.com", "password": "Secret123"},
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Setup 2FA
    setup = client.post("/api/v1/auth/2fa/setup", headers=headers)
    assert setup.status_code == 200
    secret = setup.json()["secret"]

    # Verify & Enable 2FA
    code = pyotp.TOTP(secret).now()
    verify = client.post("/api/v1/auth/2fa/verify", json={"code": code}, headers=headers)
    assert verify.status_code == 200

    # Login should now require 2FA
    login1 = client.post(
        "/api/v1/auth/login",
        json={"email": "twofa@example.com", "password": "Secret123"},
    )
    assert login1.status_code == 200
    body1 = login1.json()
    assert body1.get("requires_2fa") is True
    temp_token = body1["temp_token"]

    # Complete 2FA login and verify returned JWT works on protected routes
    login2 = client.post(
        "/api/v1/auth/login/2fa",
        json={"temp_token": temp_token, "code": pyotp.TOTP(secret).now()},
    )
    assert login2.status_code == 200
    final_token = login2.json()["access_token"]

    profile = client.get(
        "/api/v1/user/profile",
        headers={"Authorization": f"Bearer {final_token}"},
    )
    assert profile.status_code == 200
    assert profile.json()["email"] == "twofa@example.com"
    assert profile.json()["is_2fa_enabled"] is True
