import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import NodeCache from "node-cache";
const cache = new NodeCache({ stdTTL: 300 })
const prisma = new PrismaClient();



export const getsubjects = async (req: Request, res: Response) => {
  const { yearId, branchname } = req.body;

  if (!yearId || !branchname || yearId === "" || branchname === "") {
    res.status(400).json({
      message: "All Fields Are Required",
    });
    return;
  }


  try {
    const requireddata = await prisma.subject.findMany({
      where: {
        yearId,
        branchname,
      },
    });

    res.status(200).json({
      subjects: requireddata,
    });



  } catch (error) {
    console.error("Error fetching subjects:", error);
    res.status(500).json({
      error: "Failed to fetch subjects",
    });
  }
};




export const getSubjectsByYear = async (req: Request, res: Response) => {
  const { branchid, yearid } = req.params;

  if (!branchid?.trim() || !yearid?.trim()) {
    res.status(400).json({
      message: "branchid and yearid are required",
    });
    return
  }

  const parsedBranchId = Number(branchid);
  const parsedYearId = Number(yearid);

  if (isNaN(parsedBranchId) || isNaN(parsedYearId)) {
    res.status(400).json({
      message: "branchid and yearid must be valid numbers",
    });
    return
  }

  const cacheKey = `subjects-${parsedBranchId}-year-${parsedYearId}`;
  const cachedSubjects = cache.get(cacheKey);

  if (cachedSubjects) {
    res.status(200).json({
      message: "Subjects fetched successfully",
      subjects: cachedSubjects,   
      source: "cache",            
    });
    return
  }

  try {
    const subjects = await prisma.subject.findMany({
      where: {
        yearId: parsedYearId,
        branchid: parsedBranchId,
      },
    });

    if (subjects.length === 0) {
      res.status(404).json({
        message: "No subjects found",
        subjects: [],
      });
      return
    }

    cache.set(cacheKey, subjects);

    res.status(200).json({
      message: "Subjects fetched successfully",
      subjects,                  
      source: "db",
    });
    return
  } catch (error) {
    console.error("Error fetching subjects:", error);
    res.status(500).json({
      message: "Internal server error",
    });
    return
  }
};



export const createSubject = async (req: Request, res: Response) => {
  const { yearId, subjectname, branchname, branchid } = req.body;

  if (!yearId || !subjectname || !branchname) {
    res.status(400).json({ message: "All fields are required" });
    return
  }

  try {
    // check if subject already exists for that year
    const issubjectexist = await prisma.subject.findFirst({
      where: {
        subjectname,
        yearId: Number(yearId),
      },
    });

    if (issubjectexist) {
      res.status(400).json({ message: "Subject Already Exists" });
      return
    }

    // check if year exists
    const yearExists = await prisma.year.findUnique({
      where: { year_id: Number(yearId) },
    });

    if (!yearExists) {
      res.status(400).json({ message: "Year not found" });
      return
    }

    // create subject
    const newsubject = await prisma.subject.create({
      data: {
        subjectname,
        branchname,
        branchid: Number(branchid),
        year: {
          connect: { year_id: Number(yearId) },
        },
      },
    });

    res.json({
      message: "Subject Created Successfully",
      newsubject,
    });
  } catch (error) {
    console.error("❌ Error creating subject:", error);
    res.status(500).json({
      message: "Failed to create subject",
      error: error instanceof Error ? error.message : error,
    });
  }
};


export const createSubjectMany = async (req: Request, res: Response) => {
  const subjects = req.body; // Expecting an array of objects

  // Validate the input
  if (!Array.isArray(subjects) || subjects.length === 0) {
    res.status(400).json({
      message: "At least one subject is required",
    });
    return;
  }

  for (const subject of subjects) {
    const { yearId, subjectname, branchname, branchid } = subject;

    if (
      !yearId ||
      !subjectname ||
      !branchname ||
      !branchid ||
      subjectname === "" ||
      branchname === ""
    ) {
      res.status(400).json({
        message: "All fields are required for each subject",
      });
      return;
    }
  }

  try {
    // Insert multiple subjects
    const newSubjects = await prisma.subject.createMany({
      data: subjects,
    });

    res.status(201).json({
      message: "Subjects created successfully",
      count: newSubjects.count, // Number of subjects created
    });
  } catch (error) {
    console.error("Error creating subjects:", error);
    res.status(500).json({
      message: "Failed to create subjects",
      error,
    });
  }
};

export const getCommonsubjects = async (req: Request, res: Response) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: {
        iscommon: true,
      },
    });
    if (!subjects) {
      res.status(400).json({
        message: "No Subjects Found",
      });
      return;
    }
    res.json({
      subjects,
    });
  } catch (error) {
    error;
  }
};


export const getallsubjects = async (req: Request, res: Response) => {
  try {
    const subjects = await prisma.subject.findMany({
      select: {
        subject_id: true,
        subjectname: true
      }
    })
    if (subjects.length === 0) {
      res.status(400).json({
        message: "No Subjects Found",
      });
      return;
    }
    res.json({
      subjects,
    });
  } catch (error) {
    error

  }
}

export const getMaterial = async (req: Request, res: Response) => {
  const { subjectId } = req.params;

  if (!subjectId?.trim()) {
     res.status(400).json({
      message: "subjectId is required",
    });
    return
  }

  const cacheKey = `material-subjectId-${subjectId}`;

  const cachedMaterials = cache.get(cacheKey);

  if (cachedMaterials) {
    res.status(200).json({
      message: "Materials fetched successfully",
      materials: cachedMaterials,  
      source: "cache",             
    });
     return
  }

  try {
    const materials = await prisma.subject.findFirst({
      where: {
        subject_id: Number(subjectId),
      },
      select: {
        pyqs: true,
        notes: true,
        videos: true,
        subjectname: true,
        branchname:true,
      },
    });

    if (!materials) {
       res.status(404).json({
        message: "Nothing found",
      });
      return
    }

    cache.set(cacheKey, materials);

   res.status(200).json({
      message: "Materials fetched successfully",
      materials,
      source: "db",                
    });
     return 
  } catch (error) {
     res.status(500).json({
      message: "Internal server error",
      error: (error as Error).message,
    });
    return
  }
};
