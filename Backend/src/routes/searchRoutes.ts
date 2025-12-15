import express from 'express';
import {
  searchHotels,
  getSearchSuggestions,
  getLocationAutocomplete,
  getAvailableAmenities,
  getAvailableRoomTypes
} from '../controller/searchController';

const router = express.Router();

router.get('/hotels', searchHotels);
router.get('/suggestions', getSearchSuggestions);
router.get('/autocomplete', getLocationAutocomplete);
router.get('/amenities', getAvailableAmenities);
router.get('/room-types', getAvailableRoomTypes);

export default router;