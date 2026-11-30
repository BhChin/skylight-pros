#!/bin/bash
# Lighthouse (mobile) against a running production server: npm run build && npm start, then:
#   bash scripts/lighthouse.sh [baseUrl]
BASE=${1:-http://localhost:3000}
export CHROME_PATH=${CHROME_PATH:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
OUTDIR=${OUTDIR:-qa/lighthouse}; mkdir -p $OUTDIR
for p in / /services /projects /projects/kitchen-skylights /about /contact; do
  n=$(echo "$p" | sed 's#^/$#home#; s#^/##; s#/#_#g')
  npx lighthouse "$BASE$p" --quiet --chrome-flags="--headless=new" --form-factor=mobile --output=json --output=html --output-path="$OUTDIR/$n" >/dev/null 2>&1
  node -e "
const r=require('./'+'$OUTDIR/$n.report.json');const c=r.categories;const a=r.audits;
const s=['performance','accessibility','best-practices','seo'].map(k=>k.slice(0,4)+' '+Math.round(c[k].score*100)).join(' | ');
console.log('$p'.padEnd(28), s, '| LCP', a['largest-contentful-paint'].displayValue, '| CLS', a['cumulative-layout-shift'].displayValue, '| TBT', a['total-blocking-time'].displayValue);
for (const [k,x] of Object.entries(a)) if (x.score!==null && x.score<0.9 && !['informative','notApplicable','manual'].includes(x.scoreDisplayMode) && !k.startsWith('agent')) console.log('      -', k, x.score, x.displayValue||'');
"
done
