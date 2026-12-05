import pytest

from backend.app import rules
from .conftest import order


def place(client, pid="d04", qty=1):
    return order(client, [{"product_id": pid, "quantity": qty}]).json()["code"]


def set_status(client, code, status):
    return client.patch(f"/api/orders/{code}/status", json={"status": status})


def stock(client, pid):
    return client.get(f"/api/products/{pid}").json()["stock"]


def test_transition_rules():
    rules.check_transition("New", "Shipping")
    rules.check_transition("Shipping", "Completed")
    rules.check_transition("Shipping", "Cancelled")
    rules.check_transition("New", "New")
    for old, new in [("New", "Completed"), ("Completed", "Cancelled"),
                     ("Cancelled", "New"), ("Shipping", "New")]:
        with pytest.raises(rules.RuleError):
            rules.check_transition(old, new)


def test_order_moves_forward(client):
    code = place(client)
    assert set_status(client, code, "Shipping").json()["status"] == "Shipping"
    assert set_status(client, code, "Completed").json()["status"] == "Completed"


def test_skipping_a_step_is_refused(client):
    code = place(client)
    assert set_status(client, code, "Completed").status_code == 409


def test_cancel_returns_stock_once(client):
    code = place(client, "d04", 2)
    assert stock(client, "d04") == 1
    assert set_status(client, code, "Cancelled").status_code == 200
    assert stock(client, "d04") == 3
    assert set_status(client, code, "Cancelled").status_code == 200
    assert stock(client, "d04") == 3
    assert set_status(client, code, "New").status_code == 409


def test_completed_order_cannot_be_cancelled(client):
    code = place(client)
    set_status(client, code, "Shipping")
    set_status(client, code, "Completed")
    assert set_status(client, code, "Cancelled").status_code == 409


def test_filter_orders_by_status_and_text(client):
    a, b = place(client), place(client, "d09")
    set_status(client, a, "Shipping")
    assert [o["code"] for o in client.get("/api/orders", params={"status": "Shipping"}).json()] == [a]
    assert [o["code"] for o in client.get("/api/orders", params={"q": b.lower()}).json()] == [b]
    assert client.get("/api/orders", params={"q": "zzz"}).json() == []


def test_overview_counts(client):
    a = place(client, "d04", 1)
    place(client, "d09")
    set_status(client, a, "Cancelled")
    o = client.get("/api/overview").json()
    assert o["by_status"] == {"New": 1, "Shipping": 0, "Completed": 0, "Cancelled": 1}
    assert o["orders"] == 2
    assert any(i["id"] == "d03" for i in o["low_items"])
