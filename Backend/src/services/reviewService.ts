import { Review } from '@prisma/client';
import prisma from '../connect/prisma';

interface CreateReviewData {
  hotel_id: number;
  user_id: number;
  rating: number;
  comment?: string;
}

interface UpdateReviewData {
  rating?: number;
  comment?: string;
}

export const createReviewService = async (reviewData: CreateReviewData) => {
  const { hotel_id, user_id, rating, comment } = reviewData;

  // Validate rating
  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  // Check if user has already reviewed this hotel
  const existingReview = await prisma.review.findFirst({
    where: {
      hotel_id,
      user_id
    }
  });

  if (existingReview) {
    throw new Error('You have already reviewed this hotel');
  }

  // Create the review
  const review = await prisma.review.create({
    data: {
      hotel_id,
      user_id,
      rating,
      comment
    },
    include: {
      user: {
        select: {
          user_id: true,
          name: true
        }
      }
    }
  });

  return {
    message: 'Review added successfully',
    review: {
      id: review.review_id,
      hotelId: review.hotel_id,
      userId: review.user_id,
      userName: review.user.name,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.created_at
    }
  };
};

export const getHotelReviewsService = async (hotelId: number) => {
  const reviews = await prisma.review.findMany({
    where: { hotel_id: hotelId },
    include: {
      user: {
        select: {
          user_id: true,
          name: true
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });

  return reviews.map(review => ({
    id: review.review_id,
    hotelId: review.hotel_id,
    userId: review.user_id,
    userName: review.user.name,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.created_at
  }));
};

export const getUserReviewsService = async (userId: number) => {
  const reviews = await prisma.review.findMany({
    where: { user_id: userId },
    include: {
      hotel: {
        select: {
          hotel_id: true,
          name: true
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });

  return reviews.map(review => ({
    id: review.review_id,
    hotelId: review.hotel_id,
    hotelName: review.hotel.name,
    userId: review.user_id,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.created_at
  }));
};

export const updateReviewService = async (reviewId: number, userId: number, updateData: UpdateReviewData) => {
  const { rating, comment } = updateData;

  // Validate rating if provided
  if (rating && (rating < 1 || rating > 5)) {
    throw new Error('Rating must be between 1 and 5');
  }

  // Check if review exists and belongs to user
  const review = await prisma.review.findFirst({
    where: {
      review_id: reviewId,
      user_id: userId
    }
  });

  if (!review) {
    throw new Error('Review not found or you are not authorized to update it');
  }

  // Update the review
  const updatedReview = await prisma.review.update({
    where: { review_id: reviewId },
    data: {
      rating,
      comment
    },
    include: {
      user: {
        select: {
          user_id: true,
          name: true
        }
      },
      hotel: {
        select: {
          hotel_id: true,
          name: true
        }
      }
    }
  });

  return {
    message: 'Review updated successfully',
    review: {
      id: updatedReview.review_id,
      hotelId: updatedReview.hotel_id,
      hotelName: updatedReview.hotel.name,
      userId: updatedReview.user_id,
      userName: updatedReview.user.name,
      rating: updatedReview.rating,
      comment: updatedReview.comment,
      createdAt: updatedReview.created_at
    }
  };
};

export const deleteReviewService = async (reviewId: number, userId: number) => {
  // Check if review exists and belongs to user
  const review = await prisma.review.findFirst({
    where: {
      review_id: reviewId,
      user_id: userId
    }
  });

  if (!review) {
    throw new Error('Review not found or you are not authorized to delete it');
  }

  // Delete the review
  await prisma.review.delete({
    where: { review_id: reviewId }
  });

  return {
    message: 'Review deleted successfully'
  };
};

export const getHotelRatingService = async (hotelId: number) => {
  const result = await prisma.review.aggregate({
    where: { hotel_id: hotelId },
    _avg: {
      rating: true
    },
    _count: {
      rating: true
    }
  });

  return {
    averageRating: result._avg.rating || 0,
    totalReviews: result._count.rating
  };
};