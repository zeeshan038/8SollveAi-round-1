const router = require('express').Router();
const verifyUser = require('../middlewars/verifyUser');
const requireRole = require('../middlewars/rbac');
const {
  createNotification,
  listMyNotifications,
  markRead,
  markUnread,
  markAllRead,
  deleteAllNotifications,
} = require('../controllers/notification');

router.use(verifyUser);

router.post('/create', requireRole('SuperAdmin'), createNotification);
router.get('/all', listMyNotifications);
router.patch('/mark-all-read', markAllRead);
router.patch('/read/:id', markRead);
router.patch('/unread/:id', markUnread);

module.exports = router;
