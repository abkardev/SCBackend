const crypto = require('crypto');
const User   = require('../models/User');
const { signToken } = require('../middleware/auth');

// ─── Register ─────────────────────────────────────────────────────────────────
// FIRST user ever → becomes superadmin, auto-approved (clinic bootstrap).
// ALL subsequent registrations → go to pending status, await superadmin/admin approval.
// No token required — anyone can self-register; the approval step is the security gate.
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        message: 'Email already registered',
        messageAr: 'البريد الإلكتروني مسجل مسبقاً',
      });
    }

    const count   = await User.countDocuments();
    const isFirst = count === 0;

    // First ever user becomes superadmin and is immediately approved (setup mode)
    const user = await User.create({
      name,
      email,
      password,
      role:   isFirst ? 'superadmin' : (role || 'admin'),
      status: isFirst ? 'approved'   : 'pending',
    });

    res.status(201).json({
      message:   isFirst
        ? 'Superadmin account created. You can now log in.'
        : 'Registration submitted successfully. Your account is pending approval by an administrator.',
      messageAr: isFirst
        ? 'تم إنشاء حساب المشرف العام. يمكنك الآن تسجيل الدخول.'
        : 'تم إرسال طلب التسجيل بنجاح. حسابك في انتظار موافقة المشرف.',
      pending:   !isFirst,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({
        message:   'Invalid email or password',
        messageAr: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      });
    if (user.status === 'pending')
      return res.status(403).json({
        message:   'Account awaiting approval from an administrator.',
        messageAr: 'حسابك في انتظار موافقة المشرف. سيتم إخطارك عند التفعيل.',
      });
    if (user.status === 'rejected')
      return res.status(403).json({
        message:   'Your account registration was rejected.',
        messageAr: 'تم رفض طلب تسجيلك. تواصل مع الإدارة للمزيد.',
      });
    if (user.status === 'suspended')
      return res.status(403).json({
        message:   'Your account has been suspended.',
        messageAr: 'تم تعليق حسابك. تواصل مع المشرف.',
      });

    // Use findByIdAndUpdate to avoid triggering pre-save hook on lastLogin
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    const token = signToken(user._id);
    res.json({ token, user: user.toSafeObject() });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── Me ───────────────────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  res.json(req.user.toSafeObject ? req.user.toSafeObject() : req.user);
};

// ─── Forgot password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: 'No account with that email' });

    const token  = crypto.randomBytes(32).toString('hex');
    const hashed = crypto.createHash('sha256').update(token).digest('hex');

    // Use updateOne to avoid pre-save hook
    await User.updateOne({ _id: user._id }, {
      resetPasswordToken:   hashed,
      resetPasswordExpires: Date.now() + 60 * 60 * 1000,
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    console.log(`[DEV] Reset URL for ${user.email}: ${resetUrl}`);
    res.json({ message: 'Password reset link sent', resetUrl });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── Reset password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user   = await User.findOne({
      resetPasswordToken:   hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ message: 'Token is invalid or expired' });

    // Must use save() here so the pre-save hook hashes the new password
    user.password             = req.body.password;
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successful.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── List users ───────────────────────────────────────────────────────────────
exports.getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.role)   filter.role   = req.query.role;
    const users = await User.find(filter)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── Approve / reject / suspend ───────────────────────────────────────────────
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'superadmin' && req.user.role !== 'superadmin')
      return res.status(403).json({ message: 'Cannot modify superadmin' });

    const update = { status };
    if (status === 'approved') { update.approvedBy = req.user._id; update.approvedAt = new Date(); }

    // findByIdAndUpdate bypasses pre-save → no accidental password rehash
    const updated = await User.findByIdAndUpdate(req.params.id, update, { new: true })
      .select('-password -resetPasswordToken -resetPasswordExpires');

    await req.log('UPDATE_USER_STATUS', 'User', user._id, { status, targetUser: user.email });
    res.json({ message: `User ${status}`, user: updated });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── Change role — THE FIXED VERSION ─────────────────────────────────────────
// Root cause of "fails on second change": findById + save() triggers the pre-save
// password hash hook even with validateBeforeSave:false in some Mongoose versions.
// Fix: use findByIdAndUpdate which NEVER touches the pre-save hook.
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['superadmin', 'admin', 'doctor'].includes(role))
      return res.status(400).json({ message: 'Invalid role' });

    const target = await User.findById(req.params.id).select('-password');
    if (!target) return res.status(404).json({ message: 'User not found' });

    if ((role === 'superadmin' || target.role === 'superadmin') && req.user.role !== 'superadmin')
      return res.status(403).json({ message: 'Only superadmin can manage superadmin roles' });

    // Use $set via findByIdAndUpdate — zero risk of triggering password hash
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role } },
      { new: true, runValidators: false }   // runValidators:false avoids minlength on password field
    ).select('-password -resetPasswordToken -resetPasswordExpires');

    await req.log('UPDATE_USER_ROLE', 'User', target._id, { newRole: role, oldRole: target.role, targetUser: target.email });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ─── Delete user ──────────────────────────────────────────────────────────────
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await req.log('DELETE_USER', 'User', user._id, { targetUser: user.email });
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
