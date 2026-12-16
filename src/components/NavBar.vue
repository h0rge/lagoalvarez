<template>
  <nav class="navbar">
    <div class="logo">XestiónApp</div>

    <!-- NUEVO -->
    <button class="hamburger" @click="isOpen = !isOpen">☰</button>

    <!-- MODIFICADO -->
    <ul :class="['menu', { open: isOpen }]">
      <div :class="['menu2']" v-if="!authStore.estaAutenticado">
        <li><RouterLink to="/">Inicio</RouterLink></li>
        <li><RouterLink to="/sobrenos">Sobre nós</RouterLink></li>
        <li>
          <button type="button" class="text-white hover:text-[#ffe66d] transition-colors py-1 px-7  cursor-pointer" style="background: none; border: none;"
            title="Menú de usuario" aria-label="Menú de usuario" @click="mostrarMenu = !mostrarMenu">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
          </button>
          <ul v-if="mostrarMenu" class="lista-acceso-opciones">
            <li>
              <RouterLink to="/acceso" style="color: white;">Acceso</RouterLink>
            </li>
            <li>
              <RouterLink to="/rexistro" style="color: white;">Registrarse</RouterLink>
            </li>
          </ul>
        </li>
      </div>
      <div :class="['menu2']" v-if="authStore.esAdmin">
        <li><RouterLink to="/">Inicio</RouterLink></li>
        <li><RouterLink to="/xestionpacientes">Pacientes</RouterLink></li>
        <li><RouterLink to="/xestion-doctores">Doctores</RouterLink></li>
        <li><RouterLink to="/xestion-citas">Citas</RouterLink></li>
        <li><RouterLink to="/sobrenos">Sobre nós</RouterLink></li>
        <li>
          <RouterLink to="/acceso" @click="cerrarSesion()" style="color: white;">Log Out</RouterLink>
        </li>
      </div>
      <div :class="['menu2']" v-if="authStore.esPaciente">
        <li><RouterLink to="/">Inicio</RouterLink></li>
        <li><RouterLink to="/xestionpacientes">Pacientes</RouterLink></li>
        <li><RouterLink to="/sobrenos">Sobre nós</RouterLink></li>
        <li>
          <RouterLink to="/acceso" @click="cerrarSesion()" style="color: white;">Log Out</RouterLink>
        </li>
      </div>
      <div :class="['menu2']" v-if="authStore.esDoctor">
        <li><RouterLink to="/">Inicio</RouterLink></li>
        <li><RouterLink to="/xestiondoctores">Doctores</RouterLink></li>
        <li><RouterLink to="/sobrenos">Sobre nós</RouterLink></li>
        <li>
          <RouterLink to="/acceso" @click="cerrarSesion()" style="color: white;">Log Out</RouterLink>
        </li>
      </div>
    </ul>
  </nav>
</template>

<script setup>
import { ref } from "vue" // será boolean
const isOpen = ref(false) // actívase cuando fago click
import { useauthStore } from '../store/authStore';
import { alertaInfo } from "../utils/alertas";
let mostrarMenu = ref(false)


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

.menu2 {
  display: flex;
  gap: 0.8rem;
  list-style: none;
  align-items: center;
}

.menu2 a {
  color: white;
  text-decoration: none;
  font-weight: 500;
}

.menu2 a.router-link-active {
  border-bottom: 0.2rem solid #ffe66d;
}

.lista-acceso-opciones {
  position: absolute;
  top: calc(100%);
  right: 0px;
  background-color: #1b6534;
  border-radius: 0px 0px 0px 30px;
  padding: 0px 14px 15px 15px;
  list-style: none;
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
  }
  
  .menu2 {
    top: 50px;
    right: 0;
    flex-direction: column;
    background: #1b6534;
    padding: 1rem;
    border-radius: 0px 0px 0px 0px;
  }

  .menu.open {
    display: flex;
  }
}


</style>
