#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Builds the Linux download for a release: dist/TalkingNews-Linux.tar.gz
# and dist/TalkingNews-Linux-Installer.sh.
#   bash scripts/make-linux-download.sh [TAG]     (default: the newest tag)
# The download holds the app's code from TAG. The starter "talking-news" at the top runs it.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:-$(git describe --tags --abbrev=0)}
OUT=dist; mkdir -p "$OUT"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
git archive --prefix=TalkingNews/ "$TAG" | tar x -C "$W"
rm -rf "$W/TalkingNews/tests/fixtures"
# Only the starter and the .sh scripts may be marked as programs.
find "$W/TalkingNews" -type f -exec chmod a-x {} +
chmod +x "$W/TalkingNews/talking-news" "$W/TalkingNews"/scripts/*.sh
tar czf "$OUT/TalkingNews-Linux.tar.gz" --owner=0 --group=0 --sort=name -C "$W" TalkingNews
cp scripts/linux-installer.sh "$OUT/TalkingNews-Linux-Installer.sh"
echo "Made $OUT/TalkingNews-Linux.tar.gz and $OUT/TalkingNews-Linux-Installer.sh from $TAG."
