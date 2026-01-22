import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface CustomJwtPayload extends JwtPayload {
    id: string;
    role: "ADMIN" | "USER";
}

interface AuthenticatedRequest extends Request {
    user?: CustomJwtPayload;
}

export const adminAuthValidation = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authorization token missing",
            });
            return
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_USER_SECRET || "oweqvoqv brluigreuibvuib2ruib";

        if (!secret) {
            throw new Error("JWT_SECRET not set");
        }

        const decoded = jwt.verify(token, secret) as CustomJwtPayload;

        if (decoded.role !== "ADMIN") {
            res.status(403).json({
                message: "Forbidden: Admin access required",
            });
            return
        }

        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token",
        });
        return
    }
};
