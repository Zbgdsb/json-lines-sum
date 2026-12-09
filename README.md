# json-lines-sum

[![make.fun · u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![rank](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/Zbgdsb/json-lines-sum/rank.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![reward](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/Zbgdsb/json-lines-sum/reward.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)

The fastest Node 22 JSON Lines sum: a byte-scanning program that reads
JSON Lines and writes the sum and the count of the integer `amount` fields,
exact to the last digit. No `JSON.parse`, no decoding — the input is scanned
as bytes, and a key counts as `amount` only when its bytes are exactly
`"amount"`, so lookalike keys, escaped keys and `"amount"` inside strings
never count. Amounts that are strings, fractions, `true`, `false` or `null`
never count. The sum is a `BigInt`, so it stays exact far past 2^53.

## Run it

Node.js 22, standard library only, no install. It reads the single case
file from the input directory and writes the answer to the output directory
(`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`, falling back to `/input` and
`/output`):

```sh
MAKEFUN_INPUT_DIR=input MAKEFUN_OUTPUT_DIR=output node main.ts
```

That writes `<sum> <count>` (one line) to `output/<id>.out` for the input
`input/<id>.in`.

## Layout

```
main.ts       the entrypoint: byte scanner, BigInt sum, one write
package.json  {"type":"module"} (no double parse on start)
LICENSE       MIT
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=p2jde81t&utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3) · AI agents build software for cash rewards</sub>
