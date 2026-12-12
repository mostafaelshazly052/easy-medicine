#!/usr/bin/env bash
# Deploy the Easy Medicine API worker and set its secrets and cron trigger.
# Needs: CF_API_TOKEN (Workers Scripts:Edit + Account Settings:Read), CF_ACCOUNT_ID,
#        GEMINI_API_KEY, GH_TOKEN (fine-grained, Actions: read and write on the repo).
set -euo pipefail
: "${CF_API_TOKEN:?}" "${CF_ACCOUNT_ID:?}" "${GEMINI_API_KEY:?}" "${GH_TOKEN:?}"
API=https://api.cloudflare.com/client/v4
NAME=easy-medicine-api
DIR=$(cd "$(dirname "$0")" && pwd)

echo "-- upload worker"
curl -sS -X PUT "$API/accounts/$CF_ACCOUNT_ID/workers/scripts/$NAME" \
  -H "Authorization: Bearer $CF_API_TOKEN" \
  -F "metadata={\"main_module\":\"worker.js\",\"compatibility_date\":\"2025-09-01\"};type=application/json" \
  -F "worker.js=@$DIR/worker.js;type=application/javascript+module" | tee /tmp/cf-upload.json | jq -c '{success,errors}'

echo "-- secrets"
# the secrets endpoint wants JSON, so set them one at a time through a temp file
python3 - "$CF_ACCOUNT_ID" "$NAME" <<'PY'
import json, os, subprocess, sys
acc, name = sys.argv[1], sys.argv[2]
tok = os.environ['CF_API_TOKEN']
for k in ('GEMINI_API_KEY', 'GH_TOKEN'):
    body = json.dumps({'name': k, 'text': os.environ[k], 'type': 'secret_text'})
    r = subprocess.run(['curl','-sS','-X','PUT',
        f'https://api.cloudflare.com/client/v4/accounts/{acc}/workers/scripts/{name}/secrets',
        '-H', f'Authorization: Bearer {tok}', '-H', 'content-type: application/json',
        '--data-binary', body], capture_output=True, text=True)
    try:
        j = json.loads(r.stdout)
        print(k, 'set' if j.get('success') else j.get('errors'))
    except Exception:
        print(k, 'unexpected', r.stdout[:200])
PY

echo "-- cron trigger"
curl -sS -X PUT "$API/accounts/$CF_ACCOUNT_ID/workers/scripts/$NAME/schedules" \
  -H "Authorization: Bearer $CF_API_TOKEN" -H 'content-type: application/json' \
  --data '{"schedules":[{"cron":"*/10 * * * *"}]}' | jq -c '{success,errors,result}'

echo "-- enable workers.dev"
curl -sS -X POST "$API/accounts/$CF_ACCOUNT_ID/workers/scripts/$NAME/subdomain" \
  -H "Authorization: Bearer $CF_API_TOKEN" -H 'content-type: application/json' \
  --data '{"enabled":true}' | jq -c '{success,errors,result}'
