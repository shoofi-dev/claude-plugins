#!/bin/sh
# Run the agent compliance tests (claude plugin eval) for shoofi-domains.
#
#   sh plugins/shoofi-domains/evals/run.sh                 # every case, 3 runs each (~$15)
#   sh plugins/shoofi-domains/evals/run.sh --runs 1        # one run each (~$5)
#   sh plugins/shoofi-domains/evals/run.sh --case 'no-new-cvv-*'
#
# Extra arguments go straight to `claude plugin eval`. Each run is a real Claude session on
# your own login, so it costs money: the default ceiling below stops a runaway at $25.
#
# Why the copy: the runner refuses a plugin whose git repo has many linked worktrees
# ("registers more linked worktrees than can be screened"), and our clone has dozens.
# A plain copy outside git has none. A fresh CI clone would not need it.
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd)
TMP=$(mktemp -d "${TMPDIR:-/tmp}/shoofi-domains-eval.XXXXXX")
cp -R "$HERE" "$TMP/shoofi-domains"
rm -rf "$TMP/shoofi-domains/evals/results"
cd "$TMP/shoofi-domains"
claude plugin eval . --ablation none --no-publish --trust-plugin -j 6 --max-cost-usd 25 "$@"
echo "Results and report: $TMP/shoofi-domains/evals/results/"
