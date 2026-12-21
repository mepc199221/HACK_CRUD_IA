import { handlers } from '../../src/container.js';

export const GET = () => handlers().list();
export const POST = (request: Request) => handlers().create(request);
