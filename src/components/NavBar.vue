<template>
  <nav class="navbar">
    <div class="logo">XestiónApp</div>

    <!-- NUEVO -->
    <button class="hamburger" @click="isOpen = !isOpen">☰</button>

    <!-- MODIFICADO -->
    <ul :class="['menu', { open: isOpen }]">
      <li><RouterLink to="/">Inicio</RouterLink></li>
      <li><RouterLink to="/xestionpacientes">Pacientes</RouterLink></li>
      <li><RouterLink to="/xestion-doctores">Doctores</RouterLink></li>
      <li><RouterLink to="/xestion-citas">Citas</RouterLink></li>
      <li><RouterLink to="/sobrenos">Sobre nós</RouterLink></li>
      <li>
        <details name="Acceso">
          <summary>Identifícate</summary>
          <ul class="lista-acceso-opciones">
            <li>
              <RouterLink to="/acceso" v-if="authStore.estaAutenticado" @click="cerrarSesion()" style="color: white;">Log Out</RouterLink>
            </li>
            <div v-if="!authStore.estaAutenticado">
              <li>
                <RouterLink to="/acceso" style="color: white;">Acceso</RouterLink>
              </li>
              <li>
                <RouterLink to="/rexistro" style="color: white;">Registrarse</RouterLink>
              </li>
            </div>
          </ul>
        </details>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { ref } from "vue" // será boolean
const isOpen = ref(false) // actívase cuando fago click
import { useauthStore } from '../store/authStore';
import { alertaInfo } from "../utils/alertas";

const authStore = useauthStore();
function cerrarSesion() {
  authStore.logout()
  sessionStorage.clear()
  isOpen.value = false
  console.log("Sesión pechada")
  alertaInfo("Sesión pechada con éxito!")
}
</script>

<style scoped>
details > summary {
  font-weight: bold;
  font-size: 1rem;
  color: white;
  cursor: pointer;
  list-style: none;
}
details > ul {
  list-style: none;
  padding: 0;
  margin: 0;
}



.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #1b6534;
  color: white;
}

.logo {
  font-weight: bold;
  font-size: 1rem;
}

.menu {
  display: flex;
  gap: 0.8rem;
  list-style: none;
}

.menu a {
  color: white;
  text-decoration: none;
  font-weight: 500;
}

.menu a.router-link-active {
  border-bottom: 0.2rem solid #ffe66d;
}

.lista-acceso-opciones {
  position: absolute;
  top: calc(100%);
  right: 0px;
  background-color: #1b6534;
  border-radius: 0px 0px 9px 9px;
  padding: 0px 19px 15px 19px;
}

/* NUEVO */
.hamburger {
  display: none;
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
}

/* NUEVO (responsive) */
@media (max-width: 768px) {
  .hamburger {
    display: block;
  }

  .menu {
    display: none;
    position: absolute;
    top: 50px;
    right: 0;
    flex-direction: column;
    background: #1b6534;
    padding: 1rem;
  }

  .menu.open {
    display: flex;
  }
}


</style>
