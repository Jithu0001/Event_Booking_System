const jwt = require("jsonwebtoken");



function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "Unauthorized" });
  const [scheme, token] = header.split(" ");
  if (!token || scheme != "Bearer") return res.status(401).json("Invalid token");
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET,
    );
    req.user = {
      ...payload,
    };
    return next();
  } catch (err) {
    return res.status(401).json({message:"Invalid token"});
  }
}

module.exports = authenticate
