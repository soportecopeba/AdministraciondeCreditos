const bcrypt = require('bcryptjs');

(async () => {
  const hash = await bcrypt.hash('User123!', 10);
  console.log(hash);
})();