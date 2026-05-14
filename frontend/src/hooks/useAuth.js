import { useEffect, useState } from "react";

export const useAuth = () => {

  const [user, setUser] = useState(null);

  useEffect(() => {

    const storedUser = localStorage.getItem("user");

    if (storedUser) {

      setUser(JSON.parse(storedUser));

    }

  }, []);

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

  };

  return {
    user,
    logout
  };

};