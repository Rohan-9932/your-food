import { useState, useEffect } from "react";
import Tesseract from "tesseract.js";
import {
  Camera,
  CheckSquare,
  FileText,
  Plus,
  Store,
  Power,
  MapPin,
} from "lucide-react";
import API from "../api";

const STARTER_TEMPLATES = [
  {
    name: "Chicken Biriyani",
    price: 120,
    category: "Biriyani",
    selected: true,
  },
  {
    name: "Mutton Biriyani",
    price: 180,
    category: "Biriyani",
    selected: false,
  },
  { name: "Egg Roll", price: 40, category: "Roll & Chowmein", selected: true },
  {
    name: "Chicken Roll",
    price: 60,
    category: "Roll & Chowmein",
    selected: true,
  },
  {
    name: "Veg Chowmein",
    price: 50,
    category: "Roll & Chowmein",
    selected: false,
  },
  {
    name: "Chicken Chowmein",
    price: 70,
    category: "Roll & Chowmein",
    selected: false,
  },
  {
    name: "Chicken Steam Momo (6 pcs)",
    price: 60,
    category: "Momo",
    selected: false,
  },
  { name: "Veg Thali", price: 70, category: "Thali & Rice", selected: false },
  {
    name: "Chicken Thali",
    price: 110,
    category: "Thali & Rice",
    selected: false,
  },
];

export default function VendorDashboard({ user }) {
  const [myShop, setMyShop] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("scan");
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const [shopForm, setShopForm] = useState({
    shopName: "",
    shopType: "local_stall",
    address: "",
    distanceKm: 3,
    googleMapLink: "",
    deliveryCharge: 30,
    deliveryTime: "20-25 mins",
  });

  const [templates, setTemplates] = useState(STARTER_TEMPLATES);
  const [bulkText, setBulkText] = useState("");
  const [bulkCategory, setBulkCategory] = useState("Biriyani");
  const [itemForm, setItemForm] = useState({
    name: "",
    price: "",
    category: "Biriyani",
    isVeg: false,
  });

  useEffect(() => {
    if (user) fetchVendorData();
  }, [user]);

  const fetchVendorData = async () => {
    try {
      const { data: shops } = await API.get("/shops");
      const found = shops.find((s) => s.ownerId === user.id);
      if (found) {
        setMyShop(found);
        const [menuRes, orderRes] = await Promise.all([
          API.get(`/shops/${found._id}/menu`),
          API.get(`/orders/shop/${found._id}`),
        ]);
        setMenu(menuRes.data);
        setOrders(orderRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateShop = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/shops/create", shopForm);
      setMyShop(data);
    } catch (err) {
      alert(err.response?.data?.message || "Error creating shop");
    }
  };

  const handleMenuPhotoScan = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setScanProgress(0);
    try {
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setScanProgress(Math.round(m.progress * 100));
          }
        },
      });

      const rawLines = result.data.text.split("\n");
      const extracted = rawLines
        .map((line) => {
          const match = line.match(
            /^([a-zA-Z\s&()/-]{3,})\s+(?:₹|Rs\.?|INR)?\s*(\d{2,4})\s*$/i,
          );
          if (match) {
            return `${match[1].trim()} - ${match[2]}`;
          }
          return null;
        })
        .filter(Boolean);

      if (extracted.length > 0) {
        setBulkText(extracted.join("\n"));
        setActiveTab("bulk");
        alert(
          `${extracted.length}-ti khabar menu card theke scan hoyeche! Nicher box-e check kore "Save All" chapun.`,
        );
      } else {
        setBulkText(result.data.text);
        setActiveTab("bulk");
        alert(
          'Chhobi theke text read hoyeche—nicher box-e dam thik kore "Save All" chapun.',
        );
      }
    } catch (err) {
      alert("Menu card scan korte somossa hoyeche. Clear chhobi upload korun.");
    } finally {
      setScanning(false);
    }
  };

  const handleSaveTemplates = async () => {
    const chosen = templates
      .filter((t) => t.selected && t.price > 0)
      .map(({ name, price, category }) => ({ name, price, category }));

    if (chosen.length === 0) return alert("Kompokkhe 1-ti item select korun");

    try {
      await API.post(`/shops/${myShop._id}/menu/bulk`, { items: chosen });
      alert(`${chosen.length}-ti khabar menu-te add hoye geche!`);
      fetchVendorData();
    } catch (err) {
      alert("Template save korte somossa hoyeche");
    }
  };

  const handleBulkAdd = async (e) => {
    e.preventDefault();
    const lines = bulkText.split("\n").filter((l) => l.trim() !== "");
    const parsed = lines
      .map((line) => {
        const parts = line.split(/[-–=:]/);
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const price = parts[parts.length - 1].replace(/[^\d]/g, "");
          if (name && price)
            return { name, price: Number(price), category: bulkCategory };
        }
        return null;
      })
      .filter(Boolean);

    if (parsed.length === 0) {
      return alert(
        "Format thik nei! Prottek line-e evabe likhun:\nChicken Biriyani - 120",
      );
    }

    try {
      await API.post(`/shops/${myShop._id}/menu/bulk`, { items: parsed });
      alert(`${parsed.length}-ti khabar ekshathe add hoye geche!`);
      setBulkText("");
      fetchVendorData();
    } catch (err) {
      alert("Bulk add korte somossa hoyeche");
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/shops/${myShop._id}/menu`, {
        ...itemForm,
        price: Number(itemForm.price),
      });
      setItemForm({ name: "", price: "", category: "Biriyani", isVeg: false });
      fetchVendorData();
    } catch (err) {
      alert("Item add korte somossa hoyeche");
    }
  };

  const toggleStock = async (itemId) => {
    await API.patch(`/shops/menu/${itemId}/toggle-stock`);
    fetchVendorData();
  };

  const toggleShopOpen = async () => {
    await API.patch(`/shops/${myShop._id}/toggle-open`);
    fetchVendorData();
  };

  const updateOrderStatus = async (orderId, status) => {
    await API.patch(`/orders/${orderId}/status`, { status });
    fetchVendorData();
  };

  if (!myShop) {
    return (
      <div className="max-w-lg mx-auto mt-8 bg-white p-6 rounded-2xl shadow-md border">
        <div className="flex items-center gap-2 text-orange-600 mb-2">
          <Store className="w-6 h-6" />
          <h2 className="text-xl font-extrabold text-gray-900">
            Partner Onboarding
          </h2>
        </div>
        <p className="text-xs text-gray-500 mb-5">
          4 km-er moddhe Local Stall (COD ₹30) ba 5-11 km Boro Restaurant (COD
          ₹60) register korun.
        </p>
        <form onSubmit={handleCreateShop} className="space-y-3.5">
          <input
            type="text"
            placeholder="Dokan ba Restaurant-er Nam"
            required
            className="w-full p-3 border rounded-xl text-sm"
            value={shopForm.shopName}
            onChange={(e) =>
              setShopForm({ ...shopForm, shopName: e.target.value })
            }
          />
          <select
            className="w-full p-3 border rounded-xl text-sm bg-gray-50"
            value={shopForm.shopType}
            onChange={(e) => {
              const type = e.target.value;
              const dist = type === "local_stall" ? 3 : 10;
              setShopForm({
                ...shopForm,
                shopType: type,
                distanceKm: dist,
                deliveryCharge: dist <= 4 ? 30 : 60,
                deliveryTime:
                  dist <= 4 ? "20-25 mins" : "45-60 mins (Rider Slot)",
              });
            }}
          >
            <option value="local_stall">
              Gramer Local Stall (1-4 km - COD ₹30)
            </option>
            <option value="10km_restaurant">
              5-11 km Boro Restaurant (Google Map + Bulk Menu - COD ₹60)
            </option>
          </select>

          <div className="grid grid-cols-3 gap-2.5">
            <input
              type="text"
              placeholder="Dokaner Thikana (e.g., Bazar Mor)"
              required
              className="col-span-2 p-3 border rounded-xl text-sm"
              value={shopForm.address}
              onChange={(e) =>
                setShopForm({ ...shopForm, address: e.target.value })
              }
            />
            <input
              type="number"
              min="1"
              max="11"
              placeholder="Distance (km)"
              required
              className="p-3 border rounded-xl text-sm"
              value={shopForm.distanceKm}
              onChange={(e) => {
                const dist = Number(e.target.value);
                setShopForm({
                  ...shopForm,
                  distanceKm: dist,
                  deliveryCharge: dist <= 4 ? 30 : 60,
                  deliveryTime:
                    dist <= 4 ? "20-25 mins" : "45-60 mins (Rider Slot)",
                });
              }}
            />
          </div>

          <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-bold text-orange-800 flex justify-between">
            <span>Distance: {shopForm.distanceKm} km</span>
            <span>COD Delivery Charge: ₹{shopForm.deliveryCharge}</span>
          </div>

          {shopForm.shopType !== "local_stall" && (
            <input
              type="url"
              placeholder="Google Maps Location Link (Paste from Google Maps)"
              className="w-full p-3 border rounded-xl text-sm"
              value={shopForm.googleMapLink}
              onChange={(e) =>
                setShopForm({ ...shopForm, googleMapLink: e.target.value })
              }
            />
          )}

          <button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold transition">
            Restaurant / Stall Register Korun
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="bg-white p-5 rounded-2xl shadow-sm border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded">
            {myShop.shopType === "local_stall"
              ? `Gramer Local Stall (${myShop.distanceKm || 3} km • COD ₹${myShop.deliveryCharge})`
              : `Partner Restaurant (${myShop.distanceKm || 10} km • COD ₹${myShop.deliveryCharge})`}
          </span>
          <h1 className="text-2xl font-black text-gray-900 mt-1">
            {myShop.shopName}
          </h1>
          <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
            <span>{myShop.address}</span>
            {myShop.googleMapLink && (
              <a
                href={myShop.googleMapLink}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline inline-flex items-center gap-0.5"
              >
                <MapPin className="w-3 h-3" /> Google Map
              </a>
            )}
          </p>
        </div>
        <button
          onClick={toggleShopOpen}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white shadow-sm transition cursor-pointer ${
            myShop.isOpen
              ? "bg-green-600 hover:bg-green-700"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          <Power className="w-4 h-4" />
          {myShop.isOpen ? "OPEN (Bondho Koro)" : "CLOSED (Kholo)"}
        </button>
      </div>

      {/* Live Orders Section */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border">
        <h2 className="text-lg font-extrabold mb-3 text-gray-900">
          Live Customer Orders ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-gray-500 text-sm">Ekhono kono order asheni.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order._id}
                className="border p-4 rounded-xl bg-orange-50/40 flex flex-col md:flex-row justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-gray-800">
                    {order.customerId?.name} ({order.customerPhone})
                  </p>
                  <p className="text-xs text-gray-600 mb-2">
                    Address: {order.deliveryAddress}
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {order.items.map((i, idx) => (
                      <li key={idx}>
                        • {i.name} × {i.quantity} = ₹{i.price * i.quantity}
                      </li>
                    ))}
                  </ul>
                  <p className="font-bold text-green-700 mt-2">
                    Total: ₹{order.grandTotal} ({order.paymentMethod || "COD"})
                  </p>
                </div>
                <div className="flex flex-col justify-between items-end gap-2">
                  <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold">
                    {order.status}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Accepted",
                      "Preparing",
                      "Out for Delivery",
                      "Delivered",
                    ].map((st) => (
                      <button
                        key={st}
                        onClick={() => updateOrderStatus(order._id, st)}
                        className="text-xs bg-gray-900 text-white px-2.5 py-1.5 rounded-lg hover:bg-orange-600 transition"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fast Bulk Menu Setup for 5-11km Restaurants */}
      {myShop.shopType !== "local_stall" && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Fast Menu Setup (5-11 km Restaurant Menu Card Scan / Bulk)
            </h2>
            <p className="text-xs text-gray-500">
              Google Maps ba Menu Card-er chhobi tule 30 second-e pura menu
              upload korun:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => setActiveTab("scan")}
              className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                activeTab === "scan"
                  ? "bg-orange-600 text-white border-orange-600"
                  : "bg-gray-50 hover:bg-orange-50"
              }`}
            >
              <Camera className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">
                  1. Menu Card Photo Scan
                </p>
                <p
                  className={`text-[11px] ${
                    activeTab === "scan" ? "text-orange-100" : "text-gray-500"
                  }`}
                >
                  Chhobi tule automatic upload
                </p>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("template")}
              className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                activeTab === "template"
                  ? "bg-orange-600 text-white border-orange-600"
                  : "bg-gray-50 hover:bg-orange-50"
              }`}
            >
              <CheckSquare className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">2. 1-Click Ready Menu</p>
                <p
                  className={`text-[11px] ${
                    activeTab === "template"
                      ? "text-orange-100"
                      : "text-gray-500"
                  }`}
                >
                  Tick diye dam bosan
                </p>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("bulk")}
              className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                activeTab === "bulk"
                  ? "bg-orange-600 text-white border-orange-600"
                  : "bg-gray-50 hover:bg-orange-50"
              }`}
            >
              <FileText className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">
                  3. Bulk Text / WhatsApp Paste
                </p>
                <p
                  className={`text-[11px] ${
                    activeTab === "bulk" ? "text-orange-100" : "text-gray-500"
                  }`}
                >
                  Ekshathe 50-ta item paste
                </p>
              </div>
            </button>
          </div>

          {activeTab === "scan" && (
            <div className="border-2 border-dashed border-orange-300 bg-orange-50/50 rounded-2xl p-6 text-center space-y-3">
              <Camera className="w-10 h-10 text-orange-600 mx-auto" />
              <h3 className="font-bold text-gray-800">
                Restaurant Menu Card-er Chhobi Upload Korun
              </h3>
              <label className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl cursor-pointer transition">
                {scanning
                  ? `Scanning Menu... ${scanProgress}%`
                  : "Choose Menu Photo / Camera"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMenuPhotoScan}
                  disabled={scanning}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {activeTab === "template" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {templates.map((item, idx) => (
                  <div
                    key={item.name}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      item.selected
                        ? "bg-orange-50 border-orange-400"
                        : "bg-gray-50"
                    }`}
                  >
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={(e) => {
                          const updated = [...templates];
                          updated[idx].selected = e.target.checked;
                          setTemplates(updated);
                        }}
                      />
                      <span>{item.name}</span>
                    </label>
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) => {
                        const updated = [...templates];
                        updated[idx].price = Number(e.target.value);
                        setTemplates(updated);
                      }}
                      className="w-16 p-1 border rounded text-xs font-bold text-right bg-white"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleSaveTemplates}
                className="bg-green-600 hover:bg-green-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer"
              >
                Selected Khabar Menu-te Save Korun
              </button>
            </div>
          )}

          {activeTab === "bulk" && (
            <form onSubmit={handleBulkAdd} className="space-y-3">
              <textarea
                rows="5"
                placeholder={`Prottek line-e Nam - Dam likhun:\nChicken Biriyani - 120\nEgg Roll - 40\nChicken Chowmein - 70`}
                className="w-full p-3 border rounded-xl text-sm font-mono bg-gray-50"
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                required
              />
              <div className="flex flex-wrap gap-3">
                <select
                  className="p-2.5 border rounded-xl text-sm"
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                >
                  <option>Biriyani</option>
                  <option>Roll &amp; Chowmein</option>
                  <option>Momo</option>
                  <option>Thali &amp; Rice</option>
                  <option>Snacks &amp; Telebhaja</option>
                </select>
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Save All Items to Menu
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Manual Item Add (Gramer Stall + Restaurant) */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border space-y-4">
        <h2 className="text-lg font-extrabold text-gray-900">
          {myShop.shopType === "local_stall"
            ? `Ajker Available Khabar Add Koro (${menu.length} Items)`
            : `Your Active Menu (${menu.length} Items)`}
        </h2>

        <form
          onSubmit={handleAddItem}
          className="grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            type="text"
            placeholder="Khabarer Nam (e.g., Chicken Roll)"
            required
            className="p-2.5 border rounded-xl"
            value={itemForm.name}
            onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
          />
          <input
            type="number"
            placeholder="Dam (₹)"
            required
            className="p-2.5 border rounded-xl"
            value={itemForm.price}
            onChange={(e) =>
              setItemForm({ ...itemForm, price: e.target.value })
            }
          />
          <select
            className="p-2.5 border rounded-xl"
            value={itemForm.category}
            onChange={(e) =>
              setItemForm({ ...itemForm, category: e.target.value })
            }
          >
            <option>Biriyani</option>
            <option>Roll &amp; Chowmein</option>
            <option>Momo</option>
            <option>Thali &amp; Rice</option>
            <option>Snacks &amp; Telebhaja</option>
          </select>
          <button className="bg-gray-900 text-white font-semibold rounded-xl py-2.5 flex items-center justify-center gap-1">
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </form>

        <div className="mt-5 divide-y">
          {menu.map((item) => (
            <div
              key={item._id}
              className="py-3 flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-gray-800">
                  {item.name} — ₹{item.price}
                </p>
                <p className="text-xs text-gray-500">{item.category}</p>
              </div>
              <button
                onClick={() => toggleStock(item._id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  item.inStock
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {item.inStock ? "In Stock" : "Out of Stock"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
