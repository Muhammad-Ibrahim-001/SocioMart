#!/bin/bash
MSG=$(git log -1 --pretty=%B)
if [[ "$MSG" == *"CartContext"* ]] || [[ "$MSG" == *"Resident browsing"* ]] || [[ "$MSG" == *"Remove check email"* ]]; then
    git commit --amend --author="Aayanahmad06 <Aayanahmad2k6@gmail.com>" --no-edit
fi
