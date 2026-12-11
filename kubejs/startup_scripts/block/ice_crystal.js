StartupEvents.registry("block", (event) => {
    event
        .create("kubejs:ice_crystal")
        .copyPropertiesFrom("minecraft:amethyst_cluster")
        .displayName("Ice Crystal")
        .box(4, 0, 4, 12, 4, 12)
        .soundType("glass")
        .hardness(0.5)
        .requiresTool(true)
        .resistance(0.5)
        .property(BlockProperties.FACING)
        .placementState((event) => event.set(BlockProperties.FACING, event.clickedFace))
        .fullBlock(false)
        .waterlogged()
        .lightLevel(6 / 15)
        .transparent(true)
        .tagBlock("minecraft:mineable/pickaxe")
        .notSolid()
        .randomTick((event) => {
            let { block } = event;
            if (block.down.id == "minecraft:packed_ice") {
                block.level.playSound(null, block.pos, "kubejs:block.ice_crystal.ambient", "ambient");
            }
        });
});
