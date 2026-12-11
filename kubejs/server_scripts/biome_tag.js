ServerEvents.tags("worldgen/biome", (event) => {
    let tagCaveBiome = (biome) => {
        event.add("minecraft:is_overworld", biome);
        event.add("c:is_caves", biome);
        event.add("c:is_underground", biome);
    };
    event.add("advref:galosphere_caves", [
        "galosphere:crystal_canyons",
        "galosphere:lichen_caves",
        "galosphere:pink_salt_caves",
    ]);
});
