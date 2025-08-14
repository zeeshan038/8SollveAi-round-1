//Models
const Tenant = require('../models/tenants');

/**
 * @desciption create tenant
 * @route POST /api/user/tenants
 * @access Private
 */
module.exports.createTenant = async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ status: false, msg: 'name is required' });
    try {
      const existing = await Tenant.findOne({ where: { name } });
      if (existing) return res.status(409).json({ status: false, msg: 'Tenant already exists' });
      const tenant = await Tenant.create({ name });
      return res.status(201).json({ status: true, tenant });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ status: false, msg: err.message });
    }
};

/**
 * @desciption get all tenants
 * @route GET /api/user/tenants
 * @access Private
 */
module.exports.getAllTenants = async (req, res) => {
    try {
      const tenants = await Tenant.findAll();
      return res.status(200).json({ status: true, tenants });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ status: false, msg: err.message });
    }
};