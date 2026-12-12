tag @s add advref.spawned

execute if biome ~ ~ ~ minecraft:lush_caves run summon spider_overhaul:taiga_spider ~ ~ ~ {Tags:["advref.mob_replacement"]}
execute if biome ~ ~ ~ advref:glacial_crevasse run summon spider_overhaul:ice_spider ~ ~ ~ {Tags:["advref.mob_replacement"]}
execute if biome ~ ~ ~ advref:dessicated_depths run summon spider_overhaul:savanna_spider ~ ~ ~ {Tags:["advref.mob_replacement"]}

execute if entity @e[tag=advref.mob_replacement,distance=..1] run tp @s ~ -5000 ~
execute if entity @e[tag=advref.mob_replacement,distance=..1] run kill @s