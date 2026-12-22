import { handlers } from '../../src/container.js';

export const GET = (request: Request) => handlers().listDeleted(request);
