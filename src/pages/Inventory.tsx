import { useState } from "react";
import { Plus, Search, Package, AlertTriangle, TrendingUp, TrendingDown, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";

const inventoryItems = [
  { id: 1, name: "Office Chairs", sku: "OFC-001", category: "Furniture", stock: 45, minStock: 20, price: 299, status: "in-stock" },
  { id: 2, name: "Standing Desks", sku: "DSK-002", category: "Furniture", stock: 12, minStock: 15, price: 599, status: "low-stock" },
  { id: 3, name: "Monitors 27\"", sku: "MON-003", category: "Electronics", stock: 28, minStock: 10, price: 449, status: "in-stock" },
  { id: 4, name: "Keyboards", sku: "KEY-004", category: "Electronics", stock: 5, minStock: 25, price: 129, status: "critical" },
  { id: 5, name: "Mouse Pads", sku: "ACC-005", category: "Accessories", stock: 156, minStock: 50, price: 19, status: "in-stock" },
  { id: 6, name: "Webcams HD", sku: "CAM-006", category: "Electronics", stock: 8, minStock: 15, price: 89, status: "low-stock" },
  { id: 7, name: "Headsets", sku: "AUD-007", category: "Electronics", stock: 32, minStock: 20, price: 199, status: "in-stock" },
  { id: 8, name: "USB Hubs", sku: "HUB-008", category: "Accessories", stock: 3, minStock: 10, price: 45, status: "critical" },
];

const categories = ["All", "Furniture", "Electronics", "Accessories"];

export default function Inventory() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    totalItems: inventoryItems.length,
    totalValue: inventoryItems.reduce((acc, item) => acc + item.stock * item.price, 0),
    lowStock: inventoryItems.filter((item) => item.status === "low-stock").length,
    critical: inventoryItems.filter((item) => item.status === "critical").length,
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="module-header">Inventory Management</h1>
          <p className="text-muted-foreground mt-1">
            Track stock levels and manage your inventory
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium shadow-glow hover:shadow-glow-lg transition-all hover:-translate-y-0.5">
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold text-foreground mt-1">{stats.totalItems}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-blue-400">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold text-foreground mt-1">${stats.totalValue.toLocaleString()}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-success to-emerald-400">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Low Stock</p>
              <p className="text-2xl font-bold text-warning mt-1">{stats.lowStock}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-warning to-amber-400">
              <TrendingDown className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Critical</p>
              <p className="text-2xl font-bold text-destructive mt-1">{stats.critical}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-destructive to-rose-400">
              <AlertTriangle className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                selectedCategory === category
                  ? "bg-card text-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 pl-10 pr-4 rounded-xl border border-border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-64"
          />
        </div>
      </div>

      {/* Inventory table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden animate-slide-up" style={{ animationDelay: "300ms" }}>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Min. Stock</th>
                <th>Price</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, index) => (
                <tr
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${(index + 1) * 50}ms` }}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="font-medium text-foreground">{item.name}</span>
                    </div>
                  </td>
                  <td className="text-muted-foreground">{item.sku}</td>
                  <td>{item.category}</td>
                  <td className="font-semibold">{item.stock}</td>
                  <td className="text-muted-foreground">{item.minStock}</td>
                  <td className="font-semibold">${item.price}</td>
                  <td>
                    <span
                      className={cn(
                        "status-badge",
                        item.status === "in-stock" && "success",
                        item.status === "low-stock" && "warning",
                        item.status === "critical" && "destructive"
                      )}
                    >
                      {item.status.replace("-", " ")}
                    </span>
                  </td>
                  <td>
                    <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
