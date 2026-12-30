import { createHandlers } from '../server/demo-service.js';
export default { fetch(request) { return createHandlers().submit(request); } };
