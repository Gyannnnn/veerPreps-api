"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = exports.uploadData = exports.getadmins = void 0;
const node_cache_1 = __importDefault(require("node-cache"));
const response_handler_1 = require("../../utils/response.handler");
const cache = new node_cache_1.default({ stdTTL: 500 });
const prisma_1 = __importDefault(require("../../utils/prisma"));
const getadmins = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const admins = prisma_1.default.user.findMany({
        where: {
            role: "ADMIN"
        }
    });
    res.status(200).json({
        admins: admins
    });
});
exports.getadmins = getadmins;
const uploadData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const cachedData = cache.get("admin-upload-data");
    if (cachedData)
        return (0, response_handler_1.sendSuccess)(res, "Returning cached data", cachedData);
    const branches = yield prisma_1.default.branch.findMany();
    if (!branches || branches.length === 0)
        return (0, response_handler_1.notFoundError)(res, "Branches not found");
    const subjects = yield prisma_1.default.subject.findMany();
    if (!subjects || subjects.length === 0)
        return (0, response_handler_1.notFoundError)(res, "Subjects not found");
    cache.set('admin-upload-data', { branches, subjects });
    (0, response_handler_1.sendSuccess)(res, "Upload data fetched", {
        branches,
        subjects
    });
});
exports.uploadData = uploadData;
const getDashboardStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [users, pyqs, notes, videos] = yield Promise.all([
            prisma_1.default.user.count(),
            prisma_1.default.pyq.count(),
            prisma_1.default.notes.count(),
            prisma_1.default.youtubeLinks.count()
        ]);
        (0, response_handler_1.sendSuccess)(res, "Dashboard stats fetched", {
            users,
            pyqs,
            notes,
            videos
        });
    }
    catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined
        });
    }
});
exports.getDashboardStats = getDashboardStats;
