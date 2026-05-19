const AuditLog = require('../models/AuditLog');

/**
 * Attach req.log() helper so any controller can log an action.
 */
exports.attachLogger = (req, res, next) => {
  req.log = async (action, entity, entityId, details, status = 'success') => {
    try {
      await AuditLog.create({
        userId: req.user?._id,
        userName: req.user?.name,
        userEmail: req.user?.email,
        action,
        entity,
        entityId: entityId?.toString(),
        details,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent'],
        status,
      });
    } catch (err) {
      console.error('Audit log error:', err.message);
    }
  };
  next();
};
