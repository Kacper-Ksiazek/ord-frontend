#!/usr/bin/env bash
# Runs Storybook visual regression inside the pinned Playwright Linux image (linux/amd64), the same
# environment CI uses, so baselines are byte-stable across machines.
#
# Usage:
#   ./scripts/visual-docker.sh test      # compare stories against .storybook/__screenshots__
#   ./scripts/visual-docker.sh update    # (re)generate baselines, review the PNG diff in git
#
# Extra args are forwarded to vitest, e.g.:
#   ./scripts/visual-docker.sh test -- --project storybook-light
#
# The image tag MUST match the installed `playwright` version (also pinned in
# .github/workflows/ci.yml, job `visual`); this script fails fast on a mismatch.

set -euo pipefail

MODE="${1:-}"
shift || true

if [[ "${1:-}" == "--" ]]; then
	shift
fi

case "$MODE" in
	test) SCRIPT="test:visual" ;;
	update) SCRIPT="test:visual:update" ;;
	*)
		echo "Usage: $0 test|update [-- vitest args]" >&2
		exit 2
		;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# The container installs from bun.lock, so that is the version that matters.
PLAYWRIGHT_VERSION="$(grep -o '"playwright": \["playwright@[0-9][0-9.]*"' bun.lock | head -1 | sed -E 's/.*playwright@([0-9.]+)"/\1/' || true)"
if [[ -z "$PLAYWRIGHT_VERSION" ]]; then
	echo "Could not determine the playwright version from bun.lock." >&2
	exit 1
fi

PINNED_VERSION="$(grep -o 'playwright:v[0-9.]*-noble' .github/workflows/ci.yml | head -1 | sed -E 's/playwright:v([0-9.]+)-noble/\1/' || true)"
if [[ -z "$PINNED_VERSION" ]]; then
	echo "Could not find the playwright image tag in .github/workflows/ci.yml." >&2
	exit 1
fi

if [[ "$PLAYWRIGHT_VERSION" != "$PINNED_VERSION" ]]; then
	echo "bun.lock has playwright $PLAYWRIGHT_VERSION but ci.yml pins image v$PINNED_VERSION. Update the image tag." >&2
	exit 1
fi

IMAGE="mcr.microsoft.com/playwright:v${PINNED_VERSION}-noble"
BUN_VERSION="$(node -p "require('./package.json').packageManager.split('@')[1]")"

# The private @kacper-ksiazek registry needs a token with read:packages (see .npmrc).
if [[ -z "${GITHUB_TOKEN:-}" ]] && command -v gh >/dev/null 2>&1; then
	GITHUB_TOKEN="$(gh auth token 2>/dev/null || true)"
fi
if [[ -z "${GITHUB_TOKEN:-}" ]]; then
	echo "GITHUB_TOKEN (read:packages) is required to install dependencies in the container." >&2
	exit 1
fi

# node_modules lives in a named volume so the host's macOS binaries are never reused.
docker run --rm --platform linux/amd64 --ipc=host \
	-v "$ROOT":/work \
	-v ord-visual-node-modules:/work/node_modules \
	-v ord-visual-bun-cache:/root/.bun/install/cache \
	-w /work \
	-e CI=true \
	-e GITHUB_TOKEN \
	-e PUBLIC_API_URL="${PUBLIC_API_URL:-http://localhost:8080}" \
	-e BUN_VERSION="$BUN_VERSION" \
	-e SCRIPT="$SCRIPT" \
	"$IMAGE" \
	bash -euo pipefail -c '
		npm install -g "bun@${BUN_VERSION}" >/dev/null
		bun install --frozen-lockfile
		bun run "$SCRIPT" "$@"
	' bash "$@"
