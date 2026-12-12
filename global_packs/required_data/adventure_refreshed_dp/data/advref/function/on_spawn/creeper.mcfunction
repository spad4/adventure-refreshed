tag @s add advref.spawned
execute if biome ~ ~ ~ minecraft:lush_caves run summon creeperoverhaul:jungle_creeper ~ ~ ~ {Tags:["advref.mob_replacement"]}


execute if entity @e[tag=advref.mob_replacement,distance=..1] run tp @s ~ -5000 ~
execute if entity @e[tag=advref.mob_replacement,distance=..1] run kill @s