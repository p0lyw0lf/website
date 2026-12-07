---
title: "Very Strange flatpak + KDE + nix home-manager Linux Moment"
description: "I hope by documenting this, I can help someone else out."
tags: ["nix", "devops"]
published: 1796612164
mastodon: "https://social.treehouse.systems/@PolyWolf/117742775459658965"
bluesky: "at://did:plc:bmuca5i6atczdbccgzeqwcl4/app.bsky.feed.post/3n42djbid5s2p"
---

So!! Recently, I updated home-manager from 26.05 to 26.11, and it broke all the desktop applications I had installed on KDE using flatpak. This was a pain in the ass & a half to debug, so I hope by explaining everything very clearly can help someone else understand & fix this the same way I did.

**TL;DR**: set your login shell to bash instead of zsh (and set your terminal to launch zsh if you want it still)

---

For desktop applications installed via flatpak, you need flatpak directories on `XDG_DATA_DIRS` as understood by KDE Plasma. flatpak adds its paths to `XDG_DATA_DIRS` in two places: `/etc/profile.d/flatpak.sh` & `/usr/lib/systemd/user-environment-generator/60-flatpak`. (Technically more, but these are the only two that can take effect for Plasma under Wayland.)

The first file, `/etc/profile.d/flatpak.sh`, is only read by bash, not zsh. The second file, `/usr/lib/systemd/user-environment-generator/60-flatpak`, is used by systemd to set the environment.

Updating home-manager from 26.05 to 26.11 starts making the login shell set `XDG_DATA_DIRS`. Plasma splats the variables from the login shell into systemd. The method by which Plasma sets the variables is an override for anything that systemd sets itself automatically.

The update broke things because previously, there was no `XDG_DATA_DIRS` in the login shell environment, and the thing flatpak installed in systemd made its way into the user session. But now that there is `XDG_DATA_DIRS` set the login shell, Plasma will force systemd to always use that instead.

That's why my preferred solution was just to change the login shell. I can change the shell I use in the terminal much more easily than I can attempt to port `/etc/profile.d/flatpak.sh` to zsh. This also makes any future issues less likely, because other things besides flatpak might also assume bash over zsh for their hooks too.

---

Overall I am very disappointed I had to spend 4 hours on this :( This is the first time I've had a big trouble on my Debian setup. The average Linux user probably encounters other stuff like this on the regular (I usually avoid because I know). This flavor of fractal spaghetti mess is very frustrating and adds to  Linux's poor reputation. Things shouldn't break!!!! 2026 was so close to being Year Of The Linux Desktop...