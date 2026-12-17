
import os
import itertools
import requests

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(
    title="MiniStore Order Service",
    version="1.0.0"
)

PRODUCT_SERVICE_URL = os.getenv(
    "PRODUCT_SERVICE_URL",
    "http://localhost:8001"
)

orders = []
order_counter = itertools.count(1)


class OrderItem(BaseModel):
    product_id: int
    quantity: int = Field(gt=0, le=100)


class OrderRequest(BaseModel):
    customer_name: str
    items: list[OrderItem]


@app.get("/health")
def health():
    return {"status": "healthy", "service": "order-service"}


@app.post("/orders")
def create_order(request: OrderRequest):
    order_items = []
    total = 0.0

    for item in request.items:
        try:
            response = requests.get(
                f"{PRODUCT_SERVICE_URL}/products/{item.product_id}",
                timeout=3
            )
            response.raise_for_status()
            product = response.json()

        except requests.RequestException:
            raise HTTPException(
                status_code=502,
                detail="Product service unavailable or product not found"
            )

        if item.quantity > product["stock"]:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product['name']}"
            )

        subtotal = product["price"] * item.quantity
        total += subtotal

        order_items.append({
            "product_id": product["id"],
            "product_name": product["name"],
            "quantity": item.quantity,
            "unit_price": product["price"],
            "subtotal": subtotal
        })

    order = {
        "order_id": next(order_counter),
        "customer_name": request.customer_name,
        "items": order_items,
        "total": round(total, 2),
        "status": "PLACED"
    }

    orders.append(order)
    return order


@app.get("/orders")
def get_orders():
    return {"count": len(orders), "orders": orders}


@app.get("/orders/{order_id}")
def get_order(order_id: int):
    for order in orders:
        if order["order_id"] == order_id:
            return order

    raise HTTPException(status_code=404, detail="Order not found")
