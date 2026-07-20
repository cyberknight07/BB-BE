import { OAuth2Client } from 'google-auth-library';
import { config } from '../../../../config/index.js';
import { ApiError } from '../../../../utils/ApiError.js';

const client = new OAuth2Client(config.oauth.google.clientId);

// payload: { credential } — the ID token from Google's "Sign in with Google" button
export const verify = async ({ credential }) => {
  if (!credential) throw ApiError.badRequest('Missing Google credential');

  let ticket;
  try {
    ticket = await client.verifyIdToken({
      idToken: credential,
      audience: config.oauth.google.clientId,
    });
  } catch {
    throw ApiError.unauthorized('Invalid Google credential');
  }

  const payload = ticket.getPayload();
  if (!payload?.email) throw ApiError.unauthorized('Google account has no email');

  return {
    providerId: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified,
    name: payload.name,
    avatar: payload.picture,
  };
};
