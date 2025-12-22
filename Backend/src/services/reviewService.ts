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

export const replyToReviewService = async (reviewId: number, userId: number, reply: string) => {
  // 1. Get the review and related hotel
  const review = await prisma.review.findUnique({
      where: { review_id: reviewId },
      include: { hotel: true }
  });

  if (!review) {
      throw new Error('Review not found');
  }

  // 2. Check if the user is the owner of the hotel
  const hotel = review.hotel;
  if (!hotel) {
      throw new Error('Hotel associated with review not found');
  }

  const owner = await prisma.owner.findFirst({
      where: { owner_id: hotel.owner_id }
  });

  // Since userId is from User table, we need to verify if this User is the Owner
  const user = await prisma.user.findUnique({
      where: { user_id: userId }
  });

  if (!user || !owner || user.name !== owner.name) {
       // This is a simplified check. Ideally User -> Owner link should be strictly enforced.
       // Based on authService, User.role = 'owner'.
       if (user?.role !== 'owner' && user?.role !== 'admin') {
           throw new Error('Not authorized to reply to this review (Not an owner)');
       }
       // If logic holds: User.name matches Owner.name for the linked Hotel?
       // Let's rely on the fact that only the owner of the hotel (or admin) can reply.
       // We need to verify if the current user is 'linked' to the owner record of this hotel.
       
       // Stronger check:
       // Find Owner record for this user
       const ownerRecord = await prisma.owner.findFirst({
           where: { name: user.name } // Should use a proper relation ID, but name link is used in this codebase
       });

       if (!ownerRecord || ownerRecord.owner_id !== hotel.owner_id) {
           if (user.role !== 'admin') {
               throw new Error('You are not the owner of this hotel');
           }
       }
  }

  // 3. Update the review with reply
  const updatedReview = await prisma.review.update({
      where: { review_id: reviewId },
      data: { reply },
      include: {
        user: { select: { name: true } }
      }
  });

  return {
      message: 'Reply submitted successfully',
      review: updatedReview
  };
};