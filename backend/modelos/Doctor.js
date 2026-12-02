import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema(
    {
        //_iddoc: { type: String, required: true, unique: true },
        nomedoc: { type: String, required: true },
        apeldoc: { type: String, required: true },
        coledoc: { type: String, required: true },
        maildoc: { type: String, required: true },
        movildoc: { type: String, required: false },
        espedoc: { type: String, required: true },
        loddoc: { type: Boolean, required: true },
        rol: { type: String, default: "doctor" }
    },

    {
        collection:"doctores"
    }
);

export default mongoose.model("Doctor", DoctorSchema);