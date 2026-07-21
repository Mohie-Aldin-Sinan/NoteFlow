import uuid

from app.models import User
from app.security import create_access_token, hash_password


def create_note(client, auth_headers):
    response = client.post(
        "/notes",
        json={
            "title": f"Test {uuid.uuid4()}",
            "content": "Test Content"
        },
        headers=auth_headers
    )

    assert response.status_code == 201
    return response.json()


def test_create_note(client, auth_headers):
    response = client.post(
        "/notes",
        json={
            "title": "My First Note",
            "content": "Learning FastAPI Testing"
        },
        headers=auth_headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "My First Note"
    assert data["content"] == "Learning FastAPI Testing"
    assert "id" in data


def test_get_notes(client, auth_headers):
    create_note(client, auth_headers)

    response = client.get(
        "/notes",
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) >= 1


def test_get_single_note(client, auth_headers):
    note = create_note(client, auth_headers)

    response = client.get(
        f"/notes/{note['id']}",
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == note["id"]
    assert data["title"] == note["title"]


def test_update_note(client, auth_headers):
    note = create_note(client, auth_headers)

    response = client.put(
        f"/notes/{note['id']}",
        json={
            "title": "Updated Title",
            "content": "Updated Content"
        },
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["title"] == "Updated Title"
    assert data["content"] == "Updated Content"


def test_delete_note(client, auth_headers):
    note = create_note(client, auth_headers)

    response = client.delete(
        f"/notes/{note['id']}",
        headers=auth_headers
    )

    assert response.status_code == 204

    response = client.get(
        f"/notes/{note['id']}",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_create_note_without_login(client):
    response = client.post(
        "/notes",
        json={
            "title": "Unauthorized",
            "content": "Should fail"
        }
    )

    assert response.status_code == 401


def test_get_notes_without_login(client):
    response = client.get("/notes")

    assert response.status_code == 401


def test_get_invalid_note(client, auth_headers):
    response = client.get(
        "/notes/999999",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_update_invalid_note(client, auth_headers):
    response = client.put(
        "/notes/999999",
        json={
            "title": "Updated",
            "content": "Updated"
        },
        headers=auth_headers
    )

    assert response.status_code == 404


def test_delete_invalid_note(client, auth_headers):
    response = client.delete(
        "/notes/999999",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_user_cannot_access_another_users_note(client, db, test_user):
    other_user = User(
        username="otheruser",
        email="other@example.com",
        hashed_password=hash_password("password123")
    )

    db.add(other_user)
    db.commit()
    db.refresh(other_user)

    other_headers = {
        "Authorization": f"Bearer {create_access_token({'sub': str(other_user.id)})}"
    }

    response = client.post(
        "/notes",
        json={
            "title": "Private Note",
            "content": "Only owner can access"
        },
        headers=other_headers
    )

    assert response.status_code == 201

    note = response.json()

    response = client.get(
        f"/notes/{note['id']}",
        headers={
            "Authorization": f"Bearer {create_access_token({'sub': str(test_user.id)})}"
        }
    )

    assert response.status_code == 404

    response = client.put(
        f"/notes/{note['id']}",
        json={
            "title": "Hacked",
            "content": "Should not work"
        },
        headers={
            "Authorization": f"Bearer {create_access_token({'sub': str(test_user.id)})}"
        }
    )

    assert response.status_code == 404

    response = client.delete(
        f"/notes/{note['id']}",
        headers={
            "Authorization": f"Bearer {create_access_token({'sub': str(test_user.id)})}"
        }
    )

    assert response.status_code == 404

def test_note_pagination(client, auth_headers):
    for i in range(15):
        client.post(
            "/notes",
            json={
                "title": f"Note {i}",
                "content": "Test"
            },
            headers=auth_headers,
        )

    response = client.get(
        "/notes?skip=0&limit=10",
        headers=auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data["items"]) == 10
    assert data["total"] == 15
    assert data["skip"] == 0
    assert data["limit"] == 10