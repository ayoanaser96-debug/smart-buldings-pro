import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { AccessEvent, AccessEventType } from '../../models/AccessEvent';
import { AccessCard, CardType, CardStatus } from '../../models/AccessCard';
import { requirePermissions, requireSiteAccess } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { PERMISSIONS } from '../../models/User';
import { businessLogger } from '../../utils/logger';
import mongoose from 'mongoose';

const router = express.Router();

/**
 * @swagger
 * /access/events:
 *   get:
 *     summary: Get access events with filtering
 *     tags: [Access Control]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: eventType
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: List of access events
 */
router.get('/events', [
  requirePermissions(PERMISSIONS.ACCESS_READ),
  query('siteId').optional().isMongoId(),
  query('eventType').optional().isIn(Object.values(AccessEventType)),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const { siteId, eventType, startDate, endDate, page = 1, limit = 50 } = req.query;

  try {
    const query: any = {};

    if (siteId) {
      query.siteId = siteId;
    } else if (req.user.sites && req.user.sites.length > 0) {
      query.siteId = { $in: req.user.sites };
    }

    if (eventType) query.eventType = eventType;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }

    const skip = ((page as number) - 1) * (limit as number);
    const [events, totalCount] = await Promise.all([
      AccessEvent.find(query)
        .populate('deviceId', 'name location')
        .populate('user.userId', 'profile.firstName profile.lastName')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit as number)
        .lean(),
      AccessEvent.countDocuments(query)
    ]);

    res.json({
      message: 'Access events retrieved successfully',
      data: { events, pagination: { page, limit, totalCount } }
    });
  } catch (error) {
    console.error('Get access events error:', error);
    res.status(500).json({ error: 'Failed to retrieve access events' });
  }
}));

/**
 * @swagger
 * /access/cards:
 *   get:
 *     summary: Get access cards
 *     tags: [Access Control]
 */
router.get('/cards', [
  requirePermissions(PERMISSIONS.ACCESS_READ)
], asyncHandler(async (req, res) => {
  const { siteId, status, cardType, page = 1, limit = 50 } = req.query;

  try {
    const query: any = {};
    if (siteId) query.siteId = siteId;
    if (status) query.status = status;
    if (cardType) query.cardType = cardType;

    const skip = ((page as number) - 1) * (limit as number);
    const [cards, totalCount] = await Promise.all([
      AccessCard.find(query)
        .populate('userId', 'profile.firstName profile.lastName email')
        .populate('siteId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit as number),
      AccessCard.countDocuments(query)
    ]);

    res.json({
      message: 'Access cards retrieved successfully',
      data: { cards, pagination: { page, limit, totalCount } }
    });
  } catch (error) {
    console.error('Get access cards error:', error);
    res.status(500).json({ error: 'Failed to retrieve access cards' });
  }
}));

/**
 * @swagger
 * /access/cards:
 *   post:
 *     summary: Create new access card
 *     tags: [Access Control]
 */
router.post('/cards', [
  requirePermissions(PERMISSIONS.ACCESS_MANAGE),
  body('cardId').trim().isLength({ min: 1 }),
  body('userId').isMongoId(),
  body('siteId').isMongoId(),
  body('cardType').isIn(Object.values(CardType))
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const cardData = {
      ...req.body,
      issuance: {
        ...req.body.issuance,
        issuedBy: req.user.id,
        issuedDate: new Date()
      }
    };

    const card = new AccessCard(cardData);
    await card.save();

    businessLogger.accessEvent(
      req.user.id,
      req.body.siteId,
      'card_created',
      'success'
    );

    res.status(201).json({
      message: 'Access card created successfully',
      data: { card }
    });
  } catch (error) {
    console.error('Create access card error:', error);
    res.status(500).json({ error: 'Failed to create access card' });
  }
}));

export default router;



