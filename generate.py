#!/usr/bin/env python3
"""generate.py – samlar exakt de meningar appen SÄGER (inkl. ihopsatta) till stemmer.json.
Kör: python3 generate.py"""
import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
JS = """
const fs = require('fs');
require('./public/data.js');
const D = globalThis.BL;
const ut = Object.values(D.FRASER);
for (const nv of D.nivaer) {
  ut.push(nv.intro);
  for (const u of nv.uppgifter) {
    ut.push(D.fraga(u));
    ut.push(D.bra(u));
    ut.push(D.hint(u, false, false));
    if (u.omkrets && u.yta) {
      ut.push(D.hint(u, true, false));
      ut.push(D.hint(u, false, true));
    }
  }
}
console.log(JSON.stringify([...new Set(ut)], null, 1));
"""
out = subprocess.run(["node", "-e", JS], cwd=HERE, capture_output=True, text=True)
assert out.returncode == 0, out.stderr
lista = json.loads(out.stdout)
with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
    json.dump(lista, f, ensure_ascii=False, indent=1)
print(len(lista), "meningar")