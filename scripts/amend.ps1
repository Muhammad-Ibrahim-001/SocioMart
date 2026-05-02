$msg = git log -1 --pretty=%B
if ($msg -match "CartContext" -or $msg -match "Resident browsing" -or $msg -match "Remove check email") {
    git commit --amend --author="Aayanahmad06 <Aayanahmad2k6@gmail.com>" --no-edit
}
