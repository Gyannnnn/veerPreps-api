import { PrismaClient } from "@prisma/client"
import { Request, Response } from "express"
import NodeCache from "node-cache";
import { notFoundError, sendSuccess } from "../../utils/response.handler";
const cache = new NodeCache({ stdTTL: 500 });
import prisma from "../../utils/prisma";


export const getadmins = async (req: Request, res: Response) => {
    const admins = prisma.user.findMany({
        where: {
            role: "ADMIN"
        }
    })
    res.status(200).json({
        admins: admins

    })
}

export const uploadData = async (req: Request, res: Response) => {
    const cachedData = cache.get("admin-upload-data");
    if (cachedData) return sendSuccess(res, "Returning cached data", cachedData)



    const branches = await prisma.branch.findMany();
    if (!branches || branches.length === 0) return notFoundError(res, "Branches not found");

    const subjects = await prisma.subject.findMany();
    if (!subjects || subjects.length === 0) return notFoundError(res, "Subjects not found");

    cache.set('admin-upload-data', { branches, subjects })
    sendSuccess(res, "Upload data fetched", {
        branches,
        subjects
    })
}


export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const [users, pyqs, notes, videos] = await Promise.all([
            prisma.user.count(),
            prisma.pyq.count(),
            prisma.notes.count(),
            prisma.youtubeLinks.count()
        ]);

        sendSuccess(res, "Dashboard stats fetched", {
            users,
            pyqs,
            notes,
            videos
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        });
    }
}
