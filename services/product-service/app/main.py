
from fastapi import FastAPI, HTTPException

app = FastAPI(
    title="MiniStore Product Service",
    description="Product catalogue microservice",
    version="1.0.0"
)

products = [
    {
        "id": 1,
        "name": "Wireless Mouse",
        "category": "Electronics",
        "price": 799.00,
        "stock": 25
    },
    {
        "id": 2,
        "name": "Mechanical Keyboard",
        "category": "Electronics",
        "price": 2499.00,
        "stock": 12
    },
    {
        "id": 3,
        "name": "USB-C Hub",
        "category": "Accessories",
        "price": 1299.00,
        "stock": 18
    },
    {
        "id": 4,
        "name": "Laptop Stand",
        "category": "Accessories",
        "price": 999.00,
        "stock": 30
    }
]


@app.get("/health")
def health():
    return {"status": "healthy", "service": "product-service"}


@app.get("/products")
def get_products():
    return {
        "count": len(products),
        "products": products
    }


@app.get("/products/{product_id}")
def get_product(product_id: int):
    for product in products:
        if product["id"] == product_id:
            return product

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )
