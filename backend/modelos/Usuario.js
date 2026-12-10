import mongoose from "mongoose"

const UsuarioSchema = new mongoose.Schema(
    {
    dniusu: { type: String, required: true, },
    mailusu: { type: String, required: true, },
    passusu: { type: String, required: true, default: "" },
    rol: {
        type: String,
        enum: ["", "admin", "doctor", "paciente"],
        default: ""
    },
    lopdusu: { type: Boolean, required: true}
    },
    {
        collection: "usuarios"
    }
)

export default mongoose.model("Usuario", UsuarioSchema);