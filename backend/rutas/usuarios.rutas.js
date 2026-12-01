import express from "express";
import bycript from "bcrypt";
import Usuario from "../modelos/usuario.modelo.js";

const router = express.Router();

router.post("/registro", async (req, res) => {
    const { dniusu, mailusu, passusu } = req.body;
    if (!dniusu || !mailusu || !passusu) {
        return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }
    try {
        const existeUser = await Usuario.findOne({ dniusu });
        if (existeUser) {
            return res.status(400).json({ message: "El usuario ya existe" });
        }
        const haseadaPassword = await bycript.hash(passusu, 10);
        const nuevoUsuario = new Usuario({ dniusu, mailusu, passusu: haseadaPassword });
        await nuevoUsuario.save();
        res.status(201).json({ message: "Usuario registrado exitosamente" });
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        res.status(500).json({ message: "Error al registrar el usuario", error });
    }
});