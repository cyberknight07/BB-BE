import jwt from 'jsonwebtoken';
import prisma from '../../lib/prisma.js';
import { config } from '../../config/index.js';

const signAccessToken = (userId, role) =>
  jwt.sign({ userId, role }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
  });

const signRefreshToken = (userId) =>
  jwt.sign({ userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });

const refreshTokenExpiry = () => {
  const [amount, unit] = [
    parseInt(config.jwt.refreshExpiresIn),
    config.jwt.refreshExpiresIn.slice(-1),
  ];
  const ms = unit === 'd' ? amount * 86400000 : unit === 'h' ? amount * 3600000 : amount * 60000;
  return new Date(Date.now() + ms);
};

export const issueTokens = async (user) => {
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: refreshTokenExpiry() },
  });

  return { accessToken, refreshToken };
};

export { signAccessToken };
