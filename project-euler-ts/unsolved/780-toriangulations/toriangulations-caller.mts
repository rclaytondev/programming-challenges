/* eslint-disable no-console, no-debugger */

import { Problem780 } from "./toriangulations.mjs";

console.time();
console.log(Problem780.toriangulations(10 ** 3, false).length);
console.timeEnd();
console.log(`valid: ${Problem780.numValid}`);
console.log(`invalid: ${Problem780.numInvalid}`);
debugger;
