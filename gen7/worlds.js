// worlds.js: every made-up, long-gone, enormous, travelling, future and tiny kind of place in one list
import { LEGEND, ELDER } from './realms.js';
import { COLOSSAL, ROVING } from './colossal.js';
import { FUTURE, TINY } from './strange.js';
export const REALMS = { ...LEGEND, ...ELDER, ...COLOSSAL, ...ROVING, ...FUTURE, ...TINY };
