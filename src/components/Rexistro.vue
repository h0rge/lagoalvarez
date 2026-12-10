<template>
  <div class="acceso">
    <h4>
      <span>Rexistro de usuarios</span>
    </h4>
    <form @submit.prevent="registrarse">
      <div class="fila">
        <p>Introduce os teus datos para rexistrarte</p>
      </div>
      <div class="fila">
        <div class="campo campo-dni">
          <input v-model="correo"
            type="email" placeholder="Introduce o teu correo electrónico" required style=""
            />
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-dni">
          <input v-model="dni"
            type="text" placeholder="Introduce o teu usuario" required style=""
            @input="dni = dni.toUpperCase() ; dniValido(dni);"/>
            <br>
          <p v-if="!dniValido(dni) && dni!==''" style="color: red;">Introduce un dni válido  </p>
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-contrasinal">
          <input v-model="contrasinal" type="password" required placeholder="Introduce o teu contrasinal"/>
        </div>
      </div>
      <div class="fila">
        <div class="campo campo-contrasinal">
          <input v-model="repetirContrasinal" type="password" required placeholder="Repetir contrasinal"/>
        </div>
      </div>
      <div class="fila">
        <div class="campo-condicions">
          <label>
            <input v-model="aceptaCondiciones" type="checkbox" /> Aceptar a
            <a :href="$router.resolve({ name: 'PoliticaPrivacidad' }).href" target="_blank" rel="noopener noreferrer">
              Política de privacidade e confidencialidade
            </a>
          </label>
        </div>
        <button type="submit" class="btn" :disabled="!dniValido(dni)|| !aceptaCondiciones">
          Lembrar Sesión
        </button>
        <div>
          <p>Xa tiñas conta? <a href="acceso">Iniciar sesión</a></p>
        </div>
      </div>
    </form>
    
  </div>
</template>

<script setup>
/// Zona de declaracións
import { ref } from 'vue';
import { useRouter } from 'vue-router'
import { registrarUsuario } from '../api/auth'
import { alertaExito, alertaError } from '../utils/alertas'
let usuario = ref('');

const router = useRouter()
const dni = ref('')
const correo = ref('')
const contrasinal = ref('')
const repetirContrasinal = ref('')
const aceptaCondiciones = ref(false)
const showPasswords = ref(false)
const cargando = ref(false)
const mensaje = ref('')
const error = ref(false)


function validarContrasinal(contrasinal) {
  return contrasinal.length >= 6
}


function dniValido(dniusu) {
  
  return validarDni(dniusu) && validarDni2(dniusu)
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

async function registrarse() {
  mensaje.value = ''
  error.value = false

  if (!dniValido(dni.value)) {
    error.value = true
    mensaje.value = 'El DNI/NIE no es válido.'
    return
  }
  
  if (!validarContrasinal(contrasinal.value)) {
    error.value = true
    mensaje.value = 'La contraseña debe tener al menos seis caracteres.'
    return
  }
  if (contrasinal.value !== repetirContrasinal.value) {
    error.value = true
    mensaje.value = 'Las contraseñas no coinciden.'
    return
  }
  if (!aceptaCondiciones.value) {
    error.value = true
    mensaje.value = 'Debes aceptar la política de privacidad y confidencialidad.'
    return
  }

  cargando.value = true
  try {
    const respuesta = await registrarUsuario(
      dni.value.trim().toUpperCase(),
      correo.value.trim(),
      contrasinal.value
    )
    await alertaExito(respuesta.message || 'Usuario registrado con éxito')
    await router.push('/acceso')
  } catch (err) {
    error.value = true
    mensaje.value =
      err.response?.data?.message ||
      err.message ||
      'No se pudo registrar el usuario.'
    await alertaError(mensaje.value)
  } finally {
    cargando.value = false
  }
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
