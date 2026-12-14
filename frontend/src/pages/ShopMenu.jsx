import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";

export default function ShopMenu({ user }) {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [address, setAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(user?.phone || "");

  useEffect(() => {
    API.get("/shops").then((res) => {
      const found = res.data.find((s) => s._id === shopId);
      setShop(found);
    });
    API.get(`/shops/${shopId}/menu`).then((res) => setMenu(res.data));
  }, [shopId]);

  const addToCart = (item) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.menuItemId === item._id);
      if (exists) {
        return prev.map((i) =>
          i.menuItemId === item._id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          menuItemId: item._id,
          name: item.name,
          price: item.price,
          quantity: 1,
        },
      ];
    });
  };

  const updateQty = (menuItemId, delta) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.menuItemId === menuItemId
            ? { ...i, quantity: i.quantity + delta }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const foodTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = shop?.deliveryCharge || 15;
  const grandTotal = foodTotal + deliveryFee;

  const placeOrder = async () => {
    if (!user) {
      alert("Order korar jonno age Login koro!");
      return navigate("/login");
    }
    if (!address || !phone) {
      return alert("Delivery address ar phone number dao");
    }
    try {
      await API.post("/orders", {
        shopId,
        items: cart,
        foodTotal,
        deliveryFee,
        grandTotal,
        deliveryAddress: address,
        customerPhone: phone,
      });
      alert("Order Placed Successfully! Khabar ready hochhe.");
      navigate("/my-orders");
    } catch (err) {
      alert(err.response?.data?.message || "Order korte somossa hoyeche");
    }
  };

  if (!shop) return <div className="p-6 text-center">Loading menu...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Menu List */}
      <div className="md:col-span-2 space-y-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border">
          <h1 className="text-2xl font-bold text-gray-800">{shop.shopName}</h1>
          <p className="text-sm text-gray-500">
            {shop.address} • {shop.deliveryTime}
          </p>
        </div>

        <div className="space-y-3">
          {menu.map((item) => (
            <div
              key={item._id}
              className="bg-white p-4 rounded-xl border flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-gray-800">{item.name}</h3>
                <p className="text-xs text-gray-500">{item.category}</p>
                <p className="font-semibold text-orange-600 mt-1">
                  ₹{item.price}
                </p>
              </div>
              {item.inStock && shop.isOpen ? (
                <button
                  onClick={() => addToCart(item)}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold"
                >
                  + Add
                </button>
              ) : (
                <span className="text-xs font-semibold text-red-500 bg-red-50 px-2.5 py-1 rounded">
                  Unavailable
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border h-fit space-y-4">
        <h2 className="text-lg font-bold border-b pb-2">Tomar Cart</h2>
        {cart.length === 0 ? (
          <p className="text-sm text-gray-500">
            Cart khali ache. Bam dik theke khabar add koro.
          </p>
        ) : (
          <>
            <div className="space-y-2.5">
              {cart.map((item) => (
                <div
                  key={item.menuItemId}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="font-medium">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.menuItemId, -1)}
                      className="px-2 bg-gray-200 rounded"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.menuItemId, 1)}
                      className="px-2 bg-gray-200 rounded"
                    >
                      +
                    </button>
                    <span className="font-semibold w-12 text-right">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 text-sm space-y-1">
              <div className="flex justify-between text-gray-600">
                <span>Food Total</span>
                <span>₹{foodTotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-900 pt-1 border-t">
                <span>Grand Total (COD)</span>
                <span>₹{grandTotal}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <input
                type="text"
                placeholder="Gram / Para & Landmark"
                className="w-full p-2 border rounded-lg text-sm"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full p-2 border rounded-lg text-sm"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <button
                onClick={placeOrder}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl transition"
              >
                Place Order (Cash on Delivery)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
