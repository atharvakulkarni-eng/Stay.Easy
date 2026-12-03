import { Router, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db.ts';
import { authenticate, requireRole, AuthenticatedRequest } from '../middleware/auth.ts';
import { Inquiry } from '../../src/types/index.ts';

export const inquiryRouter = Router();

// Submit inquiry from student to owner
inquiryRouter.post('/', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { propertyId, message, moveInDate, sharingPreference, phone } = req.body;

    if (!propertyId || !message) {
      res.status(400).json({ message: 'Property ID and message are required.' });
      return;
    }

    const property = db.findPropertyById(propertyId);
    if (!property) {
      res.status(404).json({ message: 'Property listing not found.' });
      return;
    }

    const studentUser = db.findUserById(req.user!.id);

    const newInquiry: Inquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      propertyId,
      propertyTitle: property.title,
      ownerId: property.ownerId,
      studentId: req.user!.id,
      studentName: req.user!.name,
      studentEmail: req.user!.email,
      studentPhone: phone || studentUser?.mobile || '',
      message: message.trim(),
      moveInDate: moveInDate || 'Immediately',
      sharingPreference: sharingPreference || 'Any available',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    db.createInquiry(newInquiry);

    res.status(201).json({
      message: 'Inquiry sent directly to the property owner! They will reach out to you shortly.',
      inquiry: newInquiry,
    });
  } catch (err) {
    console.error('Submit inquiry error:', err);
    res.status(500).json({ message: 'Failed to submit inquiry.' });
  }
});

// Student gets their submitted inquiries
inquiryRouter.get('/my-inquiries', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = db.getInquiries({ studentId: req.user!.id });
    res.json({ inquiries: list });
  } catch (err) {
    console.error('Fetch student inquiries error:', err);
    res.status(500).json({ message: 'Failed to fetch inquiries.' });
  }
});

// Owner gets inquiries for their properties
inquiryRouter.get('/owner-inquiries', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = req.user!.role === 'admin'
      ? db.getInquiries()
      : db.getInquiries({ ownerId: req.user!.id });

    res.json({ inquiries: list });
  } catch (err) {
    console.error('Fetch owner inquiries error:', err);
    res.status(500).json({ message: 'Failed to fetch inquiries.' });
  }
});

// Update inquiry status
inquiryRouter.patch('/:id/status', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'contacted', 'resolved'].includes(status)) {
      res.status(400).json({ message: 'Valid status (pending, contacted, resolved) is required.' });
      return;
    }

    const updated = db.updateInquiryStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ message: 'Inquiry not found.' });
      return;
    }

    res.json({ message: 'Inquiry status updated.', inquiry: updated });
  } catch (err) {
    console.error('Update inquiry status error:', err);
    res.status(500).json({ message: 'Failed to update inquiry status.' });
  }
});
