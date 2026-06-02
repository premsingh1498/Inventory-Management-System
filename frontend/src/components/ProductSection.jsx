import React from "react";
import { apiRequest } from "../api.js";
import Message from "./Message.jsx";

const emptyForm = {
  name: "",
  sku: "",
  price: "",
  quantity: ""
};

function formatCurrency(value) {
  return Number(value).toFixed(2);
}

export default function ProductSection() {
  const [products, setProducts] = React.useState([]);
  const [form, setForm] = React.useState(emptyForm);
  const [editingId, setEditingId] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  async function loadProducts() {
    try {
      const data = await apiRequest("/products");
      setProducts(data);
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  React.useEffect(() => {
    loadProducts();
  }, []);

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validateForm() {
    if (form.name.trim().length < 2) return "Product name is required";
    if (form.sku.trim().length < 2) return "SKU is required";
    if (Number(form.price) <= 0) return "Price must be greater than 0";
    if (Number(form.quantity) < 0 || form.quantity === "") return "Quantity cannot be negative";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      showMessage(validationError, "error");
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    try {
      if (editingId) {
        await apiRequest(`/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        showMessage("Product updated successfully");
      } else {
        await apiRequest("/products", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        showMessage("Product added successfully");
      }
      setForm(emptyForm);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity: product.quantity
    });
    setMessage("");
  }

  async function deleteProduct(productId) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await apiRequest(`/products/${productId}`, { method: "DELETE" });
      showMessage("Product deleted successfully");
      loadProducts();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <section className="section">
      <div className="section-title">
        <h2>Product Management</h2>
        <button type="button" onClick={loadProducts}>Refresh</button>
      </div>

      <Message message={message} type={messageType} />

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Product Name
          <input name="name" value={form.name} onChange={updateField} required />
        </label>
        <label>
          SKU Code
          <input name="sku" value={form.sku} onChange={updateField} required />
        </label>
        <label>
          Price
          <input name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={updateField} required />
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="0" value={form.quantity} onChange={updateField} required />
        </label>
        <div className="form-actions">
          <button type="submit">{editingId ? "Update Product" : "Add Product"}</button>
          {editingId && <button className="secondary" type="button" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>${formatCurrency(product.price)}</td>
                <td>{product.quantity}</td>
                <td>
                  <div className="actions">
                    <button className="secondary" type="button" onClick={() => startEdit(product)}>Edit</button>
                    <button className="danger" type="button" onClick={() => deleteProduct(product.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan="6">No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
