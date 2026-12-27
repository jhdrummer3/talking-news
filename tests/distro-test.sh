#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Tests the Linux download in a private container (rootless Podman): unpack
# TalkingNews-Linux.tar.gz as a normal user and start it. The starter installs
# what is missing with the system's package manager (sudo), adds the Piper engine,
# then the app runs its self-test on a hidden screen inside the container.
#   nix-shell -p podman --run 'bash tests/distro-test.sh debian:stable [voice.onnx]'
set -euo pipefail
cd "$(dirname "$0")/.."
IMG=$1; VOICE=${2:-}
case $IMG in
  debian*|ubuntu*) PREP="export DEBIAN_FRONTEND=noninteractive; apt-get update -qq && apt-get install -y -qq sudo curl ca-certificates xvfb dbus procps >/dev/null" ;;
  fedora*) PREP="dnf install -y -q sudo curl xorg-x11-server-Xvfb dbus-daemon procps-ng findutils >/dev/null" ;;
  archlinux*) PREP="pacman -Syu --noconfirm --needed sudo curl xorg-server-xvfb dbus procps-ng >/dev/null" ;;
  *) echo "unknown image"; exit 1 ;;
esac
VOL=(); [ -n "$VOICE" ] && VOL=(-v "$VOICE:/voice.onnx:ro" -v "$VOICE.json:/voice.onnx.json:ro")
podman run --rm -v "$PWD/dist:/dist:ro" -v "$PWD/tests/fixtures:/fixtures:ro" "${VOL[@]}" "docker.io/library/$IMG" bash -c "
set -e
$PREP
useradd -m t; echo 't ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/t
su - t -c '
  cd /tmp && tar xzf /dist/TalkingNews-Linux.tar.gz
  Xvfb :5 -screen 0 1024x768x24 -nolisten tcp >/dev/null 2>&1 & sleep 2
  export DISPLAY=:5 NO_AT_BRIDGE=1 TN_SILENT=1 TN_SELFTEST=1 TN_FAKE_NET=/fixtures
  dbus-run-session -- ./TalkingNews/talking-news 2>&1 | grep -E \"SELFTEST|Error|error:|Installing|Installed|Piper|missing\" | grep -v Gtk-WARNING
  echo \"menu entry: \$(ls ~/.local/share/applications)\"
  echo \"Piper: \$(~/.local/share/talking-news/piper/piper --help >/dev/null 2>&1 && echo runs || echo missing)\"
  if [ -f /voice.onnx ]; then echo \"Good morning from Talking News.\" | ~/.local/share/talking-news/piper/piper --model /voice.onnx --output_file /tmp/v.wav >/dev/null 2>&1; echo \"Piper made a recording of \$(stat -c %s /tmp/v.wav 2>/dev/null || echo 0) bytes\"; fi
'
"
