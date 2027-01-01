#!/usr/bin/env bash
# Whether the author of a pull request has agreed to CLA.md: the sentence at its end, in a comment of their own here or in an earlier pull request.
# Needs GH_TOKEN, AT (owner/repo), PR (its number). DRY=1 only prints.
set -euo pipefail
NAME='Contributor Agreement'
SAYS='I have read the Contributor Agreement \(CLA\.md, version 1\.0\) and I agree to it'
FOUNDERS=' christosporios dionyziz '
# They agreed by mail, which GitHub cannot see: their names, with a space on both sides.
ELSEWHERE=' '

read -r who kind sha < <(gh api "repos/$AT/pulls/$PR" --jq '"\(.user.login) \(.user.type) \(.head.sha)"')
# Whoever explains the sentence quotes it: only a line that begins with it counts, with or without the > of CLA.md
said() { gh api --paginate "repos/$AT/issues/$1/comments" --jq ".[] | select(.user.login == \"$who\") | .body" | grep -qE "^>? *$SAYS"; }
agreed() {
  [[ $kind == Bot || $FOUNDERS == *" $who "* || $ELSEWHERE == *" $who "* ]] && return
  said "$PR" && return
  for n in $(gh api -X GET search/issues -f q="repo:$AT is:pr author:$who commenter:$who \"I have read the Contributor Agreement\"" --jq '.items[].number'); do said "$n" && return; done
  return 1
}
if agreed; then state=success text='Agreed'; else state=failure text='The sentence at the end of CLA.md is missing, as a comment'; fi
echo "#$PR by $who: $state"
[ -n "${DRY:-}" ] && exit 0
gh api "repos/$AT/statuses/$sha" -f state=$state -f context="$NAME" -f description="$text" -f target_url="https://github.com/$AT/blob/main/CLA.md" > /dev/null
MARK='<!-- agreement -->'
if [ $state = failure ] && ! gh api --paginate "repos/$AT/issues/$PR/comments" --jq '.[].body' | grep -qF "$MARK"; then
  gh pr comment "$PR" --repo "$AT" --body "$MARK
Ευχαριστούμε, @$who! Για να μπει αυτό στο παιχνίδι, χρειάζεται πρώτα να συμφωνήσεις με το [Contributor Agreement](https://github.com/$AT/blob/main/CLA.md), μία φορά για όλα σου τα pull requests. Διάβασέ το και, αν συμφωνείς, γράψε εδώ σε σχόλιο, με το όνομά σου:

\`\`\`
I have read the Contributor Agreement (CLA.md, version 1.0) and I agree to it, also for everything I have contributed before. My name is [full name].
\`\`\`

*Thank you! Before this can be merged, please read the agreement and, if you agree, post the sentence above as a comment here, with your name. Once is enough for all your pull requests.*"
fi
