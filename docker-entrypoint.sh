#!/bin/sh
set -e
# push schema (idempotent for MVP) and seed if empty
npx prisma db push --skip-generate || true
node -e "require('fs').accessSync('prisma/seed.ts')" 2>/dev/null || true
# seed only when no institutions
node - <<'NODE'
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.institution.count().then(c => { if(c===0){ console.log('DB vacía: ejecute seed manualmente (npm run prisma:seed)'); } process.exit(0); }).catch(()=>process.exit(0));
NODE
exec node server.js
