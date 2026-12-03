import axios from "axios";
import { getAuth } from "firebase/auth";
import app from "../firebase/firebase.config";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const auth = getAuth(app);

const axiosSecure = axios.create({
  baseURL,
  timeout: 20000,
});

axiosSecure.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access-token");
    if (token) {
      config.headers.authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const handleAuthFailure = async () => {
  localStorage.removeItem("access-token");

  try {
    if (auth.currentUser) {
      await auth.signOut();
    }
  } catch (error) {
    console.log(error);
  }

  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

axiosSecure.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const original = error.config;

    if (status === 401 && original && !original._retry) {
      original._retry = true;
      const email = auth.currentUser?.email;

      if (email) {
        try {
          const res = await axios.post(
            `${baseURL}/jwt`,
            { email },
            { timeout: 15000 },
          );
          if (res.data?.token) {
            localStorage.setItem("access-token", res.data.token);
            return axiosSecure(original);
          }
        } catch (refreshError) {
          console.log(refreshError);
        }
      }
    }

    if (status === 401) {
      await handleAuthFailure();
    }

    return Promise.reject(error);
  },
);

const useAxiosSecure = () => {
  return axiosSecure;
};

export default useAxiosSecure;
