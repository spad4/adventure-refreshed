tag @s add advref.spawned
execute if biome ~ ~ ~ advref:glacial_crevasse run summon rottencreatures:frostbitten ~ ~ ~ {Tags:["advref.mob_replacement"]}


execute if entity @e[tag=advref.mob_replacement,distance=..1] run tp @s ~ -5000 ~
execute if entity @e[tag=advref.mob_replacement,distance=..1] run kill @s