const jwt = require('jsonwebtoken');

const payload = {
  userId: "YOUR_USER_ID_HERE",
  role: "admin" // or "manager", "technician", "user"
};

const token = jwt.sign(payload, "YOUR_JWT_SECRET_HERE", { expiresIn: '1h' });

console.log(token);
