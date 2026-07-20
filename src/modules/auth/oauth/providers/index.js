import * as google from './google.js';

// To add a new provider: create providers/<name>.js exporting an async
// verify(payload) -> { providerId, email, name, avatar }, then register it here.
export const providers = {
  google,
};
