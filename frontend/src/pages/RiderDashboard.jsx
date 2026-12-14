import { useEffect, useState, useRef } from "react";
import API from "../api";

export default function RiderDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const [isDutyOn, setIsDutyOn] = useState(true);
  const [liveLocation, setLiveLocation] = useState(savedUser.address || "");
  const [shiftActive, setShiftActive] = useState(true);
  const [shiftMsg, setShiftMsg] = useState("");
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const prevOrderIds = useRef(new Set());

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
    // Initial duty & live location sync
    API.patch("/orders/rider/duty", {
      isOnline: true,
      liveLocation: savedUser.address || "",
    }).catch(() => {});
  }, []);

  const playAlertBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  const triggerPhoneNotification = (order) => {
    playAlertBeep();
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Notun Confirmed Order! (Your Food)", {
        body: `${order.shopId?.shopName || "Shop"} -> ${order.deliveryAddress} | ${order.paymentMethod} ₹${order.grandTotal} | Commission: ₹${order.deliveryCommission || 25}`,
        icon: "/favicon.svg",
      });
    }
  };

  const handleToggleDuty = async () => {
    const nextState = !isDutyOn;
    setIsDutyOn(nextState);
    try {
      await API.patch("/orders/rider/duty", {
        isOnline: nextState,
        liveLocation,
      });
      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateLocation = async (e) => {
    e.preventDefault();
    try {
      await API.patch("/orders/rider/duty", {
        isOnline: isDutyOn,
        liveLocation,
      });
      alert(`Ajker Live Route "${liveLocation}" save hoyeche!`);
      fetchOrders();
    } catch (err) {
      alert("Location update hoyni");
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders/rider/available");
      setShiftActive(res.data.shiftActive);
      setShiftMsg(res.data.message || "");
      const newOrders = res.data.orders || [];

      if (isDutyOn) {
        newOrders.forEach((order) => {
          if (!prevOrderIds.current.has(order._id)) {
            triggerPhoneNotification(order);
          }
        });
      }
      prevOrderIds.current = new Set(newOrders.map((o) => o._id));
      setAvailableOrders(newOrders);

      const myRes = await API.get("/orders/rider/my-deliveries");
      setMyDeliveries(myRes.data || []);
    } catch (err) {
      console.error("Rider fetch error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // Prottek 5 second-e live check
    return () => clearInterval(interval);
  }, [isDutyOn, liveLocation]);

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
        <h2 style={{ margin: 0 }}>Rider Live Panel (8:00 AM - 7:30 PM)</h2>
        <p style={{ margin: "6px 0 12px", fontSize: "14px" }}>
          Customer order confirm korlei tomar route-e live alert ashbe
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <button
            onClick={handleToggleDuty}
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
            {isDutyOn ? "ON DUTY (Live)" : "OFF DUTY"}
          </button>
          <div style={{ fontWeight: "bold", fontSize: "18px" }}>
            Mot Commission: ₹{totalCommission}
          </div>
        </div>
      </div>

      {/* Ajker Live Location / Route Set Box */}
      <form
        onSubmit={handleUpdateLocation}
        style={{
          display: "flex",
          gap: "8px",
          marginTop: "14px",
          background: "#fff",
          padding: "10px",
          borderRadius: "10px",
          border: "1px solid #e5e7eb",
        }}
      >
        <input
          type="text"
          placeholder="Ajker Live Gram / Route (e.g., Mirjapur)"
          value={liveLocation}
          onChange={(e) => setLiveLocation(e.target.value)}
          style={{
            flex: 1,
            padding: "8px 10px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "8px 14px",
            background: "#111827",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Set Route
        </button>
      </form>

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
        Live Confirmed Orders ({isDutyOn ? availableOrders.length : 0})
      </h3>
      {isDutyOn && availableOrders.length === 0 && (
        <p style={{ color: "#666", fontSize: "14px" }}>
          Tomar route-e kono notun order nei. Customer order korlei sound +
          notification ashbe...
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
              Drop Location: <b>{order.deliveryAddress}</b>
            </p>
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              Payment: <b>{order.paymentMethod}</b> | Bill:{" "}
              <b>₹{order.grandTotal}</b>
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
            background: "#fff",
          }}
        >
          <div>
            <b>{order.shopId?.shopName}</b> → {order.deliveryAddress}
          </div>
          <div style={{ fontSize: "14px", margin: "4px 0" }}>
            Customer Phone: <b>{order.customerPhone}</b> | {order.paymentMethod}{" "}
            ₹{order.grandTotal} | Status: <b>{order.status}</b>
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
