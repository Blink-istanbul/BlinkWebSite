#!/bin/bash
# Re-renders every BLINK demo visual. Usage: PY=/path/to/python BLINK_CGI_OUT=./out ./render_all.sh [stills|seq]
cd "$(dirname "$0")"; PY=${PY:-python3}
q() { "$PY" "$@" 2>&1 | grep -E "RENDERED|SEQUENCE|Error|Traceback"; }
stills() {
  for s in perfume darkmatter coffee; do q scenes_a.py still $s; done
  for s in car track skin watch; do q scenes_b.py still $s; done
  for s in hunger afterearth device elsewhere little; do q scenes_c.py still $s; done
  q scenes_a.py process perfume
  for s in gravity city planet time coffee water mars burger; do q scenes_d.py still $s; done
}
seqs() {
  for s in perfume darkmatter coffee; do q scenes_a.py seq $s; done
  for s in car track watch skin; do q scenes_b.py seq $s; done
  for s in hunger device afterearth elsewhere little; do q scenes_c.py seq $s; done
  q scenes_d.py seq gravity
}
case "$1" in stills) stills;; seq) seqs;; *) stills; seqs;; esac
