import pytest

from backend.app import rules
from .conftest import order


def stock(client, pid):
    return client.get(f"/api/products/{pid}").json()["stock"]


def test_check_stock_rules():
    rules.check_stock("x", 3, 3)
    with pytest.raises(rules.RuleError):
        rules.check_stock("x", 0, 1)
    with pytest.raises(rules.RuleError):
        rules.check_stock("x", 3, 4)
    with pytest.raises(rules.RuleError):
        rules.check_stock("x", 3, 0)


def test_order_lowers_stock(client):
    assert order(client, [{"product_id": "d04", "quantity": 2}]).status_code == 201
    assert stock(client, "d04") == 1


def test_sold_out_and_over_stock_refused(client):
    assert order(client, [{"product_id": "d03", "quantity": 1}]).status_code == 409
    assert order(client, [{"product_id": "d04", "quantity": 4}]).status_code == 409
    assert stock(client, "d04") == 3


def test_duplicate_lines_are_summed(client):
    r = order(client, [{"product_id": "d04", "quantity": 2}, {"product_id": "d04", "quantity": 2}])
    assert r.status_code == 409


def test_required_fields_and_validation(client):
    items = [{"product_id": "d09", "quantity": 1}]
    assert order(client, items, address="  ").status_code == 400
    assert order(client, items, phone="123").status_code == 400
    assert order(client, items, email="nope").status_code == 400
    assert stock(client, "d09") == 30
    assert client.get("/api/orders").json() == []


def test_cancel_restocks_once(client):
    code = order(client, [{"product_id": "d04", "quantity": 2}]).json()["code"]
    assert client.patch(f"/api/orders/{code}/status", json={"status": "Cancelled"}).status_code == 200
    assert stock(client, "d04") == 3
    client.patch(f"/api/orders/{code}/status", json={"status": "Cancelled"})
    assert stock(client, "d04") == 3


def test_seed_loaded_and_battery_rule(client):
    assert len(client.get("/api/products").json()) == 10
    bad = {"name": "X", "category": "Laptop", "grade": "A", "battery": None, "price": 1, "stock": 1}
    assert client.post("/api/products", json=bad).status_code == 400
    ok = client.post("/api/products", json={**bad, "battery": 90})
    assert ok.status_code == 201
