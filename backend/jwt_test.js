require('dotenv').config();
const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET;
console.log('JWT Secret:', secret);

const payload = { userId: 1, name: 'Andi' };
const token = jwt.sign(payload, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '24h' });

console.log('Generated JWT Token:', token);

try {
    const decoded = jwt.verify(token, secret);
    console.log('Decoded payload:', decoded);
} catch (err) {
    console.error('Token verification failed:', err.message);
}
