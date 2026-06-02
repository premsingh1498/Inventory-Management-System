from collections import defaultdict
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Customer, Order, OrderItem, Product
from ..schemas import Message, OrderCreate, OrderRead

router = APIRouter(prefix="/orders", tags=["Orders"])


def order_query():
    return select(Order).options(
        selectinload(Order.customer),
        selectinload(Order.items).selectinload(OrderItem.product),
    )


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    try:
        customer = db.get(Customer, payload.customer_id)
        if not customer:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

        requested_quantities: dict[int, int] = defaultdict(int)
        for item in payload.items:
            requested_quantities[item.product_id] += item.quantity

        products = db.scalars(
            select(Product)
            .where(Product.id.in_(requested_quantities.keys()))
            .with_for_update()
        ).all()
        products_by_id = {product.id: product for product in products}

        missing_ids = sorted(set(requested_quantities) - set(products_by_id))
        if missing_ids:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product not found: {missing_ids[0]}",
            )

        for product_id, quantity in requested_quantities.items():
            product = products_by_id[product_id]
            if product.quantity < quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient inventory for product {product.name}",
                )

        order = Order(customer_id=customer.id, total_amount=Decimal("0.00"))
        db.add(order)
        db.flush()

        total_amount = Decimal("0.00")
        for product_id, quantity in requested_quantities.items():
            product = products_by_id[product_id]
            line_total = product.price * quantity
            product.quantity -= quantity
            total_amount += line_total
            db.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=quantity,
                    unit_price=product.price,
                    line_total=line_total,
                )
            )

        order.total_amount = total_amount
        db.commit()

        created_order = db.scalar(order_query().where(Order.id == order.id))
        if not created_order:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Order creation failed")
        return created_order
    except HTTPException:
        db.rollback()
        raise


@router.get("", response_model=list[OrderRead])
def get_orders(db: Session = Depends(get_db)):
    return db.scalars(order_query().order_by(Order.id.desc())).all()


@router.get("/{order_id}", response_model=OrderRead)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.scalar(order_query().where(Order.id == order_id))
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


@router.delete("/{order_id}", response_model=Message)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.scalar(order_query().where(Order.id == order_id))
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    for item in order.items:
        item.product.quantity += item.quantity

    db.delete(order)
    db.commit()
    return {"message": "Order cancelled and inventory restored"}
