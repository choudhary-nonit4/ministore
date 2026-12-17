
import os
import requests

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import Response

app = FastAPI(
    title="MiniStore API Gateway",
    version="1.0.0"
)

PRODUCT_SERVICE_URL = os.getenv(
    "PRODUCT_SERVICE_URL",
    "http://localhost:8001"
)

ORDER_SERVICE_URL = os.getenv(
    "ORDER_SERVICE_URL",
    "http://localhost:8002"
)


@app.get("/health")
def health():
    return {"status": "healthy", "service": "api-gateway"}


@app.get("/api/products")
def get_products():
    try:
        response = requests.get(
            f"{PRODUCT_SERVICE_URL}/products",
            timeout=5
        )
        response.raise_for_status()
        return response.json()
    except requests.RequestException:
        raise HTTPException(502, "Product service unavailable")


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    try:
        response = requests.get(
            f"{PRODUCT_SERVICE_URL}/products/{product_id}",
            timeout=5
        )
        response.raise_for_status()
        return response.json()
    except requests.HTTPError as exc:
        if exc.response.status_code == 404:
            raise HTTPException(404, "Product not found")
        raise HTTPException(502, "Product service error")
    except requests.RequestException:
        raise HTTPException(502, "Product service unavailable")


@app.post("/api/orders")
async def create_order(request: Request):
    payload = await request.json()

    try:
        response = requests.post(
            f"{ORDER_SERVICE_URL}/orders",
            json=payload,
            timeout=10
        )
        response.raise_for_status()
        return response.json()
    except requests.HTTPError as exc:
        raise HTTPException(
            exc.response.status_code,
            exc.response.text
        )
    except requests.RequestException:
        raise HTTPException(502, "Order service unavailable")


@app.get("/api/orders")
def get_orders():
    try:
        response = requests.get(
            f"{ORDER_SERVICE_URL}/orders",
            timeout=5
        )
        response.raise_for_status()
        return response.json()
    except requests.RequestException:
        raise HTTPException(502, "Order service unavailable")
