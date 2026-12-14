import express from "express";
import fs from "fs";
import cors from "cors"; //evita bloqueos entre servidores
import "dotenv/config"  //para poder usar variables de entorno
/* import {MongoClient} from "mongodb"; //importa módulo de conexion a MongoDB */
import mongoose from "mongoose"; //importa módulo de conexion a MongoDB
import bcrypt from "bcrypt";

import pacientesRutas from './rutas/pacientes.rutas.js';
import doctoresRutas from './rutas/doctores.rutas.js';
import citasRutas from './rutas/citas.rutas.js'
import Usuario from './modelos/Usuario.js'; //importa el modelo de usuario
import authRutas from './rutas/usuarios.rutas.js'; //importa las rutas de usuarios
//importa el modelo de paciente y las funciones de la api de pacientes

//creamos la aplicacion express
const app = express();
app.use(cors());
app.use(express.json()); //para poder recibir json en el body de las peticiones
app.use(`/api/pacientes`, pacientesRutas); //usa las rutas de pacientes
app.use(`/api/doctores`, doctoresRutas);
app.use(`/api/citas`, citasRutas);
app.use(`/api/auth`, authRutas); //usa las rutas de usuarios
// USA EL PUERTO DEFINIDO EN LAS VARIABLES DE ENTORNO, SI NO COGE 3000
const PORT = process.env.PORT || 3000;

//URL conexion con MongoDB

const MONGO_URI = process.env.MONGO_URI;

//NO CREAMOS EL CLIENTE MONGODB O LA CADENA DE CONEXION, usamos mongoose para conectarnos a la base de datos
/* const client = new MongoClient(MONGO_URI); */

//ruta de la api para obtener provincias y municipios
app.get('/api/municipios', (req, res) => {
    console.log("peticion recibida");

    // Leer el fichero JSON
    const datos = fs.readFileSync("./backend/data/municipios.json", "utf8");

    const datosJson = JSON.parse(datos);

    res.json(datosJson);

});

app.get('/api/especialidades', (req, res) => {
    console.log("peticion recibida");

    // Leer el fichero JSON
    const datos = fs.readFileSync("./backend/data/especialidades.json", "utf8");

    // Convertimos el texto JSON en un objeto JavaSctipt
    const datosJson = JSON.parse(datos);

    //Enviamos los datos como respuesta al cliente
    res.json(datosJson);

});

async function creaAdmin() {
    const existeAdmin = await Usuario.findOne({rol: "admin" });
    if (!existeAdmin) {
        const passHash = await bcrypt.hash("admin123", 10);
        await Usuario.create({
            dniusu: "99999999R",
            mailusu: "admin@sanidadteis.com",
            passusu: passHash,
            lopdusu: true,
            rol: "admin"
        });
        console.log("Admin default creado");
    }
    
}

//Ponemos el servidor a escuchar en el puerto 3000

async function iniciaServer() {
    try {
        //conectamos con la base de datos
        // await client.connect(); SI QUISIESEMOS USAR MONGODB
        await mongoose.connect(MONGO_URI);
        console.log("Conectado a MongoDB");
        //Crea el admin después de conectarse a MongoDB
        await creaAdmin();
        //iniciamos el servidor
        app.listen(PORT, () => {
            console.log(`Servidor iniciado en el http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Error al conectar con MongoDB:", error);
    }
}

iniciaServer();

