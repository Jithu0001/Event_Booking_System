function authorize(...allowedRoles) {
  if (allowedRoles.length === 0) throw new Error('requireRole() needs at least one role');
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({message:"Unauthorized!!"})
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({message:'Unauthorized!!'});
    }
    return next();
  };
}
module.exports = authorize;