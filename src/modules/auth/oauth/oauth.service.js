import prisma from '../../../lib/prisma.js';
import { ApiError } from '../../../utils/ApiError.js';
import { issueTokens } from '../tokens.js';
import { providers } from './providers/index.js';

const usernameFromEmail = async (email) => {
  const base = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 25) || 'user';
  let candidate = base;
  let suffix = 0;

  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    suffix += 1;
    candidate = `${base}${suffix}`;
  }

  return candidate;
};

export const loginWithProvider = async (providerName, payload) => {
  const provider = providers[providerName];
  if (!provider) throw ApiError.badRequest(`Unsupported provider: ${providerName}`);

  const profile = await provider.verify(payload);

  const existingAccount = await prisma.oAuthAccount.findUnique({
    where: { provider_providerId: { provider: providerName, providerId: profile.providerId } },
    include: { user: true },
  });

  let user = existingAccount?.user;

  if (!user) {
    const existingUser = await prisma.user.findUnique({ where: { email: profile.email } });

    if (existingUser) {
      // Same email as an existing (e.g. password) account — link this provider to it.
      await prisma.oAuthAccount.create({
        data: { provider: providerName, providerId: profile.providerId, userId: existingUser.id },
      });
      user = existingUser;
    } else {
      const username = await usernameFromEmail(profile.email);
      user = await prisma.user.create({
        data: {
          email: profile.email,
          username,
          avatar: profile.avatar,
          oauthAccounts: {
            create: { provider: providerName, providerId: profile.providerId },
          },
        },
      });
    }
  }

  const { accessToken, refreshToken } = await issueTokens(user);
  const { password: _, ...safeUser } = user;

  return { user: safeUser, accessToken, refreshToken };
};
