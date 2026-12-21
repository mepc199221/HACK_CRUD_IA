import { handlers } from '../../src/container.js';

export const GET = (request: Request) => handlers().get(request);
export const PATCH = (request: Request) => handlers().update(request);
export const DELETE = (request: Request) => handlers().remove(request);
