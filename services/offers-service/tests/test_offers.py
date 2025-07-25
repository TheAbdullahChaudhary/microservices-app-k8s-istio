import pytest
from fastapi.testclient import TestClient
from ..app import app

client = TestClient(app)

def test_healthz():
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_list_offers():
    response = client.get("/offers")
    assert response.status_code == 200
    assert isinstance(response.json(), list) 