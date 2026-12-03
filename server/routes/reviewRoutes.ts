import { Router, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db.ts';
import { authenticate, optionalAuthenticate, AuthenticatedRequest } from '../middleware/auth.ts';
import { Review, ReviewRatings } from '../../src/types/index.ts';

export const reviewRouter = Router();

// Get approved reviews for a property
reviewRouter.get('/property/:propertyId', optionalAuthenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const reviews = db.getReviews(req.params.propertyId, false);
    res.json({ reviews });
  } catch (err) {
    console.error('Fetch property reviews error:', err);
    res.status(500).json({ message: 'Failed to fetch reviews.' });
  }
});

// Student submits a review
reviewRouter.post('/', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      propertyId,
      ratings,
      comment,
      pros,
      cons,
      photos,
    } = req.body;

    if (!propertyId || !ratings || !comment) {
      res.status(400).json({ message: 'Property, ratings, and feedback comments are required.' });
      return;
    }

    const property = db.findPropertyById(propertyId);
    if (!property) {
      res.status(404).json({ message: 'Accommodation property not found.' });
      return;
    }

    // Check if student already submitted a review
    const existing = db.getReviews(propertyId, true).find((r) => r.userId === req.user!.id);
    if (existing) {
      res.status(400).json({ message: 'You have already submitted a review for this property. You can edit your existing review.' });
      return;
    }

    const studentUser = db.findUserById(req.user!.id);

    // Calculate overall rating if not supplied or enforce average
    const catRatings = ratings as ReviewRatings;
    const computedOverall = Number(
      (
        ((catRatings.cleanliness || 5) +
          (catRatings.foodQuality || 5) +
          (catRatings.safety || 5) +
          (catRatings.location || 5) +
          (catRatings.facilities || 5) +
          (catRatings.valueForMoney || 5)) /
        6
      ).toFixed(1)
    );

    const newReview: Review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      propertyId,
      propertyTitle: property.title,
      userId: req.user!.id,
      userName: req.user!.name,
      userCollege: studentUser?.college || 'Student',
      ratings: {
        cleanliness: Number(catRatings.cleanliness || 5),
        foodQuality: Number(catRatings.foodQuality || 5),
        safety: Number(catRatings.safety || 5),
        location: Number(catRatings.location || 5),
        facilities: Number(catRatings.facilities || 5),
        valueForMoney: Number(catRatings.valueForMoney || 5),
        overall: catRatings.overall || computedOverall,
      },
      comment: comment.trim(),
      pros: pros?.trim(),
      cons: cons?.trim(),
      photos: photos || [],
      // Strictly pending by default for admin moderation
      status: req.user!.role === 'admin' ? 'approved' : 'pending',
      createdAt: new Date().toISOString(),
    };

    db.createReview(newReview);

    res.status(201).json({
      message: req.user!.role === 'admin'
        ? 'Review published successfully!'
        : 'Thank you! Your review has been submitted and is currently queued for admin moderation.',
      review: newReview,
    });
  } catch (err) {
    console.error('Submit review error:', err);
    res.status(500).json({ message: 'Failed to submit review.' });
  }
});

// Student retrieves their own reviews
reviewRouter.get('/my-reviews', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const allReviews = db.getReviews(undefined, true);
    const userReviews = allReviews.filter((r) => r.userId === req.user!.id);
    res.json({ reviews: userReviews });
  } catch (err) {
    console.error('Fetch user reviews error:', err);
    res.status(500).json({ message: 'Failed to fetch your reviews.' });
  }
});

// Student edits their own review
reviewRouter.put('/:id', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const existing = db.findReviewById(req.params.id);
    if (!existing) {
      res.status(404).json({ message: 'Review not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ message: 'You do not have permission to edit this review.' });
      return;
    }

    const { ratings, comment, pros, cons } = req.body;
    const updated = db.updateReview(req.params.id, {
      ...(ratings && { ratings }),
      ...(comment && { comment: comment.trim() }),
      ...(pros !== undefined && { pros: pros.trim() }),
      ...(cons !== undefined && { cons: cons.trim() }),
      // After edit by student, re-queue for moderation
      status: req.user!.role === 'admin' ? 'approved' : 'pending',
    });

    res.json({
      message: 'Review updated successfully and queued for review.',
      review: updated,
    });
  } catch (err) {
    console.error('Update review error:', err);
    res.status(500).json({ message: 'Failed to update review.' });
  }
});
