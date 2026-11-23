/* eslint-disable no-console, no-debugger */

import { Problem780 } from "./toriangulations.mjs";

console.time();
const answer = Problem780.toriangulations(5 * 10 ** 5, 1_000_000_007);
console.log(`Answer: ${answer}`);
console.log(`Correct: ${answer === 651_026_911_684 % 1_000_000_007}`);
console.timeEnd();
debugger;
