module.exports = function requireRole(...allowed) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ status: false, msg: 'Unauthorized' });
    if (!allowed.includes(role)) return res.status(403).json({ status: false, msg: 'Forbidden' });
    next();
  };
};
