// Controllers for Notifications
const { Op } = require('sequelize');
const Notification = require('../models/notification');
const User = require('../models/user');
const { getIO } = require('../utils/socket');

/**
 * @desciption create notification
 * @route POST /api/notifications
 * @public private
 */
module.exports.createNotification = async (req, res) => {
    const { role } = req.user;
    const { title, body } = req.body;
    try {
        if (!title || !body) {
            return res.status(400).json({ status: false, msg: 'title and body are required' });
        }

        if (!role || !['Admin', 'SuperAdmin'].includes(role)) {
            return res.status(403).json({ status: false, msg: 'Forbidden' });
        }

        // Platform-wide: create a notification row for every user
        const users = await User.findAll({ attributes: ['id', 'tenantId'] });
        if (!users.length) return res.status(404).json({ status: false, msg: 'No users found' });
        const rows = users.map(u => ({ tenantId: u.tenantId, userId: u.id, title, body }));
        const created = await Notification.bulkCreate(rows);
        try {
            const io = getIO();
            io.emit('notification', { scope: 'platform', title, body, count: created.length });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: false, msg: err.message });
        }
        return res.status(201).json({ status: true, count: created.length });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, msg: err.message });
    }
};

/**
 * @desciption list my notifications
 * @route GET /api/notifications
 * @access Private 
 */
module.exports.listMyNotifications = async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    try {
        const where = {};
        if (typeof req.query.unread !== 'undefined') {
            const unread = String(req.query.unread).toLowerCase();
            if (['true', '1'].includes(unread)) where.isRead = false;
            else if (['false', '0'].includes(unread)) where.isRead = true;
        }

        const { rows, count } = await Notification.findAndCountAll({
            where,
            order: [['createdAt', 'DESC']],
            limit,
            offset,
        });
        const notifications = rows.map(row => ({
            id: row.id,
            title: row.title,
            body: row.body,
            isRead: row.isRead,
            createdAt: row.createdAt,
        }));


        return res.json({ status: true, data: rows, page, limit, total: count ,notifications});
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, msg: err.message });
    }
};

/**
 * @desciption mark notification as read
 * @route PATCH /api/notifications/:id/read
 * @access Private (User)
 */
module.exports.markRead = async (req, res) => {
    const userId = req.user?.id;
    const { id } = req.params;
    try {
        const notif = await Notification.findOne({ where: { id, userId } });
        if (!notif) return res.status(404).json({ status: false, msg: 'Notification not found' });

        notif.isRead = true;
        await notif.save();
        return res.json({ status: true, id: notif.id, isRead: notif.isRead });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, msg: err.message });
    }
};

/**
 * @desciption mark notification as unread
 * @route PATCH /api/notifications/:id/unread
 * @access Private (User)
 */
module.exports.markUnread = async (req, res) => {
    const userId = req.user?.id;
    const { id } = req.params;
    try {
        const notif = await Notification.findOne({ where: { id, userId } });
        if (!notif) return res.status(404).json({ status: false, msg: 'Notification not found' });

        notif.isRead = false;
        await notif.save();
        return res.json({ status: true, id: notif.id, isRead: notif.isRead });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, msg: err.message });
    }
};

/**
 * @route PATCH /api/notifications/mark-all-read
 * @access Private (User)
 * Marks all notifications as read for the current user.
 */
module.exports.markAllRead = async (req, res) => {
    const userId = req.user?.id;
    try {
        const [count] = await Notification.update(
            { isRead: true },
            { where: { userId, isRead: false } }
        );
        console.log(count);
        return res.json({ status: true, updated: count });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, msg: err.message });
    }
};
