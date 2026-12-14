import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { MapPin, Search, Percent, HelpCircle } from "lucide-react";
import Home from "./pages/Home";
import ShopMenu from "./pages/ShopMenu";
import Login from "./pages/Login";
import VendorDashboard from "./pages/VendorDashboard";
import MyOrders from "./pages/MyOrders";
import RiderDashboard from "./pages/RiderDashboard";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowProfileMenu(false);
  };

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "U";

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        {/* Swiggy-Style Sticky Top Navbar */}
        <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center gap-4">
            {/* Left: Brand Logo + Location */}
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2">
                <span className="bg-orange-600 text-white font-black text-lg px-2.5 py-1 rounded-xl shadow-sm">
                  YF
                </span>
                <span className="text-xl font-extrabold text-gray-900 tracking-tight">
                  Your<span className="text-orange-600">Food</span>
                </span>
              </Link>

              <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-gray-700 border-l pl-4">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span className="underline decoration-orange-500 underline-offset-4">
                  {user?.address || "Village & 6 km Radius"}
                </span>
              </div>
            </div>

            {/* Center: Search Bar */}
            <div className="hidden md:flex items-center bg-gray-100 px-3.5 py-2 rounded-xl w-72 border border-transparent focus-within:border-orange-500 focus-within:bg-white transition">
              <Search className="w-4 h-4 text-gray-500 mr-2" />
              <input
                type="text"
                placeholder="Search biriyani, roll, dokan..."
                className="bg-transparent text-sm outline-none w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Right: Links & Profile */}
            <div className="flex items-center gap-5 text-sm font-semibold text-gray-700">
              <a
                href="#offers"
                className="hidden sm:flex items-center gap-1 hover:text-orange-600"
              >
                <Percent className="w-4 h-4" />
                <span>Offers</span>
                <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.2 rounded font-bold">
                  NEW
                </span>
              </a>

              <a
                href="#features"
                className="hidden sm:flex items-center gap-1 hover:text-orange-600"
              >
                <HelpCircle className="w-4 h-4" />
                <span>App Info</span>
              </a>

              {user ? (
                <>
                  {user.role === "vendor" ? (
                    <Link to="/vendor" className="text-orange-600 font-bold">
                      Dashboard
                    </Link>
                  ) : user.role === "rider" ? (
                    <Link to="/rider" className="text-orange-600 font-bold">
                      Rider Panel
                    </Link>
                  ) : (
                    <Link to="/my-orders" className="hover:text-orange-600">
                      My Orders
                    </Link>
                  )}

                  {/* Circular Profile Icon */}
                  <div className="relative">
                    <button
                      onClick={() => setShowProfileMenu(!showProfileMenu)}
                      title={user.name}
                      className="w-9 h-9 rounded-full bg-orange-600 text-white font-bold flex items-center justify-center shadow hover:bg-orange-700 transition cursor-pointer"
                    >
                      {initial}
                    </button>

                    {showProfileMenu && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-40">
                        <div className="border-b pb-2 mb-2">
                          <p className="font-bold text-gray-800 truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500">{user.phone}</p>
                          <span className="inline-block mt-1 text-[11px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold capitalize">
                            {user.role}
                          </span>
                        </div>
                        {user.address && (
                          <p className="text-xs text-gray-600 mb-2 truncate">
                            Address: {user.address}
                          </p>
                        )}
                        <button
                          onClick={logout}
                          className="w-full text-left text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-2 rounded-lg transition"
                        >
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  className="bg-orange-600 text-white px-4 py-2 rounded-xl hover:bg-orange-700 transition shadow-sm"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home searchQuery={searchQuery} />} />
            <Route path="/shop/:shopId" element={<ShopMenu user={user} />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/vendor" element={<VendorDashboard user={user} />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/rider" element={<RiderDashboard />} />
          </Routes>
        </main>

        {/* Zomato-Style Dark Footer */}
        <footer className="bg-black text-gray-400 py-12 px-4 mt-16">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h2 className="text-2xl font-black text-white">
                Your<span className="text-orange-500">Food</span>
              </h2>
              <p className="text-xs mt-2 leading-relaxed">
                Connecting local village stalls and top restaurants within 6 km
                directly to your doorstep.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm mb-3">
                For Customers
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/" className="hover:text-white">
                    Browse Restaurants
                  </Link>
                </li>
                <li>
                  <Link to="/my-orders" className="hover:text-white">
                    Track Live Order
                  </Link>
                </li>
                <li>
                  <a href="#offers" className="hover:text-white">
                    Village Pass Offers
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm mb-3">
                For Partners
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/login" className="hover:text-white">
                    Register Your Stall / Restaurant
                  </Link>
                </li>
                <li>
                  <Link to="/vendor" className="hover:text-white">
                    Vendor Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="hover:text-white text-orange-400"
                  >
                    Delivery Partner (8 AM - 7:30 PM)
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm mb-3">
                Delivery Model
              </h3>
              <p className="text-xs">• Local Stalls: 20-25 mins Express</p>
              <p className="text-xs mt-1">
                • 6 km Restaurants: Slot-Based Delivery
              </p>
              <p className="text-xs mt-1 text-green-400 font-semibold">
                • Cash on Delivery Available
              </p>
            </div>
          </div>
          <div className="max-w-6xl mx-auto border-t border-gray-800 mt-8 pt-6 text-center text-xs">
            © 2026 Your Food Hyperlocal Delivery. Built for Village & Local
            Community.
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
