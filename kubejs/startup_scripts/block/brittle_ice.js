StartupEvents.registry("block", (event) => {
    let brittleIceShatter = (level, pos, manhattan) => {
        BlockPos.withinManhattan(pos, manhattan, 1, manhattan).forEach((breakPos) => {
            let selectedBlock = level.getBlock(breakPos);
            if (selectedBlock.id != "kubejs:brittle_ice") return;

            let age = parseInt(selectedBlock.properties.age);
            let distance = breakPos.distManhattan(pos);
            let damage = (2 * manhattan - distance) * 0.6 + Math.random();

            if (damage + age > 3) {
                level.destroyBlock(breakPos, false, null, 1);
            } else if (age < damage) {
                selectedBlock.set(selectedBlock.id, { age: Math.floor(age + damage).toString() });
            }
        });
    };
    event
        .create("kubejs:brittle_ice")
        .copyPropertiesFrom("minecraft:ice")
        .displayName("Brittle Ice")
        .hardness(0.5)
        .resistance(0.5)
        .noDrops()
        .property(BlockProperties.AGE_3)
        .slipperiness(0.98)
        .defaultTranslucent()
        .tagBlock("minecraft:mineable/pickaxe")
        .fallenOn((event) => {
            let { level, block, pos, state } = event;
            level.destroyBlock(pos, false, null, 1);
            brittleIceShatter(level, pos, 3);
        });
});
