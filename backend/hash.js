const bcrypt = require('bcryptjs');

(async () => {
  const hash = await bcrypt.hash('Blanca12.', 10);
  console.log(hash);
})();