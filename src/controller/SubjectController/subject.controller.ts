import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import NodeCache from "node-cache";
const cache = new NodeCache()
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
  console.log(req.params);

  const parsedYearId = Number(yearid);
  const parsedBranchId = Number(branchid);


  if (isNaN(parsedYearId) || isNaN(parsedBranchId)) {
    res.status(400).json({
      message: "All fields are required and must be valid numbers.",
    });
    return;
  }

    const cachedSubjects = cache.get(`${branchid}-year-${yearid}`)
  if(cachedSubjects){
    res.status(200).json({
      message:"Subjects fetched",
      cachedSubjects
    })
    return
  }
  

  try {
    console.log("Step 1")
    const subjects = await prisma.subject.findMany({
      where: {
        yearId: parsedYearId,
        branchid: parsedBranchId,
      },
    });
    console.log("s2")
    if (subjects.length === 0) {
      console.log("s3")
      res.status(404).json({
        message: "No subjects found",
        subjects
      });
      return;
    }
   cache.set(`${branchid}-year-${yearid}`,subjects)
    res.status(200).json({
      message: "Subjects fetched succssfully",
      data: subjects
    })
  } catch (error) {
    console.error("Error fetching subjects:", error);
    res.status(500).json({
      message: "An error occurred while fetching subjects.",
    });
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