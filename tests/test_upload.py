import io


def test_upload_requires_authentication(client):
    response = client.post(
        "/upload",
        files={"file": ("note.txt", io.BytesIO(b"hello"), "text/plain")},
    )

    assert response.status_code == 401


def test_upload_accepts_authenticated_user(client, auth_headers):
    response = client.post(
        "/upload",
        files={"file": ("note.txt", io.BytesIO(b"hello"), "text/plain")},
        headers=auth_headers,
    )

    assert response.status_code == 200
