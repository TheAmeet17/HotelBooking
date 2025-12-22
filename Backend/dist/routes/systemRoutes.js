"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const systemController_1 = require("../controller/systemController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const authorizeMiddleware_1 = require("../middleware/authorizeMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/health', systemController_1.getSystemHealth);
router.get('/config', systemController_1.getSystemConfig);
router.get('/locations', systemController_1.getAvailableLocations);
router.get('/amenities-list', systemController_1.getAvailableAmenitiesList);
router.get('/room-types', systemController_1.getAvailableRoomTypes);
// Protected routes (admin only)
router.get('/stats', authMiddleware_1.authenticate, (0, authorizeMiddleware_1.authorize)(['admin']), systemController_1.getSystemStats);
router.delete('/cache', authMiddleware_1.authenticate, (0, authorizeMiddleware_1.authorize)(['admin']), systemController_1.clearCache);
exports.default = router;
