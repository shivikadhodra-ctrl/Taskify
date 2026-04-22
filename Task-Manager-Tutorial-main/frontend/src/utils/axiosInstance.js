import axios from "axios"

const BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api"

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
})

// ✅ SAFE INTERCEPTOR (NO ERROR)
// ✅ SAFE INTERCEPTOR (WITH DEBUG)
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")

    console.log("TOKEN:", token) // 🔥 ADD HERE (just below token line)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default axiosInstance