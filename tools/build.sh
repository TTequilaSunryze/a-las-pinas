#!/bin/bash
# Une todo en UN solo archivo HTML: dist/party-con-los-pibes.html
cd "$(dirname "$0")/.."
{
  sed '/<!--STYLE-->/,$d' src/index.html
  echo '<style>'; cat src/style.css; echo '</style>'
  sed '1,/<!--STYLE-->/d;/<!--SCRIPT-->/,$d' src/index.html
  echo '<script>'; echo '(function(){"use strict";'; cat src/[0-9]*.js; echo '})();'; echo '</script>'
  sed '1,/<!--SCRIPT-->/d' src/index.html
} > dist/party-con-los-pibes.html
wc -c dist/party-con-los-pibes.html
