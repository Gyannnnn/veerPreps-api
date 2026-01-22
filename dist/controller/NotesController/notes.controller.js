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
exports.getnotesbyid = exports.getnotesbysubjectid = exports.getnotes = exports.createnotes = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const node_cache_1 = __importDefault(require("node-cache"));
const cache = new node_cache_1.default();
const createnotes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { subjectId, link, notesname } = req.body;
    if (!subjectId ||
        !link ||
        !notesname ||
        subjectId === "" ||
        link === "" ||
        notesname === "") {
        res.json({
            message: "All Fields Are Required",
        });
        return;
    }
    const intSubjectId = parseInt(subjectId);
    try {
        const notes = yield prisma.notes.create({
            data: {
                subjectId: intSubjectId,
                link,
                notesname,
            },
        });
        res.json({
            notes: notes,
        });
    }
    catch (error) {
        res.json({
            error: error,
        });
    }
});
exports.createnotes = createnotes;
const getnotes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const notes = yield prisma.notes.findMany({
            select: {
                notes_id: true,
                subjectId: true,
                link: true,
                notesname: true
            },
        });
        if (!notes || notes.length === 0) {
            res.json({
                message: "No Notes Found",
            });
            return;
        }
        res.json({
            notes: notes,
        });
    }
    catch (error) {
        res.json({
            message: error,
        });
    }
});
exports.getnotes = getnotes;
const getnotesbysubjectid = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { subjectId } = req.params;
    const parsedSubjectid = parseInt(subjectId);
    if (!subjectId || subjectId === "") {
        res.json({
            message: "All Fields Are Required",
        });
        return;
    }
    const cachedNotes = cache.get(`notes-${subjectId}`);
    if (cachedNotes) {
        res.status(200).json({
            message: "Cached notes fetched",
            cachedNotes
        });
        return;
    }
    try {
        const notes = yield prisma.notes.findMany({
            where: {
                subjectId: parsedSubjectid,
            },
            select: {
                notes_id: true,
                subjectId: true,
                link: true,
                notesname: true,
            },
        });
        if (!notes || notes.length === 0) {
            res.status(404).json({
                message: "No Notes Found (get notes by id)",
            });
            return;
        }
        res.json({
            message: "Notes fetched successfully",
            notes,
        });
        cache.set(`notes-${subjectId}`, notes);
    }
    catch (error) {
        res.json({
            message: error,
        });
    }
});
exports.getnotesbysubjectid = getnotesbysubjectid;
const getnotesbyid = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { notes_id } = req.params;
    const parsedNotesid = parseInt(notes_id);
    if (!notes_id || notes_id === "") {
        res.json({
            message: "All Fields Are Required",
        });
        return;
    }
    try {
        const note = yield prisma.notes.findFirst({
            where: {
                notes_id: parsedNotesid,
            },
        });
        if (!note) {
            res.status(404).json({
                message: "No Notes Found (get notes by id)",
            });
            return;
        }
        res.json({
            note,
        });
    }
    catch (error) { }
});
exports.getnotesbyid = getnotesbyid;
