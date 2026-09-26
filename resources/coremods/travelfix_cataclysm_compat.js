// ────────────────────────────────────────────────────────────────────────────
// T.O Magic 'n Extras <-> L_Ender's Cataclysm compat fix (comprehensive)
// Repairs broken class/field references left behind by Cataclysm 3.17+ API
// changes (T.O Magic 'n Extras was built against Cataclysm ~3.16).
//
// Covers all 14 known broken references.
// ────────────────────────────────────────────────────────────────────────────

function initializeCoreMod() {
    var targets = {};

    function simple(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) { remapClass(classNode); return classNode; }
        };
    }

    function circleOnly(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) { fixCircleLightningParticle(classNode); return classNode; }
        };
    }

    function simpleAndCircle(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) {
                remapClass(classNode);
                fixCircleLightningParticle(classNode);
                return classNode;
            }
        };
    }

    function simpleAndCMConfig(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) {
                remapClass(classNode);
                fixCMConfigFields(classNode);
                return classNode;
            }
        };
    }

    function cmConfigOnly(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) { fixCMConfigFields(classNode); return classNode; }
        };
    }

    function modParticleOnly(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) { fixModParticleFields(classNode); return classNode; }
        };
    }

    function simpleAndLaserBeam(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) {
                remapClass(classNode);
                fixLaserBeamEntity(classNode);
                return classNode;
            }
        };
    }

    function laserBeamOnly(name) {
        targets[name.replace(/\./g, '_') + '_fix'] = {
            'target': { 'type': 'CLASS', 'name': name },
            'optional': true,
            'transformer': function(classNode) { fixLaserBeamEntity(classNode); return classNode; }
        };
    }

    // -- simple string-remap only --
    simple('com.gametechbc.traveloptics.entity.projectiles.maelstrom_trident_phantom.MaelstromTridentPhantomEntity');
    simple('com.gametechbc.traveloptics.entity.projectiles.overflow.FloodPoolEntity');
    simple('com.gametechbc.traveloptics.entity.projectiles.gyro_slash.GyroSlashProjectile');
    simple('com.gametechbc.traveloptics.entity.projectiles.void_slash.VoidSlashProjectile');
    simple('com.gametechbc.traveloptics.data_manager.GalenaChargeManager');
    simple('com.gametechbc.traveloptics.data_manager.PlasmaCoreManager');
    simple('com.gametechbc.traveloptics.data_manager.PlasmaFuelManager');
    simple('com.gametechbc.traveloptics.effects.PsychicControlEffect');
    simple('com.gametechbc.traveloptics.entity.extended_projectiles.ExtendedAbyssBlastEntity');
    simple('com.gametechbc.traveloptics.entity.mobs.nightwarden_boss.NightwardenReturnHomeHandler');
    simple('com.gametechbc.traveloptics.item.bossweapon.cursedwraithblade.CursedWraithbladeLevelTwoItem');
    simpleAndLaserBeam('com.gametechbc.traveloptics.item.bossweapon.mechanized_wraithblade.MechanizedWraithbladeItem');
    simple('com.gametechbc.traveloptics.spells.aqua.SerpentideSpell');
    simple('com.gametechbc.traveloptics.entity.projectiles.aqua_trident.EternalMaelstromTridentEntity');
    simple('com.gametechbc.traveloptics.entity.projectiles.aqua_vortex.AquaVortexEntity');
    simple('com.gametechbc.traveloptics.init.TravelopticsItems');

    // -- simple + CircleLightningParticle (float-arg insertion) --
    simpleAndCircle('com.gametechbc.traveloptics.entity.projectiles.lightning_sandstorm_projectile.LightningSandstormAoeProjectileEntity');
    simpleAndCircle('com.gametechbc.traveloptics.entity.projectiles.lightning_sandstorm_projectile.LightningSandstormPierceProjectileEntity');
    simpleAndCircle('com.gametechbc.traveloptics.entity.projectiles.overflow.BrinePoolEntity');
    simpleAndCircle('com.gametechbc.traveloptics.item.bossweapon.cursedwraithblade.CursedWraithbladeItem');
    simpleAndCircle('com.gametechbc.traveloptics.spells.lightning.GalenaShatterSpell');
    simpleAndCircle('com.gametechbc.traveloptics.spells.aqua.TheHowlingTempestSpell');

    // -- CircleLightningParticle only --
    circleOnly('com.gametechbc.traveloptics.item.bossweapon.galenic_polarizer.GalenicPolarizerItem');

    // -- simple + CMConfig field substitution --
    simpleAndCMConfig('com.gametechbc.traveloptics.entity.extended_projectiles.ExtendedDeathLaserBeamEntity');

    // -- CMConfig only --
    cmConfigOnly('com.gametechbc.traveloptics.entity.extended_projectiles.ExtendedWitherHowitzerEntity');

    // -- ModParticle.SANDSTORM field removed, renamed to DESERT_GLYPH --
    // (25Sep2026 - discovered via a live crash-report, NoSuchFieldError on
    // holding right-click with Scourge of the Sands. All 4 level variants
    // carry their own copy of the same massEffectParticle()-style code.)
    modParticleOnly('com.gametechbc.traveloptics.item.bossweapon.scourgeofthesands.ScourgeOfTheSandsItem');
    modParticleOnly('com.gametechbc.traveloptics.item.bossweapon.scourgeofthesands.ScourgeOfTheSandsLevelOneItem');
    modParticleOnly('com.gametechbc.traveloptics.item.bossweapon.scourgeofthesands.ScourgeOfTheSandsLevelTwoItem');
    modParticleOnly('com.gametechbc.traveloptics.item.bossweapon.scourgeofthesands.ScourgeOfTheSandsLevelThreeItem');

    // -- Laser_Beam_Entity ctor only (direction doubles -> Vec3) --
    // (26Sep2026 - discovered via a live crash-report, NoSuchMethodError on
    // Mechanized Wraithblade's right-click laser. MechanizedWraithbladeItem
    // itself is registered above via simpleAndLaserBeam - these 3 are the
    // other call sites found by scanning the whole T.O. jar for any class
    // referencing Laser_Beam_Entity, so they're fixed proactively rather
    // than waiting for their own separate crash reports.)
    laserBeamOnly('com.gametechbc.traveloptics.item.armor.MechanizedExoskeletonArmorItem');
    laserBeamOnly('com.gametechbc.traveloptics.spells.lightning.ArcaneArtillerySpell');
    laserBeamOnly('com.gametechbc.traveloptics.spells.lightning.RapidLaserSpell');

    // -- RingParticle only --
    targets['nightwarden_boss_ring_fix'] = {
        'target': { 'type': 'CLASS', 'name': 'com.gametechbc.traveloptics.entity.mobs.nightwarden_boss.NightwardenBossEntity' },
        'optional': true,
        'transformer': function(classNode) { fixRingParticle(classNode); return classNode; }
    };

    // -- simple + RingParticle --
    targets['infernal_devastator_item_fix'] = {
        'target': { 'type': 'CLASS', 'name': 'com.gametechbc.traveloptics.item.bossweapon.infernal_devastator.InfernalDevastatorItem' },
        'optional': true,
        'transformer': function(classNode) {
            remapClass(classNode);
            fixRingParticle(classNode);
            return classNode;
        }
    };

    return targets;
}

// ────────────────────────────────────────────────────────────────────────────
// 1) Generic string-substitution remap (pure renames, identical ctor descriptor)
// ────────────────────────────────────────────────────────────────────────────
var REMAPS = {
    'com/github/L_Ender/cataclysm/client/particle/Custom_Poof_Particle$PoofData':
        'com/github/L_Ender/cataclysm/client/particle/Options/CustomPoofParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/LightTrailParticle$OrbData':
        'com/github/L_Ender/cataclysm/client/particle/Options/LightTrailParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/LightningParticle$OrbData':
        'com/github/L_Ender/cataclysm/client/particle/Options/LightningParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/Lightning_Zap_Particle$ZapData':
        'com/github/L_Ender/cataclysm/client/particle/Options/LightningZapParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/Not_Spin_TrailParticle$NSTData':
        'com/github/L_Ender/cataclysm/client/particle/Options/NotSpinTrailParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/RoarParticle$RoarData':
        'com/github/L_Ender/cataclysm/client/particle/Options/RoarParticleOptions',
    'com/github/L_Ender/cataclysm/client/particle/StormParticle$OrbData':
        'com/github/L_Ender/cataclysm/client/particle/Options/StormParticleOptions',
    'com/github/L_Ender/cataclysm/entity/effect/Boltstrike_Entity':
        'com/github/L_Ender/cataclysm/entity/effect/Bolt_strike_Entity',
    'com/github/L_Ender/cataclysm/items/Dungeon_Eye/DungeonEyeItem':
        'com/github/L_Ender/cataclysm/items/DungeonEyeItem'
};

function remapStr(s) {
    if (typeof s !== 'string') return s;
    for (var oldName in REMAPS) {
        if (s.indexOf(oldName) >= 0) {
            s = s.split(oldName).join(REMAPS[oldName]);
        }
    }
    return s;
}

function remapClass(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    ASMAPI.log('INFO', 'TravelFix: remapping refs in ' + classNode.name);

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            var op = node.getOpcode();
            if (op === 187 || op === 197 || op === 192 || op === 193) { // NEW/ANEWARRAY/CHECKCAST/INSTANCEOF
                if (typeof node.desc === 'string') {
                    var nd = remapStr(node.desc);
                    if (nd !== node.desc) node.desc = nd;
                }
            }
            if (op === 182 || op === 183 || op === 184 || op === 185) { // INVOKE*
                if (typeof node.owner === 'string') {
                    var no = remapStr(node.owner);
                    if (no !== node.owner) node.owner = no;
                }
                if (typeof node.desc === 'string') {
                    var nd2 = remapStr(node.desc);
                    if (nd2 !== node.desc) node.desc = nd2;
                }
            }
            if (op === 178 || op === 179 || op === 180 || op === 181) { // GET/PUTFIELD, GET/PUTSTATIC
                if (typeof node.owner === 'string') {
                    var fo = remapStr(node.owner);
                    if (fo !== node.owner) node.owner = fo;
                }
                if (typeof node.desc === 'string') {
                    var fd = remapStr(node.desc);
                    if (fd !== node.desc) node.desc = fd;
                }
            }
            if (op === 18 && node.cst && typeof node.cst === 'string') { // LDC string
                var nc = remapStr(node.cst);
                if (nc !== node.cst) node.cst = nc;
            }
        }
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 2) CircleLightningParticle$CircleData -> CircleLightningParticleOptions
//    Old ctor: (III)V   New ctor: (FIII)V  (leading float param was added)
//    Strategy: find NEW <old class>, DUP, then insert FCONST_0 right after
//    DUP so the new leading float arg is pushed; then remap the NEW's desc
//    and the matching INVOKESPECIAL's owner+desc to the new class/signature.
// ────────────────────────────────────────────────────────────────────────────
var OLD_CIRCLE = 'com/github/L_Ender/cataclysm/client/particle/CircleLightningParticle$CircleData';
var NEW_CIRCLE = 'com/github/L_Ender/cataclysm/client/particle/Options/CircleLightningParticleOptions';

function fixCircleLightningParticle(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    var Opcodes = Java.type('org.objectweb.asm.Opcodes');
    var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            if (node.getOpcode() === 187 && typeof node.desc === 'string' && node.desc === OLD_CIRCLE) { // NEW
                var dupNode = node.getNext();
                if (dupNode == null || dupNode.getOpcode() !== 89) continue; // expected DUP
                // insert FCONST_0 right after DUP -> becomes the new leading float arg
                insns.insert(dupNode, new InsnNode(Opcodes.FCONST_0));
                // now find the matching INVOKESPECIAL <init> for this same old class, walking forward
                var scan = dupNode.getNext();
                while (scan != null) {
                    if (scan.getOpcode() === 183 && typeof scan.owner === 'string'
                        && scan.owner === OLD_CIRCLE && scan.name === '<init>') {
                        scan.owner = NEW_CIRCLE;
                        scan.desc = '(FIII)V';
                        break;
                    }
                    scan = scan.getNext();
                }
                node.desc = NEW_CIRCLE;
                ASMAPI.log('INFO', 'TravelFix: patched CircleLightningParticle ctor in ' + classNode.name);
            }
        }
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 3) CMConfig.HarbingerLightFire / HarbingerHealingMultiplier
//    These fields were removed outright (no renamed equivalent found in
//    current CMCommonConfig/CMClientConfig). Replace the GETSTATIC read
//    with a hardcoded safe default so the class still loads and runs:
//      HarbingerLightFire (Z)          -> false (feature disabled, matches
//                                          vanilla Cataclysm behaviour today)
//      HarbingerHealingMultiplier (D)  -> 1.0   (neutral multiplier)
// ────────────────────────────────────────────────────────────────────────────
var OLD_CMCONFIG = 'com/github/L_Ender/cataclysm/config/CMConfig';

function fixCMConfigFields(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    var Opcodes = Java.type('org.objectweb.asm.Opcodes');
    var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            if (node.getOpcode() === 178 && typeof node.owner === 'string' && node.owner === OLD_CMCONFIG) { // GETSTATIC
                var replacement = null;
                if (node.name === 'HarbingerLightFire' && node.desc === 'Z') {
                    replacement = new InsnNode(Opcodes.ICONST_0); // false
                } else if (node.name === 'HarbingerHealingMultiplier' && node.desc === 'D') {
                    replacement = new InsnNode(Opcodes.DCONST_1); // 1.0
                }
                if (replacement != null) {
                    insns.insertBefore(node, replacement);
                    insns.remove(node);
                    ASMAPI.log('INFO', 'TravelFix: stubbed removed CMConfig field ' + node.name + ' in ' + classNode.name);
                }
            }
        }
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 3b) ModParticle.SANDSTORM -> ModParticle.DESERT_GLYPH
//    SANDSTORM was removed outright (confirmed via javap on the installed
//    Cataclysm 3.31 jar - no field of that name exists anywhere in
//    ModParticle any more). Unlike the CMConfig case there's no safe
//    "neutral default" for a particle - the field is read straight into a
//    ParticleOptions argument for world.spawnParticle(), so the replacement
//    has to be another real RegistryObject<SimpleParticleType> field of the
//    same erased type (generics erase to plain RegistryObject, so any
//    other SimpleParticleType field is binary-compatible here without
//    touching the surrounding .get()/spawnParticle() call at all).
//    DESERT_GLYPH was picked deliberately, not arbitrarily: it's already
//    the particle Cataclysm's OWN Ancient_Desert_Stele_Entity uses - the
//    exact entity Scourge of the Sands' own ability spawns
//    (spawnDesertSteleAtPosition -> new Ancient_Desert_Stele_Entity) - so
//    this keeps the weapon's charge-up burst visually in the same desert-
//    glyph family as the stele it's charging up to summon, rather than
//    picking a generic/unrelated dust effect.
// ────────────────────────────────────────────────────────────────────────────
var OLD_MODPARTICLE = 'com/github/L_Ender/cataclysm/init/ModParticle';
var MODPARTICLE_FIELD_RENAMES = {
    'SANDSTORM': 'DESERT_GLYPH'
};

function fixModParticleFields(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            if (node.getOpcode() === 178 && typeof node.owner === 'string' && node.owner === OLD_MODPARTICLE) { // GETSTATIC
                if (MODPARTICLE_FIELD_RENAMES.hasOwnProperty(node.name)) {
                    var newName = MODPARTICLE_FIELD_RENAMES[node.name];
                    ASMAPI.log('INFO', 'TravelFix: ModParticle.' + node.name + ' -> ModParticle.' + newName + ' in ' + classNode.name);
                    node.name = newName;
                }
            }
        }
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 3c) Laser_Beam_Entity: last 3 doubles (direction) collapsed into one Vec3
//    Old ctor: (EntityType;LivingEntity;DDDDDDFLevel;)V
//    New ctor: (EntityType;LivingEntity;DDDLnet/minecraft/world/phys/Vec3;FLevel;)V
//    (position x,y,z untouched - direction dx,dy,dz merged into one Vec3 arg)
//    Confirmed via javap on the real installed Cataclysm 3.31 jar: the old
//    10-arg ctor doesn't exist any more at all, only this new 8-arg one
//    (plus 3 other overloads T.O. doesn't call).
//    5 call sites across 4 classes, each computing the 3 direction doubles
//    differently (plain Vec3 field read / scaled Vec3 field read / pre-
//    stored double locals) - individually verified via javap -c, so each
//    class has its own start-of-arg6 marker (opcode + local var index)
//    rather than one blind generic scan. Strategy: for each occurrence of
//    the old ctor call, scan backward for the class's marker instruction
//    (closest one before the call = start of arg6), then walk forward a
//    fixed, per-class instruction count (verified per site) to land right
//    after arg8's last instruction - insert NEW Vec3+DUP before the start,
//    INVOKESPECIAL Vec3.<init>(DDD)V right after the end, same insertion
//    pattern as fixCircleLightningParticle above.
// ────────────────────────────────────────────────────────────────────────────
var OLD_LASER = 'com/github/L_Ender/cataclysm/entity/projectile/Laser_Beam_Entity';
var OLD_LASER_DESC = '(Lnet/minecraft/world/entity/EntityType;Lnet/minecraft/world/entity/LivingEntity;DDDDDDFLnet/minecraft/world/level/Level;)V';
var NEW_LASER_DESC = '(Lnet/minecraft/world/entity/EntityType;Lnet/minecraft/world/entity/LivingEntity;DDDLnet/minecraft/world/phys/Vec3;FLnet/minecraft/world/level/Level;)V';
var VEC3_CLASS = 'net/minecraft/world/phys/Vec3';

// op: 25=ALOAD, 24=DLOAD. varIdx: local var index used by the marker.
// skip: instruction count spanning args 6+7+8 combined. repLen: how many
// instructions make up ONE repetition of the marker pattern (the same
// var/opcode combo repeats 3x back-to-back for patterns that re-read the
// same Vec3 local three times - repLen lets the scan walk back past the
// 2nd and 3rd repetitions to the TRUE start of arg6, not just the closest
// occurrence to the invokespecial). All verified per class via javap -c
// on the real installed jars.
var LASER_ARG6_MARKERS = {
    'com/gametechbc/traveloptics/item/bossweapon/mechanized_wraithblade/MechanizedWraithbladeItem': { op: 25, varIdx: 18, skip: 6,  repLen: 2 },
    'com/gametechbc/traveloptics/spells/lightning/ArcaneArtillerySpell':                              { op: 25, varIdx: 14, skip: 15, repLen: 5 },
    'com/gametechbc/traveloptics/spells/lightning/RapidLaserSpell':                                    { op: 25, varIdx: 5,  skip: 15, repLen: 5 },
    'com/gametechbc/traveloptics/item/armor/MechanizedExoskeletonArmorItem':                           { op: 24, varIdx: 26, skip: 3,  repLen: 1 }
};

function fixLaserBeamEntity(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    var Opcodes = Java.type('org.objectweb.asm.Opcodes');
    var TypeInsnNode = Java.type('org.objectweb.asm.tree.TypeInsnNode');
    var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
    var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

    var marker = LASER_ARG6_MARKERS[classNode.name];
    if (marker == null) {
        ASMAPI.log('WARN', 'TravelFix: fixLaserBeamEntity called on unrecognized class ' + classNode.name + ', skipping');
        return;
    }

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            if (node.getOpcode() !== 183 || typeof node.owner !== 'string' || node.owner !== OLD_LASER
                || node.name !== '<init>' || node.desc !== OLD_LASER_DESC) continue; // INVOKESPECIAL

            // find the CLOSEST matching marker before this call...
            var scan = node.getPrevious();
            var found = null;
            while (scan != null) {
                if (scan.getOpcode() === marker.op && scan.var === marker.varIdx) {
                    found = scan;
                    break;
                }
                scan = scan.getPrevious();
            }
            if (found == null) {
                ASMAPI.log('WARN', 'TravelFix: Laser_Beam_Entity arg6 marker not found in ' + classNode.name + ', skipping this call site');
                continue;
            }

            // ...then walk backward in repLen-sized steps as long as each
            // step also lands on the same marker - this finds the FIRST of
            // up to 3 repeated occurrences (true start of arg6), not just
            // whichever one happens to be closest to the invokespecial.
            for (var rep = 0; rep < 2; rep++) {
                var candidate = found;
                for (var s2 = 0; s2 < marker.repLen && candidate != null; s2++) {
                    candidate = candidate.getPrevious();
                }
                if (candidate != null && candidate.getOpcode() === marker.op && candidate.var === marker.varIdx) {
                    found = candidate;
                } else {
                    break;
                }
            }

            // walk forward marker.skip instructions to land right after
            // arg8's last instruction (= right before arg9/float begins)
            var afterArg8 = found;
            for (var s = 0; s < marker.skip; s++) {
                afterArg8 = afterArg8.getNext();
            }

            insns.insertBefore(found, new TypeInsnNode(Opcodes.NEW, VEC3_CLASS));
            insns.insertBefore(found, new InsnNode(Opcodes.DUP));
            insns.insert(afterArg8.getPrevious(), new MethodInsnNode(Opcodes.INVOKESPECIAL, VEC3_CLASS, '<init>', '(DDD)V', false));
            node.desc = NEW_LASER_DESC;
            ASMAPI.log('INFO', 'TravelFix: patched Laser_Beam_Entity ctor (Vec3 direction) in ' + classNode.name);
        }
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 4) RingParticle$RingData -> RingParticleOptions
//    Old ctor: (FFIFFFFFZLcom/github/L_Ender/cataclysm/client/particle/RingParticle$EnumRingBehavior;)V
//    New ctor: (FFIIIIFFZI)V
//    Record fields: yaw, pitch, duration, r, g, b, a, scale, facesCamera, behavior
//    Changes vs old: r,g,b float(0.0-1.0) -> int(0-255); trailing enum -> int (ordinal)
//    Confirmed against RingParticle's own render code that "behavior" is just
//    the enum's ordinal (0=SHRINK,1=GROW,2=CONSTANT,3=GROW_THEN_SHRINK).
//    All observed T.O. call sites pass r/g/b as float LITERALS and the enum
//    as a plain field reference -> each is exactly one bytecode instruction,
//    found by walking backward a fixed number of args from the constructor
//    call (duration/pitch/yaw are left untouched).
// ────────────────────────────────────────────────────────────────────────────
var OLD_RING = 'com/github/L_Ender/cataclysm/client/particle/RingParticle$RingData';
var NEW_RING = 'com/github/L_Ender/cataclysm/client/particle/Options/RingParticleOptions';
var OLD_RING_ENUM = 'com/github/L_Ender/cataclysm/client/particle/RingParticle$EnumRingBehavior';
var RING_BEHAVIOR_ORDINALS = { 'SHRINK': 0, 'GROW': 1, 'CONSTANT': 2, 'GROW_THEN_SHRINK': 3 };

function floatToColorInt(value) {
    return Math.max(0, Math.min(255, Math.round(value * 255)));
}

function fixRingParticle(classNode) {
    if (classNode == null || typeof classNode === 'undefined') return;
    var ASMAPI = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
    var IntInsnNode = Java.type('org.objectweb.asm.tree.IntInsnNode');
    var Opcodes = Java.type('org.objectweb.asm.Opcodes');

    var methods = classNode.methods;
    for (var m = 0; m < methods.size(); m++) {
        var method = methods.get(m);
        var insns = method.instructions;
        for (var i = 0; i < insns.size(); i++) {
            var node = insns.get(i);
            if (node.getOpcode() !== 187 || typeof node.desc !== 'string' || node.desc !== OLD_RING) continue; // NEW

            var dupNode = node.getNext();
            if (dupNode == null || dupNode.getOpcode() !== 89) continue; // DUP

            // find the matching INVOKESPECIAL <init> for this same construction
            var initCall = dupNode.getNext();
            while (initCall != null && !(initCall.getOpcode() === 183 && initCall.owner === OLD_RING && initCall.name === '<init>')) {
                initCall = initCall.getNext();
            }
            if (initCall == null) continue;

            // walk backward: arg10 (behavior enum), arg9 (facesCamera, untouched),
            // arg8 (scale, untouched), arg7 (opacity/a, untouched), arg6 (b), arg5 (g), arg4 (r)
            var argEnum = initCall.getPrevious();
            var argFacesCamera = argEnum.getPrevious();
            var argScale = argFacesCamera.getPrevious();
            var argOpacity = argScale.getPrevious();
            var argB = argOpacity.getPrevious();
            var argG = argB.getPrevious();
            var argR = argG.getPrevious();

            // -- enum -> ordinal int --
            if (argEnum.getOpcode() === 178 && argEnum.owner === OLD_RING_ENUM && RING_BEHAVIOR_ORDINALS.hasOwnProperty(argEnum.name)) {
                var ordinal = RING_BEHAVIOR_ORDINALS[argEnum.name];
                insns.insertBefore(argEnum, new IntInsnNode(Opcodes.SIPUSH, ordinal));
                insns.remove(argEnum);
                ASMAPI.log('INFO', 'TravelFix: RingParticle behavior ' + argEnum.name + ' -> ordinal ' + ordinal + ' in ' + classNode.name);
            } else {
                ASMAPI.log('WARN', 'TravelFix: RingParticle behavior arg not recognized in ' + classNode.name + ', skipping this call site');
                continue;
            }

            // -- r, g, b float -> int(0-255) --
            [argR, argG, argB].forEach(function(argNode) {
                var floatVal = null;
                var op = argNode.getOpcode();
                if (op === 18 && argNode.cst != null) { // LDC
                    floatVal = Number(argNode.cst);
                } else if (op === 11) floatVal = 0.0;      // FCONST_0
                else if (op === 12) floatVal = 1.0;        // FCONST_1
                else if (op === 13) floatVal = 2.0;        // FCONST_2

                if (floatVal !== null) {
                    var colorInt = floatToColorInt(floatVal);
                    insns.insertBefore(argNode, new IntInsnNode(Opcodes.SIPUSH, colorInt));
                    insns.remove(argNode);
                    ASMAPI.log('INFO', 'TravelFix: RingParticle color ' + floatVal + 'f -> ' + colorInt + ' in ' + classNode.name);
                } else {
                    ASMAPI.log('WARN', 'TravelFix: RingParticle r/g/b arg not a recognized float constant in ' + classNode.name);
                }
            });

            // -- finally: point the construction at the new class/signature --
            node.desc = NEW_RING;
            initCall.owner = NEW_RING;
            initCall.desc = '(FFIIIIFFZI)V';
            ASMAPI.log('INFO', 'TravelFix: patched RingParticle ctor in ' + classNode.name);
        }
    }
}
