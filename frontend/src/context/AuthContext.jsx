import { createContext, useState, useEffect } from 'react';
import { STORAGE_KEYS, DEMO_USERS } from '../utils/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

      useEffect(() => {

        const storedUser =
          localStorage.getItem(
            STORAGE_KEYS.USER
          );

          

        const token =
          localStorage.getItem("token");

        if (
          storedUser &&
          token
        ) {

          try {

            const parsedUser =
              JSON.parse(storedUser);

            const payload =
              JSON.parse(
                atob(
                  token.split(".")[1]
                )
              );

            const now =
              Date.now() / 1000;

            if (
              payload.exp < now
            ) {

              localStorage.removeItem(
                STORAGE_KEYS.USER
              );

              localStorage.removeItem(
                "token"
              );

              setSessionExpired(true);

              setUser(null);

            } else {

              setUser(parsedUser);

            }

          } catch (error) {

            console.error(
              "Error validando sesión:",
              error
            );

            localStorage.removeItem(
              STORAGE_KEYS.USER
            );

            localStorage.removeItem(
              "token"
            );

          }

        }

        setLoading(false);

      }, []);

  const login = (username, password) => {
    const foundUser = DEMO_USERS.find(
      (u) => u.username === username && u.password === password
    );

    if (foundUser) {
      const userData = {
        username: foundUser.username,
        name: foundUser.name,
        loginTime: new Date().toISOString(),
      };

      setUser(userData);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
      return { success: true, user: userData };
    }

    return { success: false, error: 'Credenciales incorrectas' };
  };

  const logout = () => {

    setUser(null);

    localStorage.removeItem(
      STORAGE_KEYS.USER
    );

    localStorage.removeItem(
      "token"
    );

  };
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
  };

 return (

  <AuthContext.Provider value={value}>

    {children}

    {sessionExpired && (

      <div className="
        fixed inset-0
        bg-black/50
        z-[9999]
        flex
        items-center
        justify-center
        p-4
      ">

        <div className="
          bg-white
          rounded-3xl
          shadow-2xl
          max-w-md
          w-full
          p-8
          text-center
        ">

          <div className="
            w-20 h-20
            rounded-full
            bg-red-100
            mx-auto
            flex
            items-center
            justify-center
            mb-6
          ">

            <span className="text-4xl">

              ⚠️

            </span>

          </div>

          <h2 className="
            text-2xl
            font-bold
            text-slate-800
          ">

            Sesión expirada

          </h2>

          <p className="
            text-slate-500
            mt-4
          ">

            Su sesión terminó.

            Vuelva a cargar la página
            e inicie sesión nuevamente.

          </p>

          <button
            onClick={() =>
              window.location.href="/login"
            }
            className="
              mt-6
              bg-red-600
              hover:bg-red-700
              text-white
              px-6 py-3
              rounded-2xl
              font-semibold
              transition-all
            "
          >

            Ir al Login

          </button>

        </div>

      </div>

    )}

  </AuthContext.Provider>

);
};
