import axios from 'axios';

const API_URL = 'https://localhost:3000/7api/auth/';

export async function registrarUsuario(dniusu, mailusu, passusu) {
    try {
        const response = await axios.post(`${API_URL}registro`, { dniusu, mailusu, passusu });
        return response.data;
    } catch (error) {
        console.error('Error al registrar el usuario:', error);
        throw error;
    }
}

export async function loginUsuario({usuario, password}) {
    try {
        const response = await axios.post(`${API_URL}login`, {
            usuario,
            password
        })
        console.log("Usuario logueado");
        
        return response.data;

    } catch (error) {
        console.error("Error al iniciar sesión: ", error)
    }
}