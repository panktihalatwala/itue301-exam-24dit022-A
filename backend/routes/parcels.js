const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { createParcel, myParcels, cancelParcel, updateStatus } = require('../controllers/parcelController');

router.post('/', authGuard, authorize('customer'), validateParcel, createParcel);
router.get('/my', authGuard, authorize('customer'), myParcels);
router.patch('/:id/cancel', authGuard, cancelParcel); // ownership checked in controller (403)
router.patch('/:id/status', authGuard, authorize('agent'), updateStatus);

module.exports = router;
