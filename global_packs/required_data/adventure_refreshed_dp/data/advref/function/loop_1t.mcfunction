schedule function advref:loop_1t 1t

# execute at @a[predicate=advref:using_running_shoes] run particle subtle_effects:small_dust_cloud

execute as @a[tag=!advref.starter_kit] at @s run function advref:starter_kit

execute unless score dev advref.init matches 1 as @e[type=marker,tag=advref.crafting_mat] at @s run function advref:crafting_mat

# TODO: why the fuck can i not spawn taiga spiders using normal biome spawners
execute as @e[type=husk,tag=!advref.spawned] at @s run function advref:on_spawn/husk
execute as @e[type=skeleton,tag=!advref.spawned] at @s run function advref:on_spawn/skeleton
execute as @e[type=spider,tag=!advref.spawned] at @s run function advref:on_spawn/spider
execute as @e[type=creeper,tag=!advref.spawned] at @s run function advref:on_spawn/creeper
execute as @e[type=incendiary,tag=!advref.spawned] at @s run function advref:on_spawn/incendiary