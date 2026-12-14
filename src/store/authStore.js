
import { defineStore } from "pinia";

// Clave utilizada para guardar y recuperar los datos de sesión en localStorage.
const STORAGE_KEY = "auth_sanidad";

// Función que carga los datos de la sesión almacenados en el navegador.
function cargarSesion() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    // Si ocurre algún error al recuperar los datos, devuelve un objeto vacío.
    return {};
  }
}

// Creamos el almacén de autenticación con Pinia para gestionar la sesión del usuario.
export const useauthStore = defineStore("auth", {

  // Estado inicial: recupera los datos de la sesión guardados anteriormente.
  state: () => {
    const sesion = cargarSesion();
    return {
      dniusu: sesion.dniusu || null,
      mailusu: sesion.mailusu || null,
      rol: sesion.rol || null,
      token: sesion.token || null,
    };
  },

  // Getters que permiten consultar el estado de autenticación y el rol del usuario.
  getters: {
    estaAutenticado: (state) => Boolean(state.token),
    esAdmin: (state) => state.rol === "admin",
    esDoctor: (state) => state.rol === "doctor",
    esPaciente: (state) => state.rol === "paciente",
  },

  // Acciones para modificar los datos de autenticación.
  actions: {

    // Guarda los datos del usuario en el estado de Pinia y en localStorage.
    setAuthData({ dniusu, mailusu, rol, token }) {
      this.dniusu = dniusu;
      this.mailusu = mailusu;
      this.rol = rol;
      this.token = token;

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ dniusu, mailusu, rol, token })
      );
    },

    // Cierra la sesión eliminando los datos del usuario del estado y del navegador.
    logout() {
      this.dniusu = null;
      this.mailusu = null;
      this.rol = null;
      this.token = null;

      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.clear()
    },
  },
});
