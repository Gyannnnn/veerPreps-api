import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import NodeCache from "node-cache";
const cache = new NodeCache();



// instances
const prisma = new PrismaClient();


export const getallyear = async (req: Request, res: Response) => {
  const { branchId } = req.params;

  if (!branchId?.trim()) {
    res.status(400).json({
      message: "branchId is required",
    });
    return
    
  }

  const branchid = Number(branchId);

  if (isNaN(branchid)) {
    res.status(400).json({
      message: "branchId must be a number",
    });
    return
  }

  const cacheKey = `years-${branchid}`;
  const cachedYears = cache.get(cacheKey);

  if (cachedYears) {
    res.status(200).json({
      message: "Years fetched successfully",
      years: cachedYears,        
      source: "cache",
    });
    return
  }

  try {
    const years = await prisma.year.findMany({
      where: { branchId: branchid },
    });

    cache.set(cacheKey, years);

    res.status(200).json({
      message: "Years fetched successfully",
      years,                    
      source: "db",
    });
    return
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error",
    });
    return
  }
};




interface year {
    branchId: number;
    yearName: string
}
export const createYear = async (req: Request, res: Response) => {
    const { branchId, yearName }: year = req.body;

    const branchid = Number(branchId);
    if (!branchid || !yearName || yearName.trim() === "") {
        res.status(400).json({
            message: "All Fields Are Required"
        });
        return;
    }

    try {


        const newYear = await prisma.year.create({
            data: {
                branchId: branchid,
                yearName: yearName
            }
        });

        res.status(201).json({
            message: "Year Created Successfully",
            newYear
        });
    } catch (error) {
        res.status(500).json({
            message: "An error occurred while creating the year",

        });
    }
};