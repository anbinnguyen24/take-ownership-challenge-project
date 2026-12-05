"""SQLite tables (SQLAlchemy Core) and seeding."""
import json
import os
from pathlib import Path

from sqlalchemy import (Column, DateTime, ForeignKey, Integer, MetaData, String,
                        Table, Text, create_engine, func, insert, select)
from sqlalchemy.engine import Engine

ROOT = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT / "seed"
IMAGES_DIR = SEED_DIR / "images"

CATEGORY_NAMES = {"laptop": "Laptop", "dien-thoai": "Phone",
                  "may-tinh-bang": "Tablet", "phu-kien": "Accessory"}

metadata = MetaData()

products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False, server_default=func.now()),
)

order_items = Table(
    "order_items", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

_engine: Engine | None = None


def db_path() -> Path:
    return Path(os.environ.get("TO_DB") or ROOT / "data" / "shop.db")


def get_engine() -> Engine:
    global _engine
    if _engine is None:
        path = db_path()
        path.parent.mkdir(parents=True, exist_ok=True)
        _engine = create_engine(f"sqlite:///{path}")
    return _engine


def load_seed(conn) -> None:
    data = json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))
    rows = [{**p, "category": CATEGORY_NAMES[p["category"]]} for p in data["products"]]
    conn.execute(insert(products), rows)


def init_db() -> None:
    """Create tables; load the sample data into a new, empty database."""
    engine = get_engine()
    metadata.create_all(engine)
    with engine.begin() as conn:
        if conn.execute(select(func.count()).select_from(products)).scalar() == 0:
            load_seed(conn)


def reset_db() -> None:
    """Back to the sample data. Deletes every order."""
    engine = get_engine()
    metadata.drop_all(engine)
    metadata.create_all(engine)
    with engine.begin() as conn:
        load_seed(conn)
