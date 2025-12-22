"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const searchController_1 = require("../controller/searchController");
const router = express_1.default.Router();
router.get('/hotels', searchController_1.searchHotels);
router.get('/suggestions', searchController_1.getSearchSuggestions);
router.get('/autocomplete', searchController_1.getLocationAutocomplete);
router.get('/amenities', searchController_1.getAvailableAmenities);
router.get('/room-types', searchController_1.getAvailableRoomTypes);
exports.default = router;
