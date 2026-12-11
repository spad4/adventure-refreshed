// thank you _minimaxi

StartupEvents.registry("block", (event) => {
    let $BlockBehaviourProperties = Java.loadClass("net.minecraft.world.level.block.state.BlockBehaviour$Properties");
    let $Fluids = Java.loadClass("net.minecraft.world.level.material.Fluids");
    let $PointedDripstoneBlock = Java.loadClass("net.minecraft.world.level.block.PointedDripstoneBlock");
    let $DripstoneThickness = Java.loadClass("net.minecraft.world.level.block.state.properties.DripstoneThickness");
    let $FallingBlockEntity = Java.loadClass("net.minecraft.world.entity.item.FallingBlockEntity");

    let $Boolean = Java.loadClass("java.lang.Boolean");

    let self = null; // "this"

    function isPointedDripstoneWithDirection(blockState, direction) {
        return (
            blockState["is(net.minecraft.world.level.block.Block)"](self) &&
            blockState.getValue(BlockProperties.VERTICAL_DIRECTION) == direction
        );
    }

    function isTip(blockState, bl) {
        if (!blockState["is(net.minecraft.world.level.block.Block)"](self)) {
            return false;
        }

        let dripstoneThickness = blockState.getValue(BlockProperties.DRIPSTONE_THICKNESS);
        return (
            dripstoneThickness == $DripstoneThickness.TIP || (bl && dripstoneThickness == $DripstoneThickness.TIP_MERGE)
        );
    }

    function isValidPointedDripstonePlacement(levelReader, blockPos, direction) {
        let supportPos = blockPos.relative(direction.getOpposite());
        let supportState = levelReader.getBlockState(supportPos);
        return (
            supportState.isFaceSturdy(levelReader, supportPos, direction) ||
            isPointedDripstoneWithDirection(supportState, direction)
        );
    }

    function calculateTipDirection(levelReader, blockPos, direction) {
        let direction2;
        if (isValidPointedDripstonePlacement(levelReader, blockPos, direction)) {
            direction2 = direction;
        } else {
            if (!isValidPointedDripstonePlacement(levelReader, blockPos, direction.getOpposite())) {
                return null;
            }

            direction2 = direction.getOpposite();
        }

        return direction2;
    }

    function calculateDripstoneThickness(levelReader, blockPos, direction, bl) {
        let direction2 = direction.getOpposite();
        let blockState = levelReader.getBlockState(blockPos.relative(direction));
        if (isPointedDripstoneWithDirection(blockState, direction2)) {
            return !bl && blockState.getValue(BlockProperties.DRIPSTONE_THICKNESS) != $DripstoneThickness.TIP_MERGE
                ? $DripstoneThickness.TIP
                : $DripstoneThickness.TIP_MERGE;
        } else if (!isPointedDripstoneWithDirection(blockState, direction)) {
            return $DripstoneThickness.TIP;
        } else {
            let dripstoneThickness = blockState.getValue(BlockProperties.DRIPSTONE_THICKNESS);
            if (dripstoneThickness != $DripstoneThickness.TIP && dripstoneThickness != $DripstoneThickness.TIP_MERGE) {
                let blockState2 = levelReader.getBlockState(blockPos.relative(direction2));
                return !isPointedDripstoneWithDirection(blockState2, direction)
                    ? $DripstoneThickness.BASE
                    : $DripstoneThickness.MIDDLE;
            } else {
                return $DripstoneThickness.FRUSTUM;
            }
        }
    }

    function isStalactite(blockState) {
        return isPointedDripstoneWithDirection(blockState, Direction.DOWN);
    }

    function spawnFallingStalactite(blockState, serverLevel, blockPos) {
        let mutableBlockPos = blockPos.mutable();
        let blockState2 = blockState;

        while (isStalactite(blockState2)) {
            let falling = $FallingBlockEntity.fall(serverLevel, mutableBlockPos, blockState2);
            if (isTip(blockState2, true)) {
                let size = Math.max(1 + blockPos.getY() - mutableBlockPos.getY(), 6);
                falling.setHurtsEntities(0.25 * size, 10);
                break;
            }
            mutableBlockPos["move(net.minecraft.core.Direction)"](Direction.DOWN);
            blockState2 = serverLevel.getBlockState(mutableBlockPos);
        }
    }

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

    event
        .createCustom("kubejs:ice_spike", () => {
            self = new JavaAdapter(
                $PointedDripstoneBlock,
                {
                    animateTick(blockState, level, blockPos, randomSource) {},
                    randomTick(blockState, serverLevel, blockPos, randomSource) {
                        // serverLevel.spawnParticles("minecraft:falling_water", true, blockPos.x, blockPos.y, blockPos.z, 0.2, 0.2, 0.2, 1, 0);
                        // console.log("random :)" + !!serverLevel);
                    },

                    canSurvive(blockState, levelReader, blockPos) {
                        return isValidPointedDripstonePlacement(
                            levelReader,
                            blockPos,
                            blockState.getValue(BlockProperties.VERTICAL_DIRECTION),
                        );
                    },

                    updateShape(blockState, direction, blockState2, levelAccessor, blockPos, blockPos2) {
                        if (blockState.getValue(BlockProperties.WATERLOGGED)) {
                            levelAccessor.scheduleTick(
                                blockPos,
                                $Fluids.WATER,
                                $Fluids.WATER.getTickDelay(levelAccessor),
                            );
                        }

                        if (direction != Direction.UP && direction != Direction.DOWN) {
                            return blockState;
                        }

                        let direction2 = blockState.getValue(BlockProperties.VERTICAL_DIRECTION);
                        if (
                            direction2 == Direction.DOWN &&
                            levelAccessor.getBlockTicks().hasScheduledTick(blockPos, blockState.getBlock())
                        ) {
                            return blockState;
                        }

                        if (
                            direction == direction2.getOpposite() &&
                            !isValidPointedDripstonePlacement(levelAccessor, blockPos, direction2)
                        ) {
                            if (direction2 == Direction.DOWN) {
                                levelAccessor.scheduleTick(blockPos, this, 2);
                            } else {
                                levelAccessor.scheduleTick(blockPos, this, 1);
                            }

                            return blockState;
                        } else {
                            let merge =
                                blockState.getValue(BlockProperties.DRIPSTONE_THICKNESS) ==
                                $DripstoneThickness.TIP_MERGE;
                            let dripstoneThickness = calculateDripstoneThickness(
                                levelAccessor,
                                blockPos,
                                direction2,
                                merge,
                            );
                            return blockState.setValue(BlockProperties.DRIPSTONE_THICKNESS, dripstoneThickness);
                        }
                    },

                    getStateForPlacement(blockPlaceContext) {
                        let level = blockPlaceContext.getLevel();
                        let pos = blockPlaceContext.getClickedPos();
                        let wanted = blockPlaceContext.getNearestLookingVerticalDirection().getOpposite();
                        let tip = calculateTipDirection(level, pos, wanted);
                        if (tip == null) return null;

                        let merge = !blockPlaceContext.isSecondaryUseActive();
                        let thickness = calculateDripstoneThickness(level, pos, tip, merge);
                        return self
                            .defaultBlockState()
                            .setValue(BlockProperties.VERTICAL_DIRECTION, tip)
                            .setValue(BlockProperties.DRIPSTONE_THICKNESS, thickness)
                            .setValue(
                                BlockProperties.WATERLOGGED,
                                $Boolean(level.getFluidState(pos).getType() == $Fluids.WATER),
                            );
                    },

                    tick(blockState, serverLevel, blockPos, randomSource) {
                        if (
                            isPointedDripstoneWithDirection(blockState, Direction.UP) &&
                            !isValidPointedDripstonePlacement(serverLevel, blockPos, Direction.UP)
                        ) {
                            serverLevel.destroyBlock(blockPos, true);
                        } else {
                            spawnFallingStalactite(blockState, serverLevel, blockPos);
                        }
                    },
                },
                $BlockBehaviourProperties
                    .of()
                    .noOcclusion()
                    .dynamicShape()
                    .offsetType("xz")
                    .pushReaction("destroy")
                    .requiresCorrectToolForDrops()
                    .strength(0.5)
                    .explosionResistance(0.5)
                    // TODO: find out why making ice spikes tick randomly just straight up crashes the game
                    // .randomTicks()
                    .sound("glass"),
            );
            return self;
        })
        .tag("minecraft:mineable/pickaxe");

    let createOresForStone = (ores, tags, stone, hardness, resistance) => {
        ores.forEach((ore, index) => {
            event
                .create(`kubejs:${stone}_${ore}_ore`)
                .hardness(hardness)
                .resistance(resistance)
                .requiresTool()
                .tagBlock(
                    [
                        "nomansland:resonates_with_ritual_pickaxe",
                        "minecraft:mineable/pickaxe",
                        `c:ores/${ore}`,
                        "c:ores",
                    ].concat(tags[index]),
                );
        });
    };

    createOresForStone(
        ["coal", "copper", "iron", "gold", "redstone", "lapis"],
        [
            ["minecraft:coal_ores"],
            ["minecraft:copper_ores"],
            [
                "minecraft:iron_ores",
                "minecraft:needs_stone_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
            ],
            [
                "minecraft:gold_ores",
                "minecraft:guarded_by_piglins",
                "nomansland:incorrect_for_ritual_tool",
                "minecraft:needs_iron_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
                "minecraft:incorrect_for_stone_tool",
            ],
            [
                "minecraft:redstone_ores",
                "nomansland:incorrect_for_ritual_tool",
                "minecraft:needs_iron_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
                "minecraft:incorrect_for_stone_tool",
            ],
            ["minecraft:lapis_ores"],
        ],
        "shale",
        3,
        3,
    );

    createOresForStone(
        ["coal", "copper", "iron", "gold", "redstone", "lapis"],
        [
            ["minecraft:coal_ores"],
            ["minecraft:copper_ores"],
            [
                "minecraft:iron_ores",
                "minecraft:needs_stone_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
            ],
            [
                "minecraft:gold_ores",
                "minecraft:guarded_by_piglins",
                "nomansland:incorrect_for_ritual_tool",
                "minecraft:needs_iron_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
                "minecraft:incorrect_for_stone_tool",
            ],
            [
                "minecraft:redstone_ores",
                "nomansland:incorrect_for_ritual_tool",
                "minecraft:needs_iron_tool",
                "minecraft:incorrect_for_wooden_tool",
                "minecraft:incorrect_for_gold_tool",
                "minecraft:incorrect_for_stone_tool",
            ],
            ["minecraft:lapis_ores"],
        ],
        "jasper",
        3,
        3,
    );

});

// register the block item
StartupEvents.registry("item", (event) => {
    let $BlockItem = Java.loadClass("net.minecraft.world.item.BlockItem");
    let $IProperties = Java.loadClass("net.minecraft.world.item.Item$Properties");

    event.createCustom(
        "kubejs:ice_spike",
        () => new $BlockItem(Block.getBlock("kubejs:ice_spike"), new $IProperties()),
    );
});
