import { Router } from "express";
const branchrouter = Router()
import { createmanybranch, getallbranch, updatebranch } from "../../controller/BranchController/branch.controller";
import { createbranch } from "../../controller/BranchController/branch.controller";
import { adminAuthValidation } from "../../middleware/authValidation";



branchrouter.get("/", getallbranch)
branchrouter.post("/create",adminAuthValidation,createbranch);
branchrouter.post("/update",adminAuthValidation,updatebranch)
branchrouter.post("/createmany",adminAuthValidation,createmanybranch)


export default branchrouter