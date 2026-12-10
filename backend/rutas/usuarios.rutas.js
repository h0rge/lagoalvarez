
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";   //npm install jsonwebtoken
import Usuario from "../modelos/Usuario.js";
import Doctor from "../modelos/Doctor.js";
import Paciente from "../modelos/Paciente.js";

// Creamos un enrutador de Express para gestionar las rutas de autenticación.
const router = express.Router();

// Definimos la clave secreta que se utilizará para firmar los tokens JWT.
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET no está definida en el archivo .env");
}

// REGISTRO DE USUARIOS

// Definimos una ruta POST para registrar nuevos usuarios.
router.post("/registro", async (req, res) => {

// Obtenemos los datos enviados desde el formulario o el cliente. DNI a mayúsculas y se eliminan los espacios
  const dniusu = req.body.dniusu?.trim().toUpperCase();

// El correo electrónico se convierte a minúsculas para evitar duplicados

const mailusu = req.body.mailusu?.trim().toLowerCase();

// Obtenemos la contraseña introducida por el usuario.
const passusu = req.body.passusu;


// El usuario debe indicar DNI, correo electrónico y contraseña.
  if (!dniusu || !mailusu || !passusu ) {
    return res.status(400).json({
      message: "Debe indicar el DNI, el correo electrónico y la contraseña o aceptar la política de privacidad",
    });
  }

  try {

    const [existeDni, existeEmail] = await Promise.all([
      Usuario.exists({ dniusu }),
      Usuario.exists({ mailusu }),
    ]);

    if (existeDni || existeEmail) {
      const camposDuplicados = [
        existeDni && "DNI",
        existeEmail && "correo electrónico",
      ].filter(Boolean);

      return res.status(409).json({
        message: `Ya existe un usuario registrado con ese ${camposDuplicados.join(" y ")}`,
      });
    }

    // Una Promise es un objeto que representa un resultado futuro 
    // y un await es la instrucción que pausa el código hasta que ese resultado esté listo
    // para su entrega o uso.
    // ambos conceptos se usan para manejar operaciones asíncronas, como consultas a la base de datos
    // sin bloquear el flujo del programa.
    // Aquí usamos Promise.all para ejecutar dos consultas a la base de datos en paralelo:
    // - Doctor.exists({ maildoc: mailusu }) verifica si ya existe un doctor con ese correo.
    // - Paciente.exists({ dnipac: dniusu }) verifica si ya existe un paciente con ese DNI.
    // Es como un ticket de comida de restaurante: puedes pedir varios platos a la vez 
    // y esperar a que todos estén listos antes de comer.

    const [doctor, paciente] = await Promise.all([
      mailusu ? Doctor.exists({ maildoc: mailusu }) : null,
      dniusu ? Paciente.exists({ dnipac: dniusu }) : null,
    ]);
    // Determinamos el rol del usuario según los registros existentes en las colecciones de doctores y pacientes.
    const rol = doctor ? "doctor" : paciente ? "paciente" : "";

    // Encriptamos (hasheamos) la contraseña utilizando bcrypt.El número 10 indica el coste del proceso de generación del hash.
    // Así evitamos guardar las contraseñas en texto plano en la base de datos.
    const haseadaPassword = await bcrypt.hash(passusu, 10);

    // Creamos un nuevo objeto Usuario con los datos recibidos, la contraseña protegida mediante hash y el rol asignado.
    const nuevoUsuario = new Usuario({
      dniusu,
      mailusu,
      passusu: haseadaPassword,
      lopdusu: true, // Asumimos que el usuario acepta la política de privacidad al registrarse.
      rol,
    });

    // Guardamos el nuevo usuario en la base de datos MongoDB.
    await nuevoUsuario.save();

    // Si el registro se realiza correctamente, devolvemos 201 (recurso creado) y un mensaje de confirmación.
    // También devolvemos el rol que se ha asignado al usuario.
    return res.status(201).json({
      message: "Usuario registrado con éxito",
      rol,
    });

  } catch (error) {
    if (error?.code === 11000) {
      const campoDuplicado = error.keyPattern?.dniusu
        ? "DNI"
        : error.keyPattern?.mailusu
          ? "correo electrónico"
          : null;

      return res.status(409).json({
        message: campoDuplicado
          ? `Ya existe un usuario registrado con ese ${campoDuplicado}`
          : "El DNI o el correo electrónico ya están registrados",
      });
    }

    // mostramos el error en la consola del servidor.
    console.error("Error al registrar el usuario:", error);

    // Devolvemos un error 500, que indica un problema interno del servidor.
    return res.status(500).json({
      message: "Error al registrar el usuario"
    });
  }
});

// =================================================================================================

// INICIO DE SESIÓN

// Definimos una ruta POST para permitir que los usuarios inicien sesión.
// Se puede acceder utilizando el DNI o el correo electrónico.
router.post("/login", async (req, res) => {

  // Obtenemos el identificador del usuario. Se aceptan dos posibles nombres de campo:
  // dniusu, mailusu  Si no se recibe ninguno, se utiliza una cadena vacía.
  const identificador = (
  req.body.usuario ||
  req.body.dniusu?.toUpperCase() ||
  req.body.mailusu ||
  ""
).trim();


  // Obtenemos la contraseña. // Se aceptan los campos passusu o password.
  const passusu = req.body.passusu || req.body.password || "";

  // Comprobamos que se hayan introducido tanto el identificador como la contraseña.
  if (!identificador || !passusu) {
    return res.status(400).json({
      message: "Debe indicar usuario (DNI o correo) y contraseña",
    });
  }

  try {

    // El correo identifica una cuenta; un DNI puede corresponder a varios perfiles.
    const esCorreo = identificador.includes("@");
    const cuentas = await Usuario.find(
      esCorreo
        ? { mailusu: identificador.toLowerCase() }
        : { dniusu: identificador.toUpperCase() }
    );

    const cuentasValidas = [];
    for (const cuenta of cuentas) {
      if (await bcrypt.compare(passusu, cuenta.passusu)) {
        cuentasValidas.push(cuenta);
      }
    }

    if (!esCorreo && cuentasValidas.length > 1) {
      return res.status(409).json({
        message: "Hay varios perfiles con ese DNI y contraseña. Inicie sesión con el correo electrónico.",
      });
    }

    // Si ninguna cuenta coincide con el identificador y la contraseña, se rechaza el acceso.
    const usuario = cuentasValidas[0];
    if (!usuario) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    let rol = usuario.rol;
    if (esCorreo && await Doctor.exists({ maildoc: identificador.toLowerCase() })) {
      rol = "doctor";
    } else if (!esCorreo && await Paciente.exists({ dnipac: identificador.toUpperCase() })) {
      rol = "paciente";
    }

    // Si las credenciales son correctas, generamos un token JWT.
    // Este token contiene información del usuario:
    // - id: identificador del usuario en MongoDB.
    // - dniusu: DNI del usuario.
    // - mailusu: correo electrónico.
    // - rol: tipo de usuario (doctor o paciente).
    //
    // El token se firma utilizando la clave secreta JWT_SECRET
    // y tendrá una duración de 8 horas.
    const token = jwt.sign(
      {
        id: usuario._id,
        dniusu: usuario.dniusu,
        mailusu: usuario.mailusu,
        rol,
      },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Si el inicio de sesión es correcto, devolvemos:
    // - Un mensaje de confirmación.
    // - El token JWT generado.
    // - El DNI del usuario.
    // - El correo electrónico.
    // - El rol asignado.
    //
    // El cliente podrá utilizar el token para identificarse
    // en futuras peticiones a rutas protegidas.
    return res.json({
      message: "Inicio de sesión correcto",
      token,
      dniusu: usuario.dniusu,
      mailusu: usuario.mailusu,
      rol,
    });

  } catch (error) {

    // Capturamos cualquier error producido durante el inicio de sesión
    // y lo mostramos en la consola del servidor.
    console.error("Error al iniciar sesión:", error);

    // Devolvemos un error 500 si se produce un fallo interno.
    return res.status(500).json({
      message: "Error al iniciar sesión"
    });
  }
});

// Exportamos el enrutador para poder utilizar estas rutas
// desde el archivo principal de la aplicación Express (por ejemplo, app.js).
export default router;
