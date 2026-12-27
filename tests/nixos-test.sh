#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Tests the Linux download's Nix path in a private container with Nix (no nixpkgs channel):
# the starter's installer builds Talking News with Nix and adds it to the profile,
# then the installed app runs its self-test on a hidden screen inside the container.
#   nix-shell -p podman --run 'bash tests/nixos-test.sh'
set -euo pipefail
cd "$(dirname "$0")/.."
podman run --rm -v "$PWD/dist:/dist:ro" -v "$PWD/tests/fixtures:/fixtures:ro" docker.io/nixos/nix bash -c '
set -e
export NIX_CONFIG="sandbox = false
filter-syscalls = false
experimental-features = nix-command flakes"
cd /tmp && tar xzf /dist/TalkingNews-Linux.tar.gz
bash TalkingNews/scripts/build-linux.sh 2>&1 | grep -v "^copying\|^building\|^these\|^  /nix" | tail -4
command -v talking-news || ls ~/.nix-profile/bin
nix-shell -I nixpkgs=https://github.com/NixOS/nixpkgs/archive/nixos-unstable.tar.gz -p xvfb dbus --run "Xvfb :5 -nolisten tcp >/dev/null 2>&1 & sleep 3; DISPLAY=:5 NO_AT_BRIDGE=1 TN_SILENT=1 TN_SELFTEST=1 TN_FAKE_NET=/fixtures dbus-run-session --config-file=\$(dirname \$(dirname \$(command -v dbus-daemon)))/share/dbus-1/session.conf -- talking-news 2>&1 | grep -v Gtk-WARNING | tail -8" 2>&1 | grep -v "^copying\|^these\|^  /nix\|^building\|^unpacking" | tail -12
echo "Piper in the Nix build: $(grep -ao "piper-tts[^/]*/bin/piper" $(readlink -f $(command -v talking-news)) | head -1)"
'
