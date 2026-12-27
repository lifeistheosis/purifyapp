#!/usr/bin/env bash
cd /home/user/check/mine
for d in 2026-12-28 2026-12-29 2026-12-30 2026-12-31 2027-01-01 2027-01-02 2027-01-03; do DAYSET=${d}T15:00:00Z bash serve.sh; DAY=${d}T15:00:00Z node freeweek.mjs; done
