import { Router } from "express";
import { createnotes, getnotes, getnotesbysubjectid,getnotesbyid } from "../../controller/NotesController/notes.controller";
import { adminAuthValidation } from "../../middleware/authValidation";
const notesrouter = Router()

notesrouter.post("/create",adminAuthValidation,createnotes)
notesrouter.get("/",getnotes)
notesrouter.get("/:subjectId",getnotesbysubjectid)
notesrouter.get("/getone/:notes_id",getnotesbyid)



export default notesrouter