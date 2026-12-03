import { Router, Response } from 'express';
import { db } from '../db.ts';
import { authenticate, requireRole, AuthenticatedRequest } from '../middleware/auth.ts';

export const adminRouter = Router();

// Enforce admin privileges on all admin routes
adminRouter.use(authenticate, requireRole(['admin']));

// Platform metrics
adminRouter.get('/stats', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = db.getStats();
    res.json({ stats });
  } catch (err) {
    console.error('Fetch admin stats error:', err);
    res.status(500).json({ message: 'Failed to retrieve platform statistics.' });
  }
});

// All properties (with status filtering)
adminRouter.get('/properties', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, search } = req.query;
    let list = db.getProperties(true);

    if (status && status !== 'all') {
      list = list.filter((p) => p.status === status);
    }

    if (search) {
      const q = (search as string).toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q)
      );
    }

    res.json({ properties: list });
  } catch (err) {
    console.error('Admin fetch properties error:', err);
    res.status(500).json({ message: 'Failed to retrieve properties.' });
  }
});

// Approve or reject property listing
adminRouter.patch('/properties/:id/status', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
      res.status(400).json({ message: 'Valid status (approved, rejected, pending) is required.' });
      return;
    }

    const updated = db.updateProperty(req.params.id, {
      status,
      isVerified: status === 'approved',
      rejectionReason: status === 'rejected' ? rejectionReason || 'Information incomplete or unverified' : undefined,
    });

    if (!updated) {
      res.status(404).json({ message: 'Property not found.' });
      return;
    }

    res.json({
      message: `Property listing ${status === 'approved' ? 'approved and made publicly available' : 'status updated to ' + status}.`,
      property: updated,
    });
  } catch (err) {
    console.error('Admin update property status error:', err);
    res.status(500).json({ message: 'Failed to update property status.' });
  }
});

// Toggle Featured property
adminRouter.patch('/properties/:id/feature', (req: AuthenticatedRequest, res: Response) => {
  try {
    const property = db.findPropertyById(req.params.id);
    if (!property) {
      res.status(404).json({ message: 'Property not found.' });
      return;
    }

    const updated = db.updateProperty(req.params.id, {
      featured: !property.featured,
    });

    res.json({
      message: `Property is now ${updated?.featured ? 'featured on homepage' : 'unfeatured'}.`,
      property: updated,
    });
  } catch (err) {
    console.error('Toggle feature property error:', err);
    res.status(500).json({ message: 'Failed to toggle feature status.' });
  }
});

// All student reviews (moderation queue)
adminRouter.get('/reviews', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.query;
    let list = db.getReviews(undefined, true);

    if (status && status !== 'all') {
      list = list.filter((r) => r.status === status);
    }

    res.json({ reviews: list });
  } catch (err) {
    console.error('Admin fetch reviews error:', err);
    res.status(500).json({ message: 'Failed to retrieve reviews.' });
  }
});

// Approve or reject student review
adminRouter.patch('/reviews/:id/status', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
      res.status(400).json({ message: 'Valid review status is required.' });
      return;
    }

    const updated = db.updateReview(req.params.id, {
      status,
      rejectionReason: status === 'rejected' ? rejectionReason : undefined,
    });

    if (!updated) {
      res.status(404).json({ message: 'Review not found.' });
      return;
    }

    res.json({
      message: `Review ${status === 'approved' ? 'approved and published' : 'status updated to ' + status}.`,
      review: updated,
    });
  } catch (err) {
    console.error('Admin update review status error:', err);
    res.status(500).json({ message: 'Failed to update review status.' });
  }
});

// Registered users management
adminRouter.get('/users', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const users = db.getUsers().map(({ passwordHash, salt, ...safeUser }) => safeUser);
    res.json({ users });
  } catch (err) {
    console.error('Admin fetch users error:', err);
    res.status(500).json({ message: 'Failed to retrieve users.' });
  }
});
