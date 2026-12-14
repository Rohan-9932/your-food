import { useState, useEffect } from "react";
import API from "../api";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    API.get("/orders/my-orders")
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>
      {orders.length === 0 ? (
        <div className="bg-white p-6 rounded-2xl border text-gray-500">
          Tumi ekhono kono order koro ni.
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            className="bg-white p-5 rounded-2xl shadow-sm border space-y-2"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg text-gray-800">
                {order.shopId?.shopName}
              </h2>
              <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold">
                {order.status}
              </span>
            </div>
            <ul className="text-sm text-gray-600">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  • {item.name} × {item.quantity}
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t flex justify-between text-sm font-semibold">
              <span>Address: {order.deliveryAddress}</span>
              <span className="text-green-700">
                Total: ₹{order.grandTotal} (COD)
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
