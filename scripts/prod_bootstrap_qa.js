#!/usr/bin/env node
/* eslint-disable no-console */

// Production synthetic customer/job writes were retired. Seed fixtures only in
// the protected feature/nexus QA Preview and its isolated QA Supabase project.
console.error('Disabled: production fixture writes are prohibited. Use the protected feature/nexus QA Preview.');
process.exitCode = 1;
