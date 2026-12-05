import uuid

from fastapi import APIRouter, HTTPException
from sqlalchemy import delete, func, insert, or_, select, update

from . import rules
from .db import IMAGES_DIR, get_engine, order_items, orders, products
from .models import OrderIn, ProductIn, StatusIn

router = APIRouter(prefix="/api")


def bad(msg: str, code: int = 400) -> HTTPException:
    return HTTPException(status_code=code, detail=msg)


def product_dict(row) -> dict:
    return dict(row._mapping)


def clean_product(p: ProductIn) -> dict:
    data = p.model_dump()
    data["name"] = data["name"].strip()
    if not data["name"]:
        raise bad("Name is required")
    try:
        data["battery"] = rules.check_battery(p.category, p.battery)
    except rules.RuleError as e:
        raise bad(str(e))
    if data["image"]:
        if not (IMAGES_DIR / data["image"].removeprefix("images/")).is_file():
            raise bad("Image not found in seed/images")
    else:
        data["image"] = None
    return data


# ---- products ----------------------------------------------------------

@router.get("/products")
def list_products(q: str = "", category: str = "", grade: str = "", sort: str = ""):
    stmt = select(products)
    if q.strip():
        stmt = stmt.where(func.lower(products.c.name).like(f"%{q.strip().lower()}%"))
    if category:
        stmt = stmt.where(products.c.category == category)
    if grade:
        stmt = stmt.where(products.c.grade == grade)
    order = {
        "price_asc": products.c.price.asc(),
        "price_desc": products.c.price.desc(),
        "battery_desc": products.c.battery.desc(),
        "battery_asc": products.c.battery.asc(),
    }.get(sort, products.c.id.asc())
    with get_engine().connect() as conn:
        return [product_dict(r) for r in conn.execute(stmt.order_by(order))]


@router.get("/products/{pid}")
def get_product(pid: str):
    with get_engine().connect() as conn:
        row = conn.execute(select(products).where(products.c.id == pid)).first()
    if not row:
        raise bad("Product not found", 404)
    return product_dict(row)


@router.get("/images")
def list_images():
    return sorted(f"images/{f.name}" for f in IMAGES_DIR.glob("*.jpg"))


@router.post("/products", status_code=201)
def create_product(body: ProductIn):
    data = clean_product(body)
    data["id"] = "p" + uuid.uuid4().hex[:8]
    with get_engine().begin() as conn:
        conn.execute(insert(products).values(**data))
    return data


@router.put("/products/{pid}")
def update_product(pid: str, body: ProductIn):
    data = clean_product(body)
    with get_engine().begin() as conn:
        res = conn.execute(update(products).where(products.c.id == pid).values(**data))
    if res.rowcount == 0:
        raise bad("Product not found", 404)
    return {**data, "id": pid}


@router.delete("/products/{pid}", status_code=204)
def delete_product(pid: str):
    with get_engine().begin() as conn:
        res = conn.execute(delete(products).where(products.c.id == pid))
    if res.rowcount == 0:
        raise bad("Product not found", 404)


# ---- orders ------------------------------------------------------------

def order_dict(conn, row) -> dict:
    d = dict(row._mapping)
    d["created_at"] = d["created_at"].isoformat()
    d["items"] = [dict(i._mapping) for i in conn.execute(
        select(order_items).where(order_items.c.order_id == d["id"]))]
    d["subtotal"] = d["total"] - d["shipping_fee"]
    return d


@router.post("/orders", status_code=201)
def create_order(body: OrderIn):
    name, phone = body.name.strip(), body.phone.strip()
    email, address = body.email.strip(), body.address.strip()
    if not (name and phone and email and address):
        raise bad("Name, phone, email and address are required")
    if not rules.valid_phone(phone):
        raise bad("Phone must be 10 digits and start with 0")
    if not rules.valid_email(email):
        raise bad("Email is not valid")
    wanted: dict[str, int] = {}
    for line in body.items:
        wanted[line.product_id] = wanted.get(line.product_id, 0) + line.quantity
    if not wanted:
        raise bad("The cart is empty")

    with get_engine().begin() as conn:
        lines, subtotal = [], 0
        for pid, qty in wanted.items():
            row = conn.execute(select(products).where(products.c.id == pid)).first()
            if not row:
                raise bad("A product in the cart no longer exists")
            try:
                rules.check_stock(row.name, row.stock, qty)
            except rules.RuleError as e:
                raise bad(str(e), 409)
            res = conn.execute(update(products)
                               .where(products.c.id == pid, products.c.stock >= qty)
                               .values(stock=products.c.stock - qty))
            if res.rowcount != 1:
                raise bad(f"{row.name}: not enough stock", 409)
            subtotal += row.price * qty
            lines.append((row, qty))
        fee = rules.shipping_fee(subtotal)
        oid = conn.execute(insert(orders).values(
            code=uuid.uuid4().hex, customer_name=name, phone=phone, email=email,
            address=address, shipping_fee=fee, total=subtotal + fee, status="New",
        )).inserted_primary_key[0]
        code = f"TO-{oid:05d}"
        conn.execute(update(orders).where(orders.c.id == oid).values(code=code))
        conn.execute(insert(order_items), [
            {"order_id": oid, "product_id": r.id, "product_name": r.name,
             "quantity": q, "unit_price": r.price} for r, q in lines])
        return order_dict(conn, conn.execute(select(orders).where(orders.c.id == oid)).first())


@router.get("/orders")
def list_orders(phone: str = "", status: str = "", q: str = ""):
    stmt = select(orders).order_by(orders.c.created_at.desc(), orders.c.id.desc())
    if phone:
        stmt = stmt.where(orders.c.phone == phone.strip())
    if status:
        stmt = stmt.where(orders.c.status == status)
    if q.strip():
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(or_(func.lower(orders.c.code).like(like),
                              func.lower(orders.c.customer_name).like(like),
                              orders.c.phone.like(like)))
    with get_engine().connect() as conn:
        return [order_dict(conn, r) for r in conn.execute(stmt)]


@router.patch("/orders/{code}/status")
def set_status(code: str, body: StatusIn):
    with get_engine().begin() as conn:
        row = conn.execute(select(orders).where(orders.c.code == code)).first()
        if not row:
            raise bad("Order not found", 404)
        try:
            rules.check_transition(row.status, body.status)
        except rules.RuleError as e:
            raise bad(str(e), 409)
        if row.status == body.status:
            return order_dict(conn, row)
        if body.status == "Cancelled":
            for it in conn.execute(select(order_items).where(order_items.c.order_id == row.id)):
                conn.execute(update(products).where(products.c.id == it.product_id)
                             .values(stock=products.c.stock + it.quantity))
        conn.execute(update(orders).where(orders.c.id == row.id).values(status=body.status))
        return order_dict(conn, conn.execute(select(orders).where(orders.c.id == row.id)).first())


@router.get("/overview")
def overview():
    with get_engine().connect() as conn:
        revenue = conn.execute(select(func.coalesce(func.sum(orders.c.total), 0))
                               .where(orders.c.status != "Cancelled")).scalar()
        count = conn.execute(select(func.count()).select_from(orders)).scalar()
        low = conn.execute(select(func.count()).select_from(products)
                           .where(products.c.stock <= rules.LOW_STOCK)).scalar()
        by_status = {s: 0 for s in rules.STATUSES}
        for status, n in conn.execute(select(orders.c.status, func.count()).group_by(orders.c.status)):
            by_status[status] = n
        low_items = [dict(r._mapping) for r in conn.execute(
            select(products.c.id, products.c.name, products.c.stock)
            .where(products.c.stock <= rules.LOW_STOCK).order_by(products.c.stock, products.c.name))]
    return {"revenue": revenue, "orders": count, "low_stock": low,
            "by_status": by_status, "low_items": low_items}
