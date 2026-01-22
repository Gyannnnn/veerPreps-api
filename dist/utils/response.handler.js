"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSuccess = exports.updateFailed = exports.createFailedError = exports.unauthorizedError = exports.validationError = exports.notFoundError = exports.createSuccess = exports.searchSuccess = exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, message, data, statusCode = 200) => {
    const response = Object.assign({ success: true, message }, (data !== undefined && { data }));
    return res.status(statusCode).json(response);
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message, error, statusCode = 500) => {
    const response = Object.assign({ success: false, message }, (error && { error }));
    return res.status(statusCode).json(response);
};
exports.sendError = sendError;
const searchSuccess = (res, data, message = "Results found") => (0, exports.sendSuccess)(res, message, data, 200);
exports.searchSuccess = searchSuccess;
const createSuccess = (res, data, message = "Created successfully") => (0, exports.sendSuccess)(res, message, data, 201);
exports.createSuccess = createSuccess;
const notFoundError = (res, message = "Resource not found") => (0, exports.sendError)(res, message, undefined, 404);
exports.notFoundError = notFoundError;
const validationError = (res, message = "Validation failed", error) => (0, exports.sendError)(res, message, error, 400);
exports.validationError = validationError;
const unauthorizedError = (res, message = "Unauthorized access") => (0, exports.sendError)(res, message, undefined, 401);
exports.unauthorizedError = unauthorizedError;
const createFailedError = (res, data, message = "Failed to create") => (0, exports.sendError)(res, message, undefined, 400);
exports.createFailedError = createFailedError;
const updateFailed = (res, message) => (0, exports.sendError)(res, message, undefined, 400);
exports.updateFailed = updateFailed;
const updateSuccess = (res, data, message) => (0, exports.sendSuccess)(res, message, data, 201);
exports.updateSuccess = updateSuccess;
