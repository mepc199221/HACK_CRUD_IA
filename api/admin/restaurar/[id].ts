import { handlers } from '../../../src/container.js';

export const POST = (request: Request) => handlers().restore(request);
