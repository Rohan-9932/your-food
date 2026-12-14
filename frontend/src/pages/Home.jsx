import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  Clock,
  Smartphone,
  ShieldCheck,
  Calendar,
  Tag,
  Sparkles,
} from "lucide-react";
import API from "../api";

const CATEGORIES = [
  {
    name: "Biriyani",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&q=80",
  },
  {
    name: "Rolls",
    img: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300&q=80",
  },
  {
    name: "Momo",
    img: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=300&q=80",
  },
  {
    name: "Noodles",
    img: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&q=80",
  },
  {
    name: "Thali & Rice",
    img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&q=80",
  },
  {
    name: "Snacks",
    img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&q=80",
  },
  {
    name: "Cakes & Sweets",
    img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&q=80",
  },
];

const SHOP_COVERS = [
  "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&q=80",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80",
  "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80",
];

export default function Home({ searchQuery = "" }) {
  const [shops, setShops] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    API.get("/shops")
      .then((res) => setShops(res.data))
      .catch((err) => console.error(err));

    // PWA Install Prompt listener
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      alert(
        'Phone-e install korte Chrome-er upore 3-dots (⋮) menu-te click kore "Add to Home screen" ba "Install app" chapun!',
      );
    }
  };

  const filteredShops = shops.filter((s) => {
    const matchesType = filter === "all" ? true : s.shopType === filter;
    const matchesSearch =
      s.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-14">
      {/* 1. Zomato-Style Full-Bleed Dark Food Hero Section */}
      <section
        className="relative h-[430px] flex items-center justify-center text-center text-white px-4 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.62), rgba(0,0,0,0.75)), url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1400&q=80')`,
        }}
      >
        <div className="max-w-2xl space-y-4">
          <span className="inline-block bg-orange-600/90 text-white text-xs font-bold px-3.5 py-1 rounded-full tracking-wide uppercase">
            Gramer #1 Food Delivery App
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
            Your Food <br />
            <span className="text-orange-400">
              Gramer Stall & 6 km Restaurant
            </span>
          </h1>
          <p className="text-sm md:text-base text-gray-200 max-w-lg mx-auto">
            Experience fast local delivery & scheduled restaurant slots right to
            your village doorstep.
          </p>

          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <a
              href="#restaurants"
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition"
            >
              Order Food Now
            </a>
            <button
              onClick={handleInstallApp}
              className="bg-black/80 hover:bg-black border border-gray-500 text-white font-semibold px-5 py-3 rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              <Smartphone className="w-5 h-5 text-orange-400" />
              <span>Install Mobile App</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Swiggy-Style "What's on your mind?" Circular Categories */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">
            What&apos;s on your mind?
          </h2>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory("")}
              className="text-xs font-bold text-orange-600 underline"
            >
              Clear Filter ({selectedCategory})
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-4 text-center">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() =>
                setSelectedCategory(
                  selectedCategory === cat.name ? "" : cat.name,
                )
              }
              className={`group flex flex-col items-center p-2 rounded-2xl transition cursor-pointer ${
                selectedCategory === cat.name
                  ? "bg-orange-50 ring-2 ring-orange-500"
                  : "hover:bg-white"
              }`}
            >
              <img
                src={cat.img}
                alt={cat.name}
                className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover shadow-md group-hover:scale-105 transition"
              />
              <span className="mt-2.5 text-sm font-bold text-gray-700 group-hover:text-orange-600">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Zomato-Style "Better food for more people" + Floating Stats Card */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <h2 className="text-3xl md:text-4xl font-black text-rose-500 leading-tight">
          Better food for <br /> our village community
        </h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          Connecting trusted local food stalls and popular town restaurants
          within 6 km, delivered fresh with Cash on Delivery.
        </p>

        <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6 grid grid-cols-3 divide-x">
          <div>
            <p className="text-2xl md:text-3xl font-black text-gray-800">
              {shops.length || "15+"}
            </p>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Local Stalls & Hotels
            </p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-black text-gray-800">
              6 km
            </p>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Delivery Coverage
            </p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-black text-gray-800">
              25 min
            </p>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Express Local Delivery
            </p>
          </div>
        </div>
      </section>

      {/* 4. Swiggy-Style Top Restaurant & Stall Cards */}
      <section id="restaurants" className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">
            Top stalls &amp; restaurants near you
          </h2>

          {/* Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: "all", label: "All Places" },
              { id: "local_stall", label: "Village Stalls (Fast)" },
              { id: "6km_restaurant", label: "6 km Restaurants (Slot)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  filter === tab.id
                    ? "bg-gray-900 text-white shadow-sm"
                    : "bg-white text-gray-700 border hover:bg-orange-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredShops.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl text-center border shadow-sm space-y-3">
            <p className="text-gray-600 font-medium">
              Ekhono kono dokan register hoyni. Vendor hisebe login kore prothom
              dokan add koro!
            </p>
            <Link
              to="/login"
              className="inline-block bg-orange-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl"
            >
              Register as Stall / Restaurant Owner
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredShops.map((shop, index) => (
              <Link
                to={`/shop/${shop._id}`}
                key={shop._id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 transition duration-200 flex flex-col"
              >
                {/* Food Image Cover */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={SHOP_COVERS[index % SHOP_COVERS.length]}
                    alt={shop.shopName}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-white font-black text-sm tracking-wide">
                    DELIVERY ₹{shop.deliveryCharge}
                  </span>
                  <span
                    className={`absolute top-2.5 right-2.5 text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                      shop.isOpen
                        ? "bg-green-600 text-white"
                        : "bg-red-600 text-white"
                    }`}
                  >
                    {shop.isOpen ? "OPEN" : "CLOSED"}
                  </span>
                </div>

                {/* Card Details */}
                <div className="p-4 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-lg truncate">
                      {shop.shopName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mt-1">
                      <span className="inline-flex items-center gap-0.5 bg-green-700 text-white px-1.5 py-0.5 rounded">
                        <Star className="w-3 h-3 fill-white" /> 4.5
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-500" />{" "}
                        {shop.deliveryTime}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 truncate">
                      {shop.address}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                      {shop.shopType === "local_stall"
                        ? "Village Local Stall"
                        : "6 km Restaurant"}
                    </span>
                    <span className="text-xs font-bold text-gray-800 group-hover:text-orange-600">
                      View Menu →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 5. Zomato-Style Pink Feature Showcase Section */}
      <section id="features" className="bg-rose-50/80 py-14 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div>
            <h2 className="text-3xl font-black text-rose-500">
              What&apos;s waiting for you on Your Food?
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Designed specially for fast village delivery and scheduled town
              orders
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center">
              <Calendar className="w-8 h-8 text-orange-600 mb-2" />
              <h3 className="font-bold text-sm text-gray-800">Slot Delivery</h3>
              <p className="text-xs text-gray-500 mt-1">
                Order from 6 km town hotels in fixed slots
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center">
              <ShieldCheck className="w-8 h-8 text-green-600 mb-2" />
              <h3 className="font-bold text-sm text-gray-800">
                100% Cash on Delivery
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Pay cash when hot food reaches your door
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center">
              <Tag className="w-8 h-8 text-rose-500 mb-2" />
              <h3 className="font-bold text-sm text-gray-800">
                Stall Price Menu
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Same price as local bazaar food stalls
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center">
              <Sparkles className="w-8 h-8 text-amber-500 mb-2" />
              <h3 className="font-bold text-sm text-gray-800">
                Live Order Tracking
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Know when food is accepted &amp; out for delivery
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Zomato GOLD Style Black & Gold Membership Banner */}
      <section id="offers" className="max-w-5xl mx-auto px-4">
        <div className="bg-black text-white rounded-3xl p-8 md:p-12 text-center shadow-xl border border-amber-500/30 space-y-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-gray-400 font-bold">
              Your Food
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500">
              VILLAGE GOLD
            </h2>
            <p className="text-sm text-amber-200/80">
              Special Savings Program for Regular Village Food Lovers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto pt-2 text-left">
            <div className="bg-white/5 border border-amber-500/20 p-4 rounded-2xl">
              <h3 className="font-bold text-amber-300">Free Local Delivery</h3>
              <p className="text-xs text-gray-300 mt-1">
                Zero delivery fee on orders above ₹199 from local village
                stalls.
              </p>
            </div>
            <div className="bg-white/5 border border-amber-500/20 p-4 rounded-2xl">
              <h3 className="font-bold text-amber-300">Up to 20% Extra Off</h3>
              <p className="text-xs text-gray-300 mt-1">
                Exclusive weekend discounts on 6 km restaurant biriyani &amp;
                thali combos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Bottom App Download Card */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900">
              Download the Your Food app now!
            </h2>
            <p className="text-sm text-gray-500">
              Install directly on your Android or iPhone in 1 click — no Play
              Store needed.
            </p>
            <div className="pt-2">
              <button
                onClick={handleInstallApp}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-xl shadow transition cursor-pointer"
              >
                Install App on Phone
              </button>
            </div>
          </div>

          <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5 text-center w-60">
            <Smartphone className="w-10 h-10 text-orange-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-gray-800">
              Mobile Web App Ready
            </p>
            <p className="text-[11px] text-gray-500 mt-1">
              Open in Chrome &gt; Add to Home Screen
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
