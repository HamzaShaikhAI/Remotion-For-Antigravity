const path = require('path');
const { handleHybridRenderCli } = require('../bin/rea-hyperframes');

if (require.main === module) {
  const ok = handleHybridRenderCli(['hyperframes-reel', ...process.argv.slice(2)]);
  process.exit(ok ? 0 : 1);
}
