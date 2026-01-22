"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAuthValidation = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const adminAuthValidation = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authorization token missing",
            });
            return;
        }
        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_USER_SECRET || "oweqvoqv brluigreuibvuib2ruib";
        if (!secret) {
            throw new Error("JWT_SECRET not set");
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        if (decoded.role !== "ADMIN") {
            res.status(403).json({
                message: "Forbidden: Admin access required",
            });
            return;
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({
            message: "Invalid or expired token",
        });
        return;
    }
};
exports.adminAuthValidation = adminAuthValidation;
