const router = require('express').Router();

//controllers
const { login, refresh, logout, register, superAdminLogin } = require('../controllers/user');

//middlewars
const verifyUser = require('../middlewars/verifyUser');
const requireRole = require('../middlewars/rbac');

router.post('/login', login);
router.post('/refresh', refresh);

router.use(verifyUser)
router.post('/logout', logout);
router.post('/register', requireRole('SuperAdmin'), register);


module.exports = router;
