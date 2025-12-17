const bcrypt = require('bcryptjs');

class BcryptUtil {
  async hash(password, saltRounds = 10) {
    return bcrypt.hash(password, saltRounds);
  }

  async compare(password, hash) {
    return bcrypt.compare(password, hash);
  }
}

module.exports = BcryptUtil;