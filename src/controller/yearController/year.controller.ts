import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import NodeCache from "node-cache";
const cache = new NodeCache();



// instances
const prisma = new PrismaClient();


export const getallyear = async (req: Request, res: Response) => {
    const { branchId } = req.params
    const branchid = Number(branchId)
    const cachedYear = cache.get(`years-${branchId}`);
    if (cachedYear) {
        res.status(200).json({
            message: "Fetched years",
            cachedYear
        });
        return
    }
    if (!branchid) {
        res.status(400).json({
            message: "All Fields Are Required"
        })
        return;
    }
    try {
        const requiredyear = await prisma.year.findMany({
            where: {
                branchId: branchid
            }
        })

        res.json({
            requiredyear
        })
        cache.set(`years-${branchId}`, requiredyear)
    } catch (error) {
        message: "Not Found"
        err: error
    }
}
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