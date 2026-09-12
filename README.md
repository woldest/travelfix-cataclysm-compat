# travelfix-cataclysm-compat

A Forge 1.20.1 coremod that repairs **T.O Magic 'n Extras**
(`com.gametechbc.traveloptics`) references to
**L_Ender's Cataclysm** classes/fields that were renamed or removed in
Cataclysm 3.17+. T.O Magic 'n Extras was built against Cataclysm ~3.16;
running it against a current Cataclysm (3.31+) throws
`NoSuchMethodError`/`NoClassDefFoundError` on the affected classes without
this fix.

This is a coremod (ASM bytecode transform via a JavaScript transformer,
Forge's `ICoreModProvider` mechanism) rather than Mixin, since the target
mod (T.O) isn't itself designed to be mixed into and the breakage is
purely mechanical renames/signature changes on the Cataclysm side.

## What it fixes

12 known broken references, in three categories:

1. **Plain renames** (particle "Options" classes, `Boltstrike_Entity` →
   `Bolt_strike_Entity`, `DungeonEyeItem` package move) — straightforward
   string remap of `NEW`/`ANEWARRAY`/`CHECKCAST`/`INSTANCEOF`/`INVOKE*`/
   `GETFIELD`/`PUTFIELD`/`GETSTATIC`/`PUTSTATIC`/`LDC` operands across all
   affected classes.
2. **`CircleLightningParticle$CircleData` → `CircleLightningParticleOptions`**
   — the new constructor gained a leading `float` parameter. Finds each
   `NEW`+`DUP`+`<init>` call site, inserts `FCONST_0` for the new arg, and
   repoints the constructor call.
3. **`RingParticle$RingData` → `RingParticleOptions`** — color channels
   went from `float` (0.0–1.0) to `int` (0–255), and the trailing behavior
   `enum` became a plain `int` ordinal. Walks backward from each
   constructor call site to rewrite the color and enum arguments in place.
4. **Two `CMConfig` fields removed outright**
   (`HarbingerLightFire`, `HarbingerHealingMultiplier`) — no renamed
   equivalent exists anymore, so reads of these fields are stubbed to safe
   defaults (`false` / `1.0`) instead of crashing.

All 12 target classes are marked `optional: true`, so this coremod is a
no-op (and harmless) if T.O Magic 'n Extras isn't installed.

## Why a coremod and not a datapack/config change

The breakage is in T.O's own compiled bytecode calling constructors and
reading fields that no longer exist on the Cataclysm side — there's no
data-driven layer to patch here, only bytecode.

## Building

No Gradle project — just one small Forge `@Mod` class plus a JS coremod
(interpreted at runtime by Forge, not compiled). To rebuild after editing:

```
javac -cp <path-to-forge-and-log4j-jars-on-your-classpath> \
      -d out src/com/buldog/travelfix/TravelFixMod.java
python3 build_jar.py
```

`build_jar.py` currently hardcodes an output path under a specific local
Minecraft instance — edit `OUT_JAR`/`OLD_JAR` at the top of the script (or
just copy the resulting jar from wherever it lands) before using this on
a different machine.

## Compatibility

Built and tested against Minecraft 1.20.1, Forge 47.x, T.O Magic 'n
Extras (current CurseForge build as of testing) and L_Ender's Cataclysm
3.31. If either mod's classes move again in a future update, the affected
target(s) will simply throw `ClassNotFoundException` at coremod-load
time — since every target is `optional: true`, this fails silently rather
than crashing the game; the underlying `NoSuchMethodError` would then
resurface at runtime for whichever call site changed again.

## Related

Part of a small set of Forge 1.20.1 mixin/coremod fixes for the same
modpack, published the same way (AI-assisted, decompiled-read, human
build+verify):

- [battlemusicfix](http://localhost:3300/Illya_Chepehin/battlemusicfix) — Battle Music crash + ReactiveMusic compat
- [bsm-epicfight-compat](http://localhost:3300/Illya_Chepehin/bsm-epicfight-compat) — Epic Fight - Better Skill Menu vs modern Epic Fight

## License

MIT.

## How this was made

This mod's code was written with AI assistance (an agentic coding
workflow) from a decompiled read of both jars, then built, deployed, and
verified in-game by a human before being published here. If something
doesn't work as described, please open an issue.
