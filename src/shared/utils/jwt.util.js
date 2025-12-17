const jwt = require('jsonwebtoken');

class JwtUtil {
  constructor(secret) {
    this.secret = secret || process.env.JWT_SECRET || 'secret-key';
  }

  generate(payload, expiresIn = '20m') {
    return jwt.sign(payload, this.secret, { expiresIn });
  }

  verify(token) {
    return jwt.verify(token, this.secret);
  }
}

module.exports = JwtUtil;