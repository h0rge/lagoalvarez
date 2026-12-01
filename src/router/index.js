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


const routes = [
    {path: '/', name: IniCio, component: IniCio},
    {path: '/xestionpacientes',  name: 'XestionPacientes', component: XestionPacientes},
    {path: '/sobrenos', name: SobreNos, component: SobreNos},
    {path: '/avisolegal', name: 'AvisoLegal', component: AvisoLegal},
    {path: '/politica-privacidad', name: 'PoliticaPrivacidad', component: PoliticaPrivacidad},
    {path: '/xestion-doctores', name: 'XestionDoctores', component: XestionDoctores},
    {path: '/xestion-citas', name: 'XestionCitas', component: XestionCitas},
    {path: '/acceso', name: 'Acceso', component: Acceso},
    {path: '/rexistro', name: 'Rexistro', component: Rexistro},
    {path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound},
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router;