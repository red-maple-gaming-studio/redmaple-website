# API reference data

`src/data/api-reference.json` is what the pages under `/kit/docs/csharp-api/reference/` are built from. To make it again after the kit's Runtime code changes:

```
dotnet run -- "<kit repo>/TurnBased2DRPGKit/Assets/RedMapleGS/TurnBased2DRPGKit/Runtime" raw.json
python clean.py raw.json overrides.json ../../src/data/api-reference.json
```

- `Program.cs` reads every public type and its `///` comments. It only reads the kit.
- `clean.py` drops the team's own notes from the comments (wiki numbers, dates, "proposal", names). It stops with an error when a note is left, or when a rewrite in `overrides.json` no longer matches: fix `overrides.json`.
- `overrides.json` holds the build number, the rewrites, the short summaries and the texts of the pages drawn in Figma S21.

Run it in a copy outside the website folder, or delete `bin`, `obj` and `raw.json` afterwards.
