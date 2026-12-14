import { useEffect, useState, useRef } from "react";
import API from "../api";

export default function RiderDashboard() {
  const [isDutyOn, setIsDutyOn] = useState(true);
  const [shiftActive, setShiftActive] = useState(true);
  const [shiftMsg, setShiftMsg] = useState("");
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const prevOrderCount = useRef(0);

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const triggerPhoneNotification = (order) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Notun Food Delivery! (Your Food)", {
        body: `${order.shopId?.shopName || "Shop"} theke ${order.deliveryAddress} - Commission: ₹${order.deliveryCommission || 25}`,
        icon: "/favicon.svg",
      });
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders/rider/available");
      setShiftActive(res.data.shiftActive);
      setShiftMsg(res.data.message || "");
      const newOrders = res.data.orders || [];

      if (
        isDutyOn &&
        newOrders.length > prevOrderCount.current &&
        newOrders.length > 0
      ) {
        triggerPhoneNotification(newOrders[0]);
      }
      prevOrderCount.current = newOrders.length;
      setAvailableOrders(newOrders);

      const myRes = await API.get("/orders/rider/my-deliveries");
      setMyDeliveries(myRes.data || []);
    } catch (err) {
      console.error("Rider fetch error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [isDutyOn]);

  const handleAcceptDelivery = async (orderId) => {
    try {
      const res = await API.patch(`/orders/rider/accept/${orderId}`);
      alert(res.data.message);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Order accept kora jayni");
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      const res = await API.patch(`/orders/rider/deliver/${orderId}`);
      alert(res.data.message);
      fetchOrders();
    } catch (err) {
      alert("Status update hoyni");
    }
  };

  const totalCommission = myDeliveries
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + (o.deliveryCommission || 25), 0);

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "20px auto",
        padding: "16px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          background: "#ff5200",
          color: "#fff",
          padding: "16px",
          borderRadius: "12px",
        }}
      >
        <h2 style={{ margin: 0 }}>Rider Partner Panel (8:00 AM - 7:30 PM)</h2>
        <p style={{ margin: "6px 0 12px" }}>
          Amazon / Flipkart route-er pashe extra delivery kore commission nao
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <button
            onClick={() => setIsDutyOn(!isDutyOn)}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              border: "none",
              fontWeight: "bold",
              cursor: "pointer",
              background: isDutyOn ? "#16a34a" : "#dc2626",
              color: "#fff",
            }}
          >
            {isDutyOn ? "ON DUTY (Alert Active)" : "OFF DUTY"}
          </button>
          <div style={{ fontWeight: "bold", fontSize: "18px" }}>
            Mot Commission: ₹{totalCommission}
          </div>
        </div>
      </div>

      {!shiftActive && (
        <div
          style={{
            background: "#fef3c7",
            color: "#92400e",
            padding: "12px",
            borderRadius: "8px",
            marginTop: "14px",
          }}
        >
          {shiftMsg}
        </div>
      )}

      <h3 style={{ marginTop: "20px" }}>
        Notun Delivery Request ({isDutyOn ? availableOrders.length : 0})
      </h3>
      {isDutyOn && availableOrders.length === 0 && (
        <p style={{ color: "#666" }}>
          Ekhon kono pending delivery nei. Notun order ashlei phone-e
          notification jabe...
        </p>
      )}

      {isDutyOn &&
        availableOrders.map((order) => (
          <div
            key={order._id}
            style={{
              border: "2px solid #ff5200",
              borderRadius: "10px",
              padding: "14px",
              marginBottom: "12px",
              background: "#fff7ed",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: "bold",
              }}
            >
              <span>Pickup: {order.shopId?.shopName}</span>
              <span style={{ color: "#16a34a" }}>
                Commission: ₹{order.deliveryCommission || 25}
              </span>
            </div>
            <p style={{ margin: "6px 0" }}>
              Drop Address: <b>{order.deliveryAddress}</b>
            </p>
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              COD Collect Amount: <b>₹{order.grandTotal}</b> (
              {order.paymentMethod})
            </p>
            <button
              onClick={() => handleAcceptDelivery(order._id)}
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "8px",
                background: "#16a34a",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Accept Delivery (₹{order.deliveryCommission || 25} Commission)
            </button>
          </div>
        ))}

      <h3 style={{ marginTop: "24px" }}>Amar Delivery List</h3>
      {myDeliveries.map((order) => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "12px",
            marginBottom: "10px",
          }}
        >
          <div>
            <b>{order.shopId?.shopName}</b> → {order.deliveryAddress}
          </div>
          <div style={{ fontSize: "14px", margin: "4px 0" }}>
            Customer Phone: <b>{order.customerPhone}</b> | Bill: ₹
            {order.grandTotal} | Status: <b>{order.status}</b>
          </div>
          {order.status === "Out for Delivery" && (
            <button
              onClick={() => handleMarkDelivered(order._id)}
              style={{
                padding: "8px 14px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                marginTop: "6px",
              }}
            >
              Mark as Delivered
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
