import React, { useState, useEffect } from "react";

interface Address {
  name?: string;
  email?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  door_no?: string;
  street_name?: string;
  landmark?: string;
}

interface OrderItem {
  product_name?: string;
  quantity?: number;
  price?: number;
  subtotal?: number;
  image?: string | null;
}

interface OrderDetails {
  id: number;
  order_number: string;
  total_amount?: number | null;
  subtotal?: number | null;
  tax_amount?: number | null;
  shipping_amount?: number | null;
  discount_amount?: number | null;
  payment_status?: string;
  order_status?: string;
  created_at?: string;
  items?: OrderItem[];
  shipping_address?: Address | null;
  billing_address?: Address | null;
}

interface Props {
  order: { id: number; order_number: string } | null; // we only need id + order_number to fetch details
  isOpen: boolean;
  onClose: () => void;
  onUpdateOrder?: () => void;
}

const AdminOrderDetailsModal: React.FC<Props> = ({
  order,
  isOpen,
  onClose,
  onUpdateOrder,
}) => {
  const [details, setDetails] = useState<OrderDetails | null>(null);
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // fetch full order details when modal opens
  useEffect(() => {
    const fetchDetails = async () => {
      if (!order?.id) return;
      try {
        const res = await fetch(
          `http://localhost/mr_lion/backend/get_order_by_id.php?id=${order.id}`
        );
        const data = await res.json();
        if (data.success) {
          setDetails(data.order);
          setOrderStatus(data.order.order_status || "");
          setPaymentStatus(data.order.payment_status || "");
        }
      } catch (err) {
        console.error("Failed to load order details", err);
      }
    };
    if (isOpen) fetchDetails();
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const updateOrder = async () => {
    if (!details) return;
    setLoading(true);
    try {
      const response = await fetch(
        "http://localhost/mr_lion/backend/update_order_status.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: details.id,
            status: orderStatus,
            payment_status: paymentStatus,
          }),
        }
      );
      const data = await response.json();
      if (data.success) {
        alert("Order updated successfully");
        if (onUpdateOrder) onUpdateOrder();
        onClose();
      } else {
        alert("Failed to update order.");
      }
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Something went wrong while updating the order.");
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num?: number | string | null) =>
    Number(num ?? 0).toFixed(2);

  const renderAddress = (addr?: Address | null) => {
    if (!addr) return <p>Not provided</p>;
    return (
      <>
        {addr.name && <p>{addr.name}</p>}
        {addr.door_no && <p>Door No: {addr.door_no}</p>}
        {addr.street_name && <p>{addr.street_name}</p>}
        {addr.landmark && <p>Landmark: {addr.landmark}</p>}
        {addr.address_line1 && <p>{addr.address_line1}</p>}
        {addr.address_line2 && <p>{addr.address_line2}</p>}
        <p>
          {addr.city || "-"}, {addr.state || "-"} - {addr.postal_code || "-"}
        </p>
        <p>{addr.country || "-"}</p>
        {addr.phone && <p>📞 {addr.phone}</p>}
        {addr.email && <p>✉️ {addr.email}</p>}
      </>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full p-6 relative overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-4">
          Order Details: {order.order_number}
        </h2>

        {details ? (
          <>
            <div className="mb-4 flex gap-4">
              <div>
                <label className="block font-semibold">Order Status</label>
                <select
                  className="border rounded p-2"
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold">Payment Status</label>
                <select
                  className="border rounded p-2"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
            </div>

            <button
              className="bg-primary text-white px-4 py-2 rounded mb-4 hover:bg-primary/80"
              onClick={updateOrder}
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Order"}
            </button>

            <div className="mb-4">
              <p>
                <strong>Created At:</strong> {details.created_at || "-"}
              </p>
              <p>
                <strong>Subtotal:</strong> ₹{formatNumber(details.subtotal)}
              </p>
              <p>
                <strong>Shipping:</strong> ₹{formatNumber(
                  details.shipping_amount
                )}
              </p>
              <p>
                <strong>Tax:</strong> ₹{formatNumber(details.tax_amount)}
              </p>
              <p>
                <strong>Discount:</strong> ₹{formatNumber(
                  details.discount_amount
                )}
              </p>
              <p className="font-bold">
                <strong>Total:</strong> ₹{formatNumber(details.total_amount)}
              </p>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold">Shipping Address</h3>
              {renderAddress(details.shipping_address)}

              <h3 className="font-semibold mt-2">Billing Address</h3>
              {renderAddress(details.billing_address)}
            </div>

            <div>
              <h3 className="font-semibold mb-2">Products</h3>
              {details.items && details.items.length > 0 ? (
                <table className="w-full border">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-2 border">Product</th>
                      <th className="p-2 border">Qty</th>
                      <th className="p-2 border">Price</th>
                      <th className="p-2 border">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.items.map((item, i) => (
                      <tr key={i}>
                        <td className="p-2 border">{item.product_name}</td>
                        <td className="p-2 border text-center">
                          {item.quantity ?? 0}
                        </td>
                        <td className="p-2 border text-right">
                          ₹{formatNumber(item.price)}
                        </td>
                        <td className="p-2 border text-right">
                          ₹{formatNumber(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No products found</p>
              )}
            </div>
          </>
        ) : (
          <p>Loading order details...</p>
        )}
      </div>
    </div>
  );
};

export default AdminOrderDetailsModal;
