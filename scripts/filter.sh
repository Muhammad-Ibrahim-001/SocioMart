#!/bin/bash
git filter-branch -f --env-filter '
if [ "$GIT_COMMIT" = "39579db98cd3143dc7ec4a69ab4134a5efc21170" ] || [ "$GIT_COMMIT" = "dc545906fc8fca4e162380dbc35a5a5a2bd6e58e" ] || [ "$GIT_COMMIT" = "8c5c0e08c1b7dcf6d1d49d0ffc5cd4da23a35905" ]; then
    export GIT_AUTHOR_NAME="Aayanahmad06"
    export GIT_AUTHOR_EMAIL="Aayanahmad2k6@gmail.com"
fi
' HEAD~10..HEAD
