<<<<<<< HEAD

=======
>>>>>>> 5eb3b40 (Add Vercel configuration)
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://ai-enabled-library-management-system.onrender.com/api";

<<<<<<< HEAD
=======
export { API_BASE_URL };

>>>>>>> 5eb3b40 (Add Vercel configuration)
const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem("smartlib_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
<<<<<<< HEAD
    throw new Error(
      data.message || data.error || "Something went wrong"
    );
=======
    throw new Error(data.message || "API request failed");
>>>>>>> 5eb3b40 (Add Vercel configuration)
  }

  return data;
};

<<<<<<< HEAD
export default api;
=======
export default api;
>>>>>>> 5eb3b40 (Add Vercel configuration)
