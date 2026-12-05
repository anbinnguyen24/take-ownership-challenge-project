from typing import Literal

from pydantic import BaseModel, Field

Category = Literal["Laptop", "Phone", "Tablet", "Accessory"]
Grade = Literal["A", "B", "C", "Parts"]
Status = Literal["New", "Shipping", "Completed", "Cancelled"]


class ProductIn(BaseModel):
    name: str = Field(min_length=1)
    category: Category
    grade: Grade
    battery: int | None = None
    price: int = Field(ge=0)
    stock: int = Field(ge=0)
    description: str = ""
    image: str | None = None


class CartLine(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    name: str = ""
    phone: str = ""
    email: str = ""
    address: str = ""
    items: list[CartLine]


class StatusIn(BaseModel):
    status: Status
