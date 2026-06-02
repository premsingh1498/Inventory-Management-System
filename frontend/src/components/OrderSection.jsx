import React from "react";
import { apiRequest } from "../api.js";
import Message from "./Message.jsx";

const emptyForm = {
  customer_id: "",
  product_id: "",
  quantity: "1"
};

function formatCurrency(value) {
  return Number(value).toFixed(2);
}

export default function OrderSection() {
  const [customers, setCustomers] = React.useState([]);
  const [products, setProducts] = React.useState([]);
  const [orders, setOrders] = React.useState([]);
  const [form, setForm] = React.useState(emptyForm);
  const [items, setItems] = React.useState([]);
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  async function loadAll() {
    try {
      const [customerData, productData, orderData] = await Promise.all([
        apiRequest("/customers"),
        apiRequest("/products"),
        apiRequest("/orders")
      ]);
      setCustomers(customerData);
      setProducts(productData);
      setOrders(orderData);
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  React.useEffect(() => {
    loadAll();
  }, []);

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function addItem() {
    const productId = Number(form.product_id);
    const quantity = Number(form.quantity);
    const product = products.find((item) => item.id === productId);

    if (!product) {
      showMessage("Select a product", "error");
      return;
    }
    if (quantity <= 0) {
      showMessage("Quantity must be greater than 0", "error");
      return;
    }
    if (quantity > product.quantity) {
      showMessage("Quantity is more than available stock", "error");
      return;
    }

    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.product_id === productId);
      if (existing) {
        return currentItems.map((item) =>
          item.product_id === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...currentItems,
        {
          product_id: productId,
          product_name: product.name,
          quantity,
          price: product.price
        }
      ];
    });

    setForm({ ...form, product_id: "", quantity: "1" });
    setMessage("");
  }

  function removeItem(productId) {
    setItems(items.filter((item) => item.product_id !== productId));
  }

  async function createOrder(event) {
    event.preventDefault();
    if (!form.customer_id) {
      showMessage("Select a customer", "error");
      return;
    }
    if (items.length === 0) {
      showMessage("Add at least one product to the order", "error");
      return;
    }

    try {
      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_id: Number(form.customer_id),
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity
          }))
        })
      });
      setItems([]);
      setForm(emptyForm);
      setSelectedOrder(null);
      showMessage("Order created successfully");
      loadAll();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  async function viewOrder(orderId) {
    try {
      const data = await apiRequest(`/orders/${orderId}`);
      setSelectedOrder(data);
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  async function deleteOrder(orderId) {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await apiRequest(`/orders/${orderId}`, { method: "DELETE" });
      setSelectedOrder(null);
      showMessage("Order cancelled successfully");
      loadAll();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  return (
    <section className="section">
      <div className="section-title">
        <h2>Order Management</h2>
        <button type="button" onClick={loadAll}>Refresh</button>
      </div>

      <Message message={message} type={messageType} />

      <form className="form-grid" onSubmit={createOrder}>
        <label>
          Customer
          <select name="customer_id" value={form.customer_id} onChange={updateField} required>
            <option value="">Select customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.full_name}</option>
            ))}
          </select>
        </label>
        <label>
          Product
          <select name="product_id" value={form.product_id} onChange={updateField}>
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} - stock {product.quantity}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" value={form.quantity} onChange={updateField} />
        </label>
        <div className="form-actions">
          <button className="secondary" type="button" onClick={addItem}>Add Item</button>
          <button type="submit">Create Order</button>
        </div>
      </form>

      <h3>Order Items</h3>
      {items.length === 0 ? (
        <p>No items added.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.product_id}>
                  <td>{item.product_name}</td>
                  <td>{item.quantity}</td>
                  <td>${formatCurrency(item.price)}</td>
                  <td>
                    <button className="danger" type="button" onClick={() => removeItem(item.product_id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3>Orders</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customer.full_name}</td>
                <td>{order.items.map((item) => `${item.product.name} (${item.quantity})`).join(", ")}</td>
                <td>${formatCurrency(order.total_amount)}</td>
                <td>{new Date(order.created_at).toLocaleString()}</td>
                <td>
                  <div className="actions">
                    <button className="secondary" type="button" onClick={() => viewOrder(order.id)}>View</button>
                    <button className="danger" type="button" onClick={() => deleteOrder(order.id)}>Cancel</button>
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan="6">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="details">
          <h3>Order Details #{selectedOrder.id}</h3>
          <p><strong>Customer:</strong> {selectedOrder.customer.full_name}</p>
          <p><strong>Email:</strong> {selectedOrder.customer.email}</p>
          <p><strong>Total:</strong> ${formatCurrency(selectedOrder.total_amount)}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product.name}</td>
                    <td>{item.product.sku}</td>
                    <td>{item.quantity}</td>
                    <td>${formatCurrency(item.unit_price)}</td>
                    <td>${formatCurrency(item.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
