import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validateLoginForm } from '../utils/validators';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { apiClient } from '../services/api';

export const Login = () => {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }

    if (loginError) {
      setLoginError('');
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  console.log("BOTON LOGIN PRESIONADO");

    const validation = validateLoginForm(
      formData.username,
      formData.password
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    setLoginError('');

    try {

      const response = await apiClient.post('/v1/auth/login', {
        username: formData.username,
        password: formData.password
      });

      // guardar token
      localStorage.setItem("token", response.token);

      // guardar usuario
      localStorage.setItem("user", JSON.stringify(response.user));

      // actualizar contexto
      //login(response.user);
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        navigate("/dashboard");
      // redirigir
      navigate("/dashboard");

    } catch (error) {

      console.error(error);
      setLoginError("Usuario o contraseña incorrectos");

    }

    setLoading(false);

  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">

      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">

        <div className="text-center mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Sistema de Cobros
          </h1>

          <p className="text-gray-600 mt-2">
            Cooperativa COPEBA R.L.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          <Input
            label="Usuario"
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Ingrese su usuario"
            error={errors.username}
            required
          />

          <Input
            label="Contraseña"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Ingrese su contraseña"
            error={errors.password}
            required
          />

          {loginError && (

            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">

              {loginError}

            </div>

          )}

          <Button type="submit" fullWidth disabled={loading}>

            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}

          </Button>

        </form>

      </div>

    </div>
  );

};