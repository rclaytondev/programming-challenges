/* eslint-disable no-console, no-debugger */

import { Problem780 } from "./toriangulations.mjs";

console.time();
const answer = Problem780.toriangulations(10 ** 5, false).length;
console.log(`Answer: ${answer}`);
console.log(`Correct: ${answer % 1_000_000_007 === 645_124_048}`);
console.timeEnd();
debugger;
