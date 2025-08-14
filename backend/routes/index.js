const router = require('express').Router();

//routes
const user = require('./user')
const tenant = require('./tenants')
const notifications = require('./notifications')

router.use('/user', user)
router.use('/tenant', tenant)
router.use('/notifications', notifications)

module.exports = router;
