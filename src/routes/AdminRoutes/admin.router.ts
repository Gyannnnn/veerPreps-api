import { Router } from "express";
const adminrouter = Router()


import { getusers } from "../../controller/UserController/user.controller";
import { asyncHandler } from "../../utils/async.handler";
import { uploadData, getDashboardStats } from "../../controller/AdminController/admin.controller";


adminrouter.get("/", getusers);
adminrouter.get("/upload-data", asyncHandler(uploadData))
adminrouter.get("/stats", asyncHandler(getDashboardStats))

export default adminrouter