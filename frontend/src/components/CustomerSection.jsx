import React from "react";
import { apiRequest } from "../api.js";
import Message from "./Message.jsx";

const emptyForm = {
  full_name: "",
  email: "",
  phone: ""
};

export default function CustomerSection() {
  const [customers, setCustomers] = React.useState([]);
  const [form, setForm] = React.useState(emptyForm);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  async function loadCustomers() {
    try {
      const data = await apiRequest("/customers");
      setCustomers(data);
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  React.useEffect(() => {
    loadCustomers();
  }, []);

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validateForm() {
    if (form.full_name.trim().length < 2) return "Full name is required";
    if (!form.email.includes("@")) return "Valid email is required";
    if (form.phone.trim().length < 7) return "Phone number is required";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      showMessage(validationError, "error");
      return;
    }

    try {
      await apiRequest("/customers", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim()
        })
      });
      setForm(emptyForm);
      showMessage("Customer added successfully");
      loadCustomers();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  async function deleteCustomer(customerId) {
    if (!window.confirm("Delete this customer?")) return;
    try {
      await apiRequest(`/customers/${customerId}`, { method: "DELETE" });
      showMessage("Customer deleted successfully");
      loadCustomers();
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  return (
    <section className="section">
      <div className="section-title">
        <h2>Customer Management</h2>
        <button type="button" onClick={loadCustomers}>Refresh</button>
      </div>

      <Message message={message} type={messageType} />

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Full Name
          <input name="full_name" value={form.full_name} onChange={updateField} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={updateField} required />
        </label>
        <label>
          Phone
          <input name="phone" value={form.phone} onChange={updateField} required />
        </label>
        <div className="form-actions">
          <button type="submit">Add Customer</button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.full_name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td>
                  <button className="danger" type="button" onClick={() => deleteCustomer(customer.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="5">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
