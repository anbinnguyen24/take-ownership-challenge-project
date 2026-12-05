import pytest

from backend.app import rules
from .conftest import order


@pytest.mark.parametrize("subtotal,fee", [(0, 30_000), (499_999, 30_000), (500_000, 0), (900_000, 0)])
def test_shipping_fee(subtotal, fee):
    assert rules.shipping_fee(subtotal) == fee
    assert rules.order_total(subtotal) == subtotal + fee


def test_order_below_threshold_pays_shipping(client):
    r = order(client, [{"product_id": "d09", "quantity": 1}])  # 190.000
    assert r.status_code == 201
    body = r.json()
    assert body["shipping_fee"] == 30_000 and body["total"] == 220_000
    assert body["status"] == "New" and body["code"].startswith("TO-")


def test_order_at_threshold_ships_free(client):
    r = order(client, [{"product_id": "d06", "quantity": 1}])  # 1.900.000
    assert r.json()["shipping_fee"] == 0 and r.json()["total"] == 1_900_000
