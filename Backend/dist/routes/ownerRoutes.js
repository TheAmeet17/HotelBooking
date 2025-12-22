"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ownerController_1 = require("../controller/ownerController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Owner Management Routes - all require authentication
router.get('/profile', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerProfile);
router.put('/profile', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.updateOwnerProfile);
router.put('/payout-method', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.updatePayoutMethod);
router.get('/dashboard', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerDashboard);
router.get('/hotels', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerHotels);
router.get('/bookings', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerBookings);
router.get('/revenue', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerRevenue);
router.get('/payouts', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, ownerController_1.getOwnerPayouts);
exports.default = router;
