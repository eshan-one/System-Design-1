// run.js
// Run: node run.js
// Prints QPS, peak QPS, and storage estimates for every app profile.

const profiles = require('./profiles');
const { estimate } = require('./estimate');

console.table(profiles.map(estimate));
