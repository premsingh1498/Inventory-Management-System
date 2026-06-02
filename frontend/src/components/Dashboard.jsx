import React from "react";
import { apiRequest } from "../api.js";
import Message from "./Message.jsx";

export default function Dashboard() {
  const [summary, setSummary] = React.useState(null);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  async function loadSummary() {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/dashboard/summary");
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    loadSummary();
  }, []);

  return (
    <section className="section">
      <div className="section-title">
        <h2>Dashboard</h2>
        <button type="button" onClick={loadSummary}>Refresh</button>
      </div>

      <Message message={error} type="error" />
      {loading && <p>Loading...</p>}

      {summary && (
        <>
          <div className="summary-grid">
            <div className="summary-box">
              <span>Total Products</span>
              <strong>{summary.total_products}</strong>
            </div>
            <div className="summary-box">
              <span>Total Customers</span>
              <strong>{summary.total_customers}</strong>
            </div>
            <div className="summary-box">
              <span>Total Orders</span>
              <strong>{summary.total_orders}</strong>
            </div>
            <div className="summary-box">
              <span>Low Stock</span>
              <strong>{summary.low_stock_products.length}</strong>
            </div>
          </div>

          <h3>Low Stock Products</h3>
          {summary.low_stock_products.length === 0 ? (
            <p>No low stock products.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.low_stock_products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
