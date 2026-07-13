from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status" : "running"
    }

def test_create_note():
    response = client.post(
        "/notes",
        json={
            "title": "Pytest",
            "content": "Learning FastAPI"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Pytest"
    assert data["content"] == "Learning FastAPI"

def test_get_notes():
    response = client.get("/notes")

    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_note():
    create = client.post(
        "/notes",
        json={
            "title" : "Single",
            "content": "testing"
        }
    )

    note_id = create.json()["id"]

    response = client.get(f"/notes/{note_id}")

    assert response.status_code == 200
    assert response.json()["id"] == note_id

def test_update_note():
    create = client.post(
        "/notes",
        json={
            "title": "old",
            "content": "old content"
        }
    )

    note_id = create.json()["id"]

    response = client.put(
        f"/notes/{note_id}",
        json={
            "title": "new title"
        }
    )

    assert response.status_code == 200
    assert response.json()["title"] == "new title"

def test_delete_note():
    create = client.post(
        "/notes",
        json={
            "title": "delete",
            "content": "delete me"
        }
    )

    note_id = create.json()["id"]

    response = client.delete(f"/notes/{note_id}")

    assert response.status_code == 204

def test_get_note_not_found():
    response = client.get("/notes/999999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Note not found"}

def test_update_note_not_found():
    response = client.put(
        "/notes/999999",
        json={
            "title": "new title"
        }
    )

    assert response.status_code == 404

def test_delete_note_not_found():
    response = client.delete("/notes/999999")

    assert response.status_code == 404

def test_create_note_validation():
    response = client.post(
        "/notes",
        json={
            "title": "A",
            "content": "Hello"
        }
    )

    assert response.status_code == 422

def test_create_note_missing_title():
    response = client.post(
        "/notes",
        json={
            "content": "Only content"
        }
    )

    assert response.status_code == 422
