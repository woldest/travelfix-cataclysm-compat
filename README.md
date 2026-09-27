# travelfix-cataclysm-compat

A Forge 1.20.1 coremod that repairs **[T.O Magic 'n Extras](https://www.curseforge.com/minecraft/mc-mods/to-tweaks-irons-spells)**
(`com.gametechbc.traveloptics`) references to
**[L_Ender's Cataclysm](https://www.curseforge.com/minecraft/mc-mods/lendercataclysm)** classes/fields that were renamed or removed in
Cataclysm 3.17+. T.O Magic 'n Extras was built against Cataclysm ~3.16;
running it against a current Cataclysm (3.31+) throws
`NoSuchMethodError`/`NoClassDefFoundError` on the affected classes without
this fix.

This is a coremod (ASM bytecode transform via a JavaScript transformer,
Forge's `ICoreModProvider` mechanism) rather than Mixin, since the target
mod (T.O) isn't itself designed to be mixed into and the breakage is
purely mechanical renames/signature changes on the Cataclysm side.

## What it fixes

14 known broken references (12 from the original 1.0.0/1.0.1 release,
plus 2 more found after publishing — both only showed up on right-click
boss-weapon abilities, which 1.0.1's testing hadn't exercised), in six
categories:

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
5. **`ModParticle.SANDSTORM` removed outright** (1.0.2) — right-click
   charge-up with Scourge of the Sands (all 4 level variants) threw
   `NoSuchFieldError`. No renamed equivalent exists; remapped to
   `ModParticle.DESERT_GLYPH` instead — the same particle Cataclysm's own
   `Ancient_Desert_Stele_Entity` uses, i.e. the entity this weapon's
   ability is charging up to summon.
6. **`Laser_Beam_Entity`'s 10-arg constructor removed** (1.0.2) — the
   trailing 3 direction `double`s were collapsed into a single `Vec3`
   (8-arg constructor). Broke right-click on Mechanized Wraithblade
   (`NoSuchMethodError`) and, found by proactively scanning the whole T.O
   jar for every other reference rather than waiting for separate bug
   reports, 4 more call sites across 3 classes that hadn't crashed yet
   but were carrying the same broken reference (Mechanized Exoskeleton
   armor's two shoulder-lasers, Arcane Artillery Spell, Rapid Laser
   Spell). Each call site computes the 3 direction doubles differently,
   so each needed its own verified bytecode insertion point rather than
   one generic fix — inserts `NEW Vec3`+`DUP` before the first direction
   argument and `INVOKESPECIAL Vec3.<init>` right after the third,
   collapsing them in place.

All target classes are marked `optional: true`, so this coremod is a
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

- [battlemusicfix](https://github.com/woldest/battlemusicfix) — Battle Music crash + ReactiveMusic compat
- [bsm-epicfight-compat](https://github.com/woldest/bsm-epicfight-compat) — Epic Fight - Better Skill Menu vs modern Epic Fight

## License

MIT for this repository's own code — see `LICENSE`. Neither T.O Magic 'n
Extras nor Cataclysm are bundled, modified in place, or redistributed in
any form; both remain under their own licenses and must be downloaded
separately from their own pages.

- **Cataclysm** (by [mcl_ender](https://modrinth.com/user/mcl_ender), aka
  L_Ender): source code is Creative Commons BY-NC-ND 4.0; all of
  Cataclysm's assets (textures, models, sounds, etc.) are unlicensed —
  all rights to them are reserved by mcl_ender.
- **T.O Magic 'n Extras** (by GameTechBC): All Rights Reserved, unless
  otherwise explicitly stated on the mod's page.

## How this was made

This mod's code was written with AI assistance (an agentic coding
workflow) from a decompiled read of both jars, then built, deployed, and
verified in-game by a human before being published here. If something
doesn't work as described, please open an issue.
