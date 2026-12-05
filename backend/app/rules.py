"""Shipping, stock and validation rules. The one place they live."""
import re

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000
CATEGORIES = ("Laptop", "Phone", "Tablet", "Accessory")
GRADES = ("A", "B", "C", "Parts")
STATUSES = ("New", "Shipping", "Completed", "Cancelled")
LOW_STOCK = 3

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RuleError(ValueError):
    pass


def shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


def order_total(subtotal: int) -> int:
    return subtotal + shipping_fee(subtotal)


def check_stock(name: str, stock: int, quantity: int) -> None:
    if quantity < 1:
        raise RuleError(f"{name}: quantity must be at least 1")
    if stock <= 0:
        raise RuleError(f"{name} is sold out")
    if quantity > stock:
        raise RuleError(f"{name}: only {stock} in stock")


def check_battery(category: str, battery: int | None) -> int | None:
    if category == "Accessory":
        return None
    if battery is None or not 0 <= battery <= 100:
        raise RuleError("Battery must be a whole number from 0 to 100")
    return battery


def valid_phone(phone: str) -> bool:
    return bool(PHONE_RE.match(phone))


def valid_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email))
