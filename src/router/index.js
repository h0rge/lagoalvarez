import { createRouter, createWebHistory } from "vue-router";

import IniCio from '../components/IniCio.vue';
import XestionPacientes from '../components/XestionPacientes.vue';
import SobreNos from '../components/SobreNos.vue';
import NotFound from '../components/NotFound.vue';
import PoliticaPrivacidad from "../components/PoliticaPrivacidad.vue";
import XestionDoctores from "../components/XestionDoctores.vue";
import XestionCitas from "../components/XestionCitas.vue";
import AvisoLegal from '../components/AvisoLegal.vue';
import Acceso from '../components/Acceso.vue';
import Rexistro from '../components/Rexistro.vue';
import { useauthStore } from "../store/authStore.js";


const routes = [
    {path: '/', name: IniCio, component: IniCio},
    {path: '/xestionpacientes',  name: 'XestionPacientes', component: XestionPacientes, meta: { roles: ["admin", "paciente"] }},
    {path: '/sobrenos', name: SobreNos, component: SobreNos},
    {path: '/avisolegal', name: 'AvisoLegal', component: AvisoLegal},
    {path: '/politica-privacidad', name: 'PoliticaPrivacidad', component: PoliticaPrivacidad},
    {path: '/xestion-doctores', name: 'XestionDoctores', component: XestionDoctores, meta: { roles: ["admin", "doctor"] }},
    {path: '/xestion-citas', name: 'XestionCitas', component: XestionCitas, meta: { roles: ["admin", "doctor"] }},
    {path: '/acceso', name: 'Acceso', component: Acceso},
    {path: '/rexistro', name: 'Rexistro', component: Rexistro},
    {path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound},
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to) => {
    const authStore = useauthStore();
    if (!to.meta.roles) return true;
    if (!authStore.estaAutenticado) return {name: "Acceso" };
    if (to.meta.roles.includes(authStore.rol)) return true;
    if (authStore.esDoctor) return { name: "XestionDoctores" };
    if (authStore.esPaciente) return { name: "XestionPacientes" };
    return { name: "Inicio" };
})

export default router;