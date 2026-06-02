import React from "react";
import Dashboard from "./components/Dashboard.jsx";
import ProductSection from "./components/ProductSection.jsx";
import CustomerSection from "./components/CustomerSection.jsx";
import OrderSection from "./components/OrderSection.jsx";

const tabs = [
  { key: "dashboard", label: "Dashboard" },
  { key: "products", label: "Products" },
  { key: "customers", label: "Customers" },
  { key: "orders", label: "Orders" }
];

export default function App() {
  const [activeTab, setActiveTab] = React.useState("dashboard");

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>Inventory and Order Management</h1>
          <p>Products, customers, orders and stock tracking</p>
        </div>
      </header>

      <nav className="tabs" aria-label="Main sections">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? "active" : ""}
            onClick={() => setActiveTab(tab.key)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "dashboard" && <Dashboard />}
      {activeTab === "products" && <ProductSection />}
      {activeTab === "customers" && <CustomerSection />}
      {activeTab === "orders" && <OrderSection />}
    </main>
  );
}
