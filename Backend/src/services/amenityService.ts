import prisma from '../connect/prisma';



interface CreateAmenityData {
  name: string;
}

export const createAmenityService = async (amenityData: CreateAmenityData) => {
  const { name } = amenityData;

  // Check if amenity with this name exists (case-insensitive)
  const existingAmenity = await prisma.amenity.findFirst({
    where: {
      name: {
        equals: name,
        mode: 'insensitive',
      },
    },
  });

  if (existingAmenity) {
    throw new Error('Amenity with this name already exists');
  }

  const amenity = await prisma.amenity.create({
    data: { name },
  });

  return amenity;
};

export const getAllAmenitiesService = async () => {
  // Get all amenities from Amenity table
  const amenities = await prisma.amenity.findMany({
    orderBy: { name: 'asc' },
  });
  return amenities;
};

export const addAmenityToHotelService = async (hotelId: number, amenityName: string) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId },
  });
  if (!hotel) {
    throw new Error('Hotel not found');
  }

  // Find amenity by name
  const amenity = await prisma.amenity.findFirst({
    where: {
      name: {
        equals: amenityName,
        mode: 'insensitive',
      },
    },
  });
  if (!amenity) {
    throw new Error('Amenity not found');
  }

  // Check if amenity is already added to hotel
  const existingHotelAmenity = await prisma.hotelAmenity.findFirst({
    where: {
      hotel_id: hotelId,
      amenity_id: amenity.amenity_id,
    },
  });
  if (existingHotelAmenity) {
    throw new Error('Amenity is already added to this hotel');
  }

  // Add amenity to hotel
  const hotelAmenity = await prisma.hotelAmenity.create({
    data: {
      hotel_id: hotelId,
      amenity_id: amenity.amenity_id,
    },
    include: {
      amenity: true,
    },
  });

  return {
    message: 'Amenity added to hotel successfully',
    hotelAmenity: {
      id: hotelAmenity.hotel_amenity_id,
      hotelId: hotelAmenity.hotel_id,
      amenityId: hotelAmenity.amenity_id,
      name: hotelAmenity.amenity.name,
      addedAt: hotelAmenity.created_at,
    },
  };
};

export const getHotelAmenitiesService = async (hotelId: number) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId },
  });
  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const hotelAmenities = await prisma.hotelAmenity.findMany({
    where: { hotel_id: hotelId },
    include: { amenity: true },
    orderBy: {
      created_at: 'asc',
    },
  });

  return hotelAmenities.map((ha: any) => ({
    id: ha.hotel_amenity_id,
    amenityId: ha.amenity_id,
    name: ha.amenity.name,
    addedAt: ha.created_at,
  }));
};

export const removeAmenityFromHotelService = async (hotelId: number, amenityId: number) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId },
  });
  if (!hotel) {
    throw new Error('Hotel not found');
  }

  // Check if amenity is added to hotel
  const hotelAmenity = await prisma.hotelAmenity.findFirst({
    where: {
      hotel_id: hotelId,
      amenity_id: amenityId,
    },
  });
  if (!hotelAmenity) {
    throw new Error('Amenity is not added to this hotel');
  }

  // Remove amenity from hotel
  await prisma.hotelAmenity.delete({
    where: { hotel_amenity_id: hotelAmenity.hotel_amenity_id },
  });

  return {
    message: 'Amenity removed from hotel successfully',
  };
};