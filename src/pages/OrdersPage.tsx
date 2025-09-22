"use client";

import React, { useEffect, useState } from "react";

interface OrderItem {
  product_id: number;
  name: string;
  quantity: number;
  unit_price: number;
}

interface Order {
  id: number;
  total_amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

interface User {
  id: number;
  name: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost/MR_LION/backend/get_orders.php", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setOrders(data.orders);
          setUser(data.user); // <- backend should return user info too
        } else {
          setError(data.message || "Failed to fetch orders.");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Something went wrong while fetching orders.");
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-6">Loading orders...</div>;

  if (error) return <div className="p-6 text-red-500">{error}</div>;

  if (orders.length === 0)
    return <div className="p-6 text-gray-600">You have no orders yet.</div>;

  return (
    <div className="p-6">
      {/* Heading with user info */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold">My Orders</h2>
        {user && (
          <p className="text-gray-600 mt-1">
            Welcome, <span className="font-semibold">{user.name}</span> (User ID:{" "}
            <span className="text-blue-600">#{user.id}</span>)
          </p>
        )}
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200 shadow-md rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">Order ID</th>
              <th className="border p-3 text-left">Date</th>
              <th className="border p-3 text-left">Status</th>
              <th className="border p-3 text-left">Items</th>
              <th className="border p-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="border p-3 font-semibold">#{order.id}</td>
                <td className="border p-3">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="border p-3">
                  <span
                    className={`px-3 py-1 text-sm rounded-full ${
                      order.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : order.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="border p-3 text-sm">
                  <ul className="space-y-1">
                    {order.items.map((item) => (
                      <li
                        key={item.product_id}
                        className="flex justify-between"
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="text-gray-700">
                          ₹{(item.unit_price * item.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="border p-3 text-right font-bold">
                  ₹{Number(order.total_amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
