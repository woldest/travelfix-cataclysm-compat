package com.buldog.travelfix;

import net.minecraftforge.fml.common.Mod;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@Mod("travelfix_cataclysm_compat")
public class TravelFixMod {
    public static final String MODID = "travelfix_cataclysm_compat";
    private static final Logger LOGGER = LogManager.getLogger();

    public TravelFixMod() {
        LOGGER.info("[TravelFix] Loaded. Repairs T.O Magic 'n Extras compatibility with Cataclysm 3.31 (comprehensive coremod).");
    }
}
