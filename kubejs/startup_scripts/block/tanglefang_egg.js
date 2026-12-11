const $AmethystClusterBlock = Java.loadClass("net.minecraft.world.level.block.AmethystClusterBlock");
const $BlockProperties = Java.loadClass("net.minecraft.world.level.block.state.BlockBehaviour$Properties");
const $AABB = Java.loadClass("net.minecraft.world.phys.AABB");

const MAX_NEARBY_SPIDERS = 8;
const NEARBY_SPIDER_RANGE = 9;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

let eggStages = [
    "minecraft:air",
    "kubejs:puny_tanglefang_egg",
    "kubejs:small_tanglefang_egg",
    "kubejs:medium_tanglefang_egg",
    "kubejs:mature_tanglefang_egg",
];

StartupEvents.registry("block", (event) => {
    let createEgg = (id, height, offset) => {
        event.createCustom(
            id,
            () =>
                new $AmethystClusterBlock(
                    height,
                    offset,
                    $BlockProperties
                        .ofFullCopy(Block.getBlock("minecraft:amethyst_cluster"))
                        // .lightLevel(0)
                        .strength(0.25)
                        .explosionResistance(0.25)
                        .sound("big_dripleaf"),
                ),
        );
    };

    createEgg("kubejs:puny_tanglefang_egg", 4, 5);
    createEgg("kubejs:small_tanglefang_egg", 6, 4);
    createEgg("kubejs:medium_tanglefang_egg", 10, 3);
    createEgg("kubejs:mature_tanglefang_egg", 14, 2);

    event
        .create("tanglefang_nest")
        .hardness(1)
        .resistance(3)
        .soundType("packed_mud")
        .noDrops()
        .tagBlock([
            "minecraft:mineable/pickaxe",
            "minecraft:mineable/shovel"
        ])
        .randomTick((event) => {
            let { block, level } = event;
            if (block.id != "kubejs:tanglefang_nest") return;

            let spiders = level.getEntitiesWithin(
                new $AABB(
                    block.x - NEARBY_SPIDER_RANGE,
                    block.y - NEARBY_SPIDER_RANGE,
                    block.z - NEARBY_SPIDER_RANGE,
                    block.x + NEARBY_SPIDER_RANGE,
                    block.y + NEARBY_SPIDER_RANGE,
                    block.z + NEARBY_SPIDER_RANGE,
                ),
            );

            if (Math.random() < spiders.length / MAX_NEARBY_SPIDERS) return;

            shuffle(Direction.VALUES).some((direction) => {
                let side = block.offset(direction);
                let stage = eggStages.indexOf(side.id);
                if (stage < 0) return;

                if (stage == eggStages.length - 1) {
                    let spider = level.createEntity("spider_overhaul:taiga_spider");
                    spider.setPos(side.x + direction.x * 1, side.y + direction.y * 1, side.z + direction.z * 1);
                    let opposite = direction.opposite;
                    spider.motionX = opposite.x;
                    spider.motionY = opposite.y;
                    spider.motionZ = opposite.z;
                    spider.spawn();
                    stage = 0;
                } else {
                    stage += 1;
                }

                side.set(eggStages[stage], { facing: direction });

                return true;
            });
        });
});

StartupEvents.registry("item", (event) => {
    let $BlockItem = Java.loadClass("net.minecraft.world.item.BlockItem");
    let $IProperties = Java.loadClass("net.minecraft.world.item.Item$Properties");

    let createEggItem = (id) => {
        event.createCustom(id, () => new $BlockItem(Block.getBlock(id), new $IProperties()));
    };

    createEggItem("kubejs:puny_tanglefang_egg");
    createEggItem("kubejs:small_tanglefang_egg");
    createEggItem("kubejs:medium_tanglefang_egg");
    createEggItem("kubejs:mature_tanglefang_egg");
});
