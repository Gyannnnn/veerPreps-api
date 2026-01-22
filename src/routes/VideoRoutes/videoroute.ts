import express from 'express';
import { createvideolink, getvideolinksbysubjectid, getvideos } from '../../controller/VideoController/videocontroller';
import { adminAuthValidation } from '../../middleware/authValidation';
const videorouter = express.Router();

videorouter.get("/",getvideos);
videorouter.post("/create",adminAuthValidation,createvideolink);
videorouter.get("/:subjectId",getvideolinksbysubjectid)

export default videorouter;
