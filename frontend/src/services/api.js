const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const handleUnauthorized = async (
  response
) => {

  if (response.status === 401) {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    if (
      window.location.pathname !==
      "/login"
    ) {

      sessionStorage.setItem(
        "session_expired",
        "true"
      );

      window.location.href =
        "/login";

    }

    return true;

  }

  return false;

};

export const apiClient = {

  async get(endpoint) {

    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    const unauthorized =
      await handleUnauthorized(
        response
      );

    if (unauthorized) return;

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

async post(endpoint, data) {

  const token = localStorage.getItem("token");

  const headers = {};

  // SOLO si NO es FormData
  if (!(data instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // SOLO si hay token
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers,
    body: data instanceof FormData ? data : JSON.stringify(data)
  });
    handleUnauthorized(response);


  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
},

  async put(endpoint, data) {

    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    
    handleUnauthorized(response);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async delete(endpoint) {

    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
      handleUnauthorized(response);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

};