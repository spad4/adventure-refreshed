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
});

StartupEvents.registry("item", (event) => {
    let $BlockItem = Java.loadClass("net.minecraft.world.item.BlockItem");
    let $IProperties = Java.loadClass("net.minecraft.world.item.Item$Properties");

    event.createCustom(
        "kubejs:ice_spike",
        () => new $BlockItem(Block.getBlock("kubejs:ice_spike"), new $IProperties()),
    );
});
