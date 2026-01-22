import { Router } from "express";
import { createpyq, getpyq,createmanypyq, getPyqById, getallpyq } from "../../controller/PyqController/pyq.controller";
import { adminAuthValidation } from "../../middleware/authValidation";
const pyqrouter = Router()



pyqrouter.post("/create",adminAuthValidation,createpyq);
pyqrouter.post("/createmany",adminAuthValidation,createmanypyq);
pyqrouter.get("/:subject_id",getpyq);
pyqrouter.get("/id/:pyqid",getPyqById);
pyqrouter.get("/",getallpyq)



export default pyqrouter;