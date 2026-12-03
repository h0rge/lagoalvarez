<template>
  <div class="acceso">
    <h4>
      <span>Acceso de usuarios</span>
    </h4>
    <form @submit.prevent="handleLogin">
      <div class="fila">
        <div class="campo campo-label">
          <label>DNI:</label>
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-dni">
          <input v-model="usuario"
            type="text" placeholder="Introduce o teu DNI" required style=""
            @input="usuario = usuario.toUpperCase() ; dniValido(usuario);"
            />
            <br>
          <p v-if="!dniValido(usuario) && usuario!==''" style="color: red;">Introduce un dni válido  </p>
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-label">
          <label>Contrasinal:</label>
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-contrasinal">
          <input v-model="password" type="password" required placeholder="Introduce o teu contrasinal"/>
        </div>
      </div>
      <div class="fila">
        <button type="submit" class="btn" :disabled="!dniValido(usuario)">
          Lembrar Sesión
        </button>
        <div class="fila">
          <div class="campo campo-conta">          
            <p>Non tes conta? <a href="rexistro">Rexístrate</a></p>
        </div>
        </div>
        <div>
          <hr>
        </div>
        <div class="btn-esquecer">
          <p><a href="">Esqueciches o contrasinal?</a></p>
        </div>
      </div>
    </form>
    
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { loginUsuario } from "../api/auth";
import { useauthStore } from "../store/authStore";

const router = useRouter();
const authStore = useauthStore();

const usuario = ref("");
const password = ref("");
const showPassword = ref(false);
const cargando = ref(false);
const mensaje = ref("");
const error = ref(false);

async function handleLogin() {
  console.log("Iniciando sesión con usuario:", usuario.value);
  mensaje.value = "";
  error.value = false;

  const usuarioLimpio = usuario.value.trim();
  if (!usuarioLimpio.trim() || !password.value.trim()) {
    error.value = true;
    mensaje.value = "Debes indicar usuario (DNI ou correo) e contrasinal.";
    return;
  }

  cargando.value = true;
  try {
    const data = await loginUsuario({
      usuario: usuarioLimpio,
      password: password.value,
    });

    if (!data?.token) {
      throw new Error("Non se recibiu un token de autenticación válido.");
    }

    authStore.setAuthData({
      dniusu: data.dniusu,
      mailusu: data.mailusu,
      rol: data.rol,
      token: data.token,
    });

    password.value = "";
    await router.push("/");
  } catch (err) {
    error.value = true;
    mensaje.value =
      err.response?.data?.message ||
      err.response?.data?.mensaje ||
      err.response?.data?.error ||
      err.message ||
      "Error ao iniciar sesión.";
  } finally {
    cargando.value = false;
  }
}

function dniValido(dniusu) {
  return validarDni(dniusu) && validarDni2(dniusu);
}

function validarDni(dniusu) {
  try {
    const dniregex = /^[0-9]{8}[A-Z]$/; // Expresión regular para validar el formato del DNI
    return dniregex.test(dniusu.toUpperCase());
  } catch {
    console.log("error");
    
  }
}

function validarDni2(dniusu) {
  const dniarray = ['T', 'R', 'W', 'A', 'G', 'M', 'Y', 'F', 'P', 'D', 'X', 'B', 'N', 'J', 'Z', 'S', 'Q', 'V', 'H', 'L', 'C', 'K', 'E'];
  const numerosDni = dniusu.slice(0, 8);
  const letraDni = dniusu.slice(8, 9);
  return dniarray[numerosDni % 23] === letraDni.toUpperCase();
}

</script>

<style scoped>
.error {
  color: red;
  font-size: 0.9rem;
  margin-top: 0.2rem;
}

.acceso {
  width: 70%;
  /* opcional para que no crezca demasiado en pantallas muy grandes */
  background: white;
  padding: 2rem;
  overflow: visible;
  border-radius: 2px;
  flex-wrap: wrap;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-self: center;
}

form {
  display: flex;
  padding: 2rem;
  align-self: center;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.fila {
  flex-wrap: wrap;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.btn-esquecer {
  display: flex;
  right: 0px;
}

.fila-centrada {
  justify-content: center;
}

.campo {
  flex-wrap: wrap;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 0.5rem;
  border-radius: 0px;
  min-width: 0;
}

.campo-dni {
  flex: 3;
  /* ocupa menos espacio */
  border-radius: 0px;
}

.campo label {
  max-width: 100px;
  flex: 0 0 auto;
  white-space: nowrap;
  font-weight: 500;
  font: bold;
  align-items: center;
}

.campo input {
  flex: 1;
  /* ocupa todo el espacio restante */
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 0px;
  box-sizing: border-box;
  align-items: center;
}

.btn-guardar {
  background-color: #057559;
  color: white;
  border: 3px solid #00aa1c;
  border-image: linear-gradient(45deg, #00aa1c, #0000ff) 1;
  /* Define los dos colores y el ángulo */
  padding: 20px;
  padding: 0.4rem 1.5rem;
  border-radius: 0px;
  cursor: pointer;
  margin: 0 auto;
  display: block;
}

.btn-guardar:hover {
  background-color: #637a76;
  border-radius: 0px;
}

.btn-guardar:disabled {
  background-color: #e0e0e0;
  color: #999;
  border-color: #ccc;
  cursor: not-allowed;
  opacity: 0.7
}

.btn-guardar:disabled:hover {
  background-color: #e0e0e0;
}

.button {
  background: none;
  border: 2px solid #ddd;
  cursor: pointer;
  font-size: 1rem;
}

.inline-control {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding-right: 5rem;
}

table {
  width: 100%;
  border-collapse: separate;
  align-self: center;
  margin-top: 1rem;
  font-size: 0.8rem;
  border: 1px solid #ddd;
}

th,
td {
  border: 1px solid #ddd;
  padding: 0.7rem;
  text-align: left;
}

th {
  text-align: center;
  background-color: #f8f9fa;
}

h4 {
  width: 100%;
  text-align: center;
  margin-bottom: 1rem;
  font-weight: 600;
  background-color: #07c751;
  color: white;
}

@media (max-width: 768px) {
  .xestion-paciente {
    padding: 1rem;
    /* reducir el padding en pantallas pequeñas */
  }

  .fila {
    flex-direction: column;
    /* apila los campos verticalmente en móviles */
    gap: 0.5rem;
    /* opcional: un pequeño espacio entre ellos */
  }

  .campo-dni {
    background-color: red;
  }
}
</style>
