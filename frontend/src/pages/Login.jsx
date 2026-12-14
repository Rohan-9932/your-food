import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function Login({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    role: "customer",
    address: "",
    landmark: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const { data } = await API.post(endpoint, form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);

      if (data.user.role === "vendor") {
        navigate("/vendor");
      } else if (data.user.role === "rider") {
        navigate("/rider");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Kichu ekta somossa hoyeche");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 bg-white p-6 rounded-2xl shadow-md border border-gray-100">
      <h2 className="text-2xl font-bold text-center text-orange-600 mb-2">
        {isRegister ? "Your Food-e Account Kholo" : "Welcome Back to Your Food"}
      </h2>
      <p className="text-sm text-gray-500 text-center mb-6">
        {isRegister
          ? "Customer, Dokandar ba Delivery Rider hisebe register koro"
          : "Phone number diye login koro"}
      </p>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Role Select Koro
              </label>
              <select
                className="w-full mt-1 p-2.5 border rounded-xl bg-gray-50"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="customer">Customer (Khabar Order Korbo)</option>
                <option value="vendor">
                  Restaurant / Stall Owner (Khabar Bikri Korbo)
                </option>
                <option value="rider">
                  Delivery Partner (Amazon/Flipkart Rider - 8 AM to 7:30 PM)
                </option>
              </select>
            </div>
            <input
              type="text"
              placeholder={
                form.role === "rider"
                  ? "Rider-er Nam"
                  : "Tomar Nam / Malik-er Nam"
              }
              required
              className="w-full p-2.5 border rounded-xl"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </>
        )}

        <input
