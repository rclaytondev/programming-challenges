/* eslint-disable no-console, no-debugger */

import { Problem780 } from "./toriangulations.mjs";

console.time();
console.log(Problem780.toriangulations(10 ** 5, false).length === 22645124202);
console.timeEnd();
debugger;
