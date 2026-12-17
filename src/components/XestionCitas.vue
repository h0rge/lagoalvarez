<template>
    <div class="xestion-cita">
        <h4 class="h4">📅Xestión de citas</h4>
        <form @submit.prevent="guardarCita">
            <div class="fila">
                <div class="campo campo-id">
                    <label>ID cita:</label>
                    <div class="campo-botones">
                    <input v-model="novaCita._id" readonly
                        type="text" class="inputdisabled" required style="text-align: center;"/>
                                <button type="button" @click="limpiarFormcita">✨</button>
                                <button type="button" @click="buscarDoctor">🔍</button>
                            </div>
                    </div>
                <div class="campo campo-dnipac">
                    <label>DNI do Paciente:</label>
                    <input v-model="novaCita.pacienteDNI" readonly
                        type="text" 
                        v-on:input="novaCita.pacienteDNI = novaCita.pacienteDNI.toUpperCase()"
                        required />
                </div>
                <div class="campo campo-doc">
                    <label>Doctor:</label>
                    <input v-model="doctorStore.apellido"
                        readonly    
                        type="text"
                        required/>
                </div>
                <div class="campo campo-doc">
                    <label>Id Doctor:</label>
                    <input v-model="novaCita.doctorId" 
                    type="text"
                    required
                    readonly/>
                </div>
            </div>
            <div class="fila">
                <div class="campo campo-fecha">
                    <label>Data da cita:</label>
                    <input  
                        v-model="novaCita.fecha"
                        type="date" 
                        required />
                </div>

                <div class="campo campo-hora">
                    <label>Hora:</label>
                    <input 
                    v-model="novaCita.hora" 
                    type="time" 
                    required />
                </div>
                
                <div class="campo campo-motivo">
                    <label for="motivoCita">Motivo da cita</label>
                    <input 
                        v-model="novaCita.motivo"
                        type="text" 
                        id="motivoCita" 
                        required>
                </div>

                
            </div>
            <div class="fila">
                <div class="campo campo-tarifa">
                    <label for="tarifaCita">Tarifa</label>
                    <input 
                        v-model="novaCita.tarifa"
                        type="number" 
                        name="" 
                        id="tarifaCita">
                </div>
                <div class="campo">
                    <label for="estado">Estado</label>
                    <select 
                        v-model="novaCita.estado"
                        name="estado" 
                        id="estado">
                        <option value="Pendente">Pendente</option>
                        <option value="Confirmada">Confirmada</option>
                        <option value="Cancealada">Cancelada</option>
                    </select>
                </div>
            </div>
            <div class="fila fila-observacions">
                <div class="campo campo-diagnostico">
                    <label for="diagnostico">Diagnóstico</label>
                    <textarea v-model="novaCita.diagnostico" id="diagnostico" rows="3">
                </textarea>
                </div>
                <div class="campo campo-tratamiento">
                    <label for="tratamiento">Tratamiento</label>
                    <textarea v-model="novaCita.tratamiento" id="tratamiento"  rows="3">
                </textarea>
                </div>
            </div>
            <div class="fila fila-centrada">
                <button
                    type="submit"
                    class="btn-guardar"
                    :disabled="novaCita.fecha === '' ||
                    novaCita.pacienteDNI === '' ||
                    novaCita.doctorId === '' ||
                    novaCita.hora === '' ||
                    novaCita.estado === ''">
                    Gardar
                </button>
                <button
                    type="button"
                    @click="generarPDFCita"
                    :disabled="doctores.length === 0">🖨️
                </button>
            </div>
        </form>
        <!--A: Se verá este comentario?-->
        <!--B: No, no se verá-->
        <div class="h4 fila fila-separada">
        <div class="campo" >
            <h4 class="listacitas">
                <span>📋 Listaxe de Citas Paciente: {{ pacienteStore.apelpac }}</span>
            </h4>
        </div>
        <div class="campo-horizontal">
            <label for="listar-todas">Listar todas</label>
            <input type="checkbox" v-model="listandoTodas" @change="listarTodas" id="listar-todas">
        </div>
        </div>
        <table v-if="(novaCita.pacienteDNI || listandoTodas) && citas.length > 0">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>DNI do Paciente</th>
                    <th>Doctor</th>
                    <th>Hora</th>
                    <th>Motivo da Cita</th>
                    <th>Tarifa</th>
                    <th>Estado</th>
                    <th>Accións</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(c, index) in citas" :key="index">
                    <td style="text-align: center;">{{ index + 1 }}</td>
                    <td style="text-align: center;">{{ c.fecha }}</td>
                    <td>{{ c.pacienteDNI }}</td>
                    <td>
                        <p style="text-align: center; font-weight: bold;">{{ buscarNombreDoctor(c) }}</p>
                        <p style="font-size: smaller;">{{ c.doctorId }}</p>
                    </td>
                    <td>{{ c.hora }}</td>
                    <td>{{ c.motivo }}</td>
                    <td>{{ c.tarifa }}</td>
                    <td>{{ c.estado }}</td>
                    <td style="text-align: center;">
                        <button title="Editar" @click="editarCita(index)">
                            ✏️
                        </button>
                        <button title="Eliminar" @click="eliminarCita(index)">
                            🗑️
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
        <p v-else>Non hai paciente seleccionado.</p>
    </div>
</template>

<script setup>
//Zona de Declaracións
  import { ref, reactive, onMounted } from "vue";
  import { usepacienteStore } from "../store/pacienteStore.js"
  import { usedoctorStore } from "../store/doctorStore.js"
  import { saveCita, getCitas, getAllCitas, modifyCita, deleteCita } from "../api/citas.js";
  import { getDoctores } from "../api/doctores.js";
  import { alertaConfirmacion, alertaExito } from "../utils/alertas.js";
  import { jsPDF } from 'jspdf'
  import { autoTable } from 'jspdf-autotable'
import { getPacientes } from "../api/pacientes.js";


const citas = ref([])  //almacena la lista de doctores e os seus cambios
const doctores = ref([])
const pacientes = ref([])
const editando = ref(false)
const listandoTodas = ref(false)

const pacienteStore = usepacienteStore();
const doctorStore = usedoctorStore();


const novaCita = reactive({
    pacienteDNI: '',
    doctorId: '',
    fecha: '',
    hora: '',
    motivo: '',
    tarifa: '',
    diagnostico: '',
    tratamiento: '',
    estado: 'Pendente'
});

const generarPDFCita = () => {
  const cita = new jsPDF();

  //Título
  cita.setFontSize(18);
  

  //Fecha de generación
  cita.setFontSize(10);
  

  //Tabla
    autoTable(cita, {
        startY: 35,
        head: [[
            "DNI do Paciente", "Fecha", "Hora",  "Nome Doctor", "Especialidad", "Motivo da Cita"
        ]],
        body: [[
            novaCita.pacienteDNI,
            novaCita.fecha,
            novaCita.hora,
            buscarNombreDoctor(novaCita),
            buscarEspeDoc(novaCita),
            novaCita.motivo
        ]],
        styles: {
            fontSize: 9,
            cellPadding: 3
        },
        headStyles: {
            fillColor: [30, 201, 164]
        }
    });

    cita.save(`cita_${buscarApelPac(novaCita)}.pdf`);
}

/// Zona de ciclo de vida

onMounted(async () => {
    novaCita.pacienteDNI = pacienteStore.dnipac || '';
    novaCita.doctorId = doctorStore.id || '';
    await buscarPaciente();
    doctores.value = await getDoctores();
    pacientes.value = await getPacientes();
  });

// Zona de métodos ou funcións

const limpiarFormcita = () => {
    delete novaCita._id;
    Object.assign(novaCita, {
      fecha: '',
      pacienteDNI: '',
      doctorId: '',
      hora: '',
      motivo: '',
      tarifa: '',
      diagnostico: '',
      tratamiento: '',
      estado: 'Pendente'
    });
    pacienteStore.limpiarPaciente();
    doctorStore.limpiarDoctor();
    editando.value = false;
  };

  const limpiarCasiTodo = () => {
    delete novaCita._id;
    Object.assign(novaCita, {
      fecha: '',
      hora: '',
      motivo: '',
      tarifa: '',
      estado: 'Pendente',
      diagnostico: '',
      tratamiento: '',
    });
    // pacienteStore.limpiarPaciente();
    // doctorStore.limpiarDoctor();
    editando.value = false;
  }
//CRUD
//Read

async function listarTodas() {
    console.log("por lo menos la funcion se llama");
    
    try {
        if (listandoTodas.value) {
            citas.value = await getAllCitas()
            doctores.value = await getDoctores()
            console.log('se cambio el valor')
        }
        if (!listandoTodas.value) {
            await buscarPaciente()
        }
        console.log(`Listando todas: ${listandoTodas.value}`)
    } catch (error) {
      citas.value = [];
      console.error('Error ao recuperar todas as citas ', error);
      alertaError('Error al recuperar todas las citas');
    }
}

async function buscarPaciente() {
    const dni = novaCita.pacienteDNI.trim().toUpperCase();
    if (!dni) {
      citas.value = [];
      return;
    }

    try {
      citas.value = await getCitas(dni);
    } catch (error) {
      citas.value = [];
      console.error('Error ao recuperar as citas do paciente:', error);
      alertaError('Error al recuperar las citas del paciente');
    }
  }

function buscarNombreDoctor(cita) {
    const citaPaciente = citas.value.find(item => item.pacienteDNI === novaCita.pacienteDNI && item._id === cita._id);
    const doctor = doctores.value.find(item => String(item._id) === String(cita.doctorId)
    );
    return doctor?.apeldoc || '';
  }

function buscarEspeDoc(cita) {
    const citaPaciente = citas.value.find(item => item.pacienteDNI === novaCita.pacienteDNI && item._id === cita._id);
    const doctor = doctores.value.find(item => String(item._id) === String(cita.doctorId));
    return doctor?.espedoc || '';
}

function buscarApelPac(cita) {

    const citaPaciente = citas.value.find(item => item.pacienteDNI === novaCita.pacienteDNI && item._id === cita._id);
    const paciente = pacientes.value.find(item => String(item.dnipac) === String(cita.pacienteDNI));
    console.log(paciente.apelpac)
    return paciente?.apelpac || '';
}

//Create
async function guardarCita() {
    try {
        const novasCitas = {
            ...novaCita
        };
        if (editando.value) {
                const citaModificada = await modifyCita(novasCitas._id, novasCitas);
                const index = citas.value.findIndex((cita) => cita._id === citaModificada._id);

                if (index !== -1) {
                    citas.value[index] = citaModificada;
                    alertaExito("Cita modificada")
                }
        } else {
            
            const citaGuardada = await saveCita(novasCitas);
            citas.value.push(citaGuardada);
            console.log("Cita gardada con éxito");
            alertaExito("Cita gardada")
        }
        limpiarCasiTodo();
        await buscarPaciente();
        editando.value = false;
        
    } catch (error) {
        console.error('Error ao gardar cita: ', error);
    }
}
//Read
async function buscarDoctor() {
    try {
        const especialidad = novoDoctor.espedoc.trim();

        if(!especialidad) {
            console.log("Selecciona unha especialidade");
            return;
        }

        const todosDoctores = await getDoctores();
        doctores.value = todosDoctores.filter(doctor => doctor.espedoc === especialidad)
    } catch (error) {
        if (error.response?.status === 404) {
            console.log("Doctor no encontrado");
        } else {
            console.error("Error: ", error)
        }
    }
}


//Update
async function editarCita(index) {
  const cita = citas.value[index];   //carga os datos da cita elixida no formulario
  
  Object.assign(novaCita, {
    ...cita
  });  // carga os datos da cita no formulario recorda v-model do formulario é novaCita

  const doctor = doctores.value.find(
    item => String(item._id) === String(cita.doctorId)
  )

  if (doctor) {
    doctorStore.seleccionarDoctor(doctor);
  } else {
    doctorStore.limpiarDoctor();
  }

  editando.value = true;
  
}

//Delete
async function eliminarCita(index) {
    try {
        const confirmacion = alertaConfirmacion("Eliminar la cita?")
        if (!(await confirmacion).isConfirmed) {
            return
        }
        await deleteCita(citas.value[index]._id)
        limpiarCasiTodo()//
        await buscarPaciente();
        console.log("Cita eliminada correctamente");
        if (listarTodas) {
            await listarTodas();
            getAllCitas()
        }
        getCitas();
    } catch (error) {
        console.error("Erro ao eliminar a cita ", error);
    }
    citas.value.splice(index, 1);
}

// Funciones auxiliares

</script>


<style scoped>
.error {
    color: red;
    font-size: 0.9rem;
    margin-top: 0.2rem;
}

.xestion-cita {
  width: 100%;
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
}

form {
  display: flex;
  align-self: center;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.fila {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    width: 100%;
}

.campo {
  display: flex;
  flex-direction: column;
  justify-self: center;
  gap: 0.4rem;
  flex: 1 1;
  min-width: 0;
}

.campo-botones {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 0.25rem;  
}

.campo label {
  font-weight: 500;
  font: bold;
  text-align: start;
}

.campo input:not([type="checkbox"]):not([type="radio"]),
.campo select,
.campo textarea {
    width: 100%;
    min-width: 0;
    min-height: 2.5rem;
    padding: 0.5rem;
    box-sizing: border-box;
    border-radius: 10px;
    font: inherit;
}

.campo-horizontal {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  padding-right: 0.9rem;
  align-items: center;
  gap: 0.4rem;
  flex: 1 1;
  min-width: 0;
}

.fila > .error-message {
    flex: 1 1 100%;
    margin: 0;
}

.fila > button:not(.btn-guardar) {
    min-height: 2.5rem;
    align-self: flex-end;
}

.fila-separada {
    justify-content: space-evenly
}

.fila-centrada {
  justify-content: center;
}

.fila-derecha {
  justify-content: start;
}

.fila-izda {
  justify-content: end;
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
}

.campo input[readonly] {
    background-color: rgb(224, 224, 224);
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

.listacitas {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    width: 100%;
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

.h4 {
    text-align: center;
    margin-bottom: 1rem;
    font-weight: 600;
    background-color: #07c751;
    color: white;
    align-items: center;
}

.listacitas{
    padding-left: 0.9rem;

}

@media (max-width: 768px) {
    .xestion-cita {
        padding: 1rem;
    }

    .fila {
        flex-direction: column;
        gap: 0.5rem;
        align-items: stretch;
    }

    .campo,
    .fila > button:not(.btn-guardar) {
        width: 100%;
    }
}
</style>