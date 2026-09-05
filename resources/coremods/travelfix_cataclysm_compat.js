// ────────────────────────────────────────────────────────────────────────────
// T.O Magic 'n Extras <-> L_Ender's Cataclysm compat fix (comprehensive)
// Repairs broken class/field references left behind by Cataclysm 3.17+ API
// changes (T.O Magic 'n Extras was built against Cataclysm ~3.16).
//
// Covers all 12 known broken references.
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
    simple('com.gametechbc.traveloptics.item.bossweapon.mechanized_wraithblade.MechanizedWraithbladeItem');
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
