import os
import tempfile
from pathlib import Path

os.environ["TO_DB"] = str(Path(tempfile.mkdtemp()) / "test.db")

import pytest
from fastapi.testclient import TestClient

from backend.app import db
from backend.app.main import app


@pytest.fixture()
def client():
    with TestClient(app) as c:
        db.reset_db()
        yield c


CUSTOMER = {"name": "An", "phone": "0901234567", "email": "an@mail.com", "address": "1 Le Loi"}


def order(client, items, **over):
    return client.post("/api/orders", json={**CUSTOMER, **over, "items": items})
