const router = require('express').Router();

//controllers
const { createTenant, getAllTenants } = require('../controllers/tenant');

//middlewars
const requireRole = require('../middlewars/rbac');
const verifyUser = require("../middlewars/verifyUser");

router.use(verifyUser)
router.post('/create', requireRole('SuperAdmin'), createTenant);
router.get('/all', requireRole('SuperAdmin'), getAllTenants);

module.exports = router;
