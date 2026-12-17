# Tractor strategy league

From the game root with Node 24, Python and NumPy, run the following. The two shards of each stage can run concurrently.

```sh
D=$(mktemp -d)
for stage in screen tune confirm final release mixed; do
  for shard in 0 1; do
    node research/league.cjs "$stage" "$shard" > "$D/$stage$shard.jsonl"
  done
done
python3 research/report.py "$D"
```

Each row is one complete match. The first team's parity is side. Both directions share the initial seat and deck schedule. Subsequent banker changes and match length follow actual play. All matches allow compound throws. Half use the bottom reveal fallback. The mixed stage fixes one Medium on each team and alternates which seats vary across seeds.

The report prints stage, strategy labels, wins, matches, percent, 95% paired bootstrap interval, sweeps, splits, losses in both directions, wins per seating and deals. For older labels see the stage-specific mappings in league.cjs. In screen and tune, hard denotes original v0.1.0 Hard. In confirm and release it denotes the selected v0.2.0 policy. The final stage tests the control variant. Release is the held-out check.

Plan changes bottom allocation and group preservation. Count adds unseen suit and pair information. Infer adds per-seat void and pair evidence. Throw adds combined leads checked against unseen groups. Control adds more active trump management. Tempo adds further lead and point adjustments. For calibration, basic tried ignoring high-card ceilings and simple favors high leads while retaining the original follow logic.

## v0.2.0 release check

In 250 fresh seed pairs per matchup with throws always allowed, Hard beat Medium in 290/500 matches (58.0%, 95% paired interval 53.4–62.4%). Medium beat Easy in 375/500 (75.0%, 71.0–78.8%). Hard beat Easy in 422/500 (84.4%, 81.0–87.6%). These are full automated matches, not human win rates. Both members of each team used the same difficulty. With one Medium on both teams, swapping just the other seat from Medium to Hard produced 113/200 wins (56.5%, 49.5–63.5%).

Hard uses the throw strategy. It had the better average against the four comparison opponents in the two 1,600-match panels (995 wins versus 959 for control), but their direct results were close. The panels used separate seed sets. There is no clear winner between those two on direct play alone. Medium reproduces the original Hard policy under the new rules. Easy uses simple.
