const TEN_SECONDS = 200; // in ticks
const TWENTY_SECONDS = 400; // in ticks
const AGING_TEMP = {
    HOT: "hot",
    COLD: "cold",
    NORMAL: "normal"
}

const REMOVE_ALL = [
    "#handcrafted:trophies"
];

const REMOVE_CRAFTING_SHAPELESS = [
    "minecraft:mushroom_stew",
    "minecraft:beetroot_soup",
    "minecraft:rabbit_stew",
    "nomansland:mashed_potatoes_with_mushrooms",
    "bountifulfares:crusted_beef",
    "bountifulfares:apple_compote_jar",
    "bountifulfares:orange_compote_jar",
    "bountifulfares:lemon_compote_jar",
    "bountifulfares:plum_compote_jar",
    "bountifulfares:hoary_compote_jar",
    "bountifulfares:leek_stew",
    "bountifulfares:fish_stew",
    "bountifulfares:apple_stew",
    "bountifulfares:coconut_stew",
    "bountifulfares:coconut_crusted_cod",
    "bountifulfares:passion_glazed_salmon",
    "bountifulfares:bountiful_stew",
    "farmersdelight:wheat_dough",
    "bountifulfares:passion_fruit_tart",
    "bountifulfares:passion_fruit_tart",
    "bountifulfares:elderberry_tart",
    "bountifulfares:lapisberry_tart",
    "bountifulfares:glow_berry_tart",
    "bountifulfares:sweet_berry_tart",
    "bountifulfares:orange_pie",
    "bountifulfares:lemon_pie",
    "bountifulfares:plum_pie",
    "bountifulfares:hoary_pie",
    "nomansland:pear_cobbler",
    "bountifulfares:melon_pie",
    "farmersdelight:organic_compost",
    "bountifulfares:coconut_half",
    "supplementaries:lumisene_bucket",
    "supplementaries:lumisene_bottle",
    "minecraft:cookie",
    "farmersdelight:sweet_berry_cookie",
    "farmersdelight:honey_cookie",
    "farmersdelight:honey_glazed_ham_block",
    "spawn:clam_chowder"
];

const REMOVE_CRAFTING_SHAPED = [
    "minecraft:bread",
    "minecraft:cookie",
    "minecraft:cake",
    "nomansland:fruit_cake",
];

const REMOVE_COOKING_POT = [
    "bountifulfares:crimson_chow",
    "bountifulfares:warped_chow",
    "bountifulfares:sea_salad"
];

const REPLACE_WHEAT_WITH_FLOUR = [
    "minersdelight:bat_cookie",
    "minersdelight:crunchy_bar",
    "farmersdelight:sweet_berry_cookie",
    "farmersdelight:honey_cookie",
    "nomansdelight:nut_bun",
    "farmersdelight:apple_pie",
    "minecraft:cake",
    "spawn:date_cookie",
    "minecraft:cookie"
];

function itemToObject(id) {
    return id[0] == "#" ? { tag: id.substring(1) } : { item: id }
}

ServerEvents.recipes(event => {

    const editOutputShaped = (output, amount, shape, map) => {
        event.remove({ output: output, type: "minecraft:crafting_shaped" })
        event.shaped(Item.of(output, amount), shape, map)
    }

    const addShapeless = (output, amount, ingredients) => {
        event.shapeless(Item.of(output, amount), ingredients)
    }

    const addShaped = (output, amount, shape, map) => {
        event.shaped(Item.of(output, amount), shape, map)
    }

    const editShapeless = (output, amount, ingredients) => {
        event.remove({ output: output })
        event.shapeless(Item.of(output, amount), ingredients)
    }

    const editShapelessByInput = (input, output, amount, ingredients) => {
        event.remove({ input: input, output: output })
        event.shapeless(Item.of(output, amount), ingredients)
    }

    const editShaped = (output, amount, shape, map) => {
        event.remove({ output: output })
        event.shaped(Item.of(output, amount), shape, map)
    }

    const editShapedByInput = (input, output, amount, shape, map) => {
        event.remove({ input: input, output: output })
        event.shaped(Item.of(output, amount), shape, map)
    }

    const addCooking = (output, ingredients, amount, container, time) => {
        let recipe = {
            type: "farmersdelight:cooking",
            ingredients: ingredients.map(itemToObject),
            result: {
                id: output,
                count: amount
            },
            cooktime: time
        }
        if (container) {
            recipe.container = {
                id: container,
                count: 1
            }
        }
        event.custom(recipe)
    }

    const addMonsterCooking = (output, ingredients, amount, time, container) => {
        let recipe = {
            type: "dungeonsdelight:monster_cooking",
            ingredients: ingredients.map(itemToObject),
            result: {
                id: output,
                count: amount
            },
            cooktime: time
        }
        event.custom(recipe)
    }

    const addAging = (output, amount, ingredients, time, temperature, container) => {
        let recipe = {
            type: "culturaldelights:aging",
            ingredients: ingredients.map(itemToObject),
            result: {
                id: output,
                count: amount
            },
            cooktime: time
        }
        if (temperature != AGING_TEMP.NORMAL) {
            recipe.temperature = temperature;
        }
        if (container) {
            recipe.container = {
                item: container
            }
        }
        event.custom(recipe);
    }

    const addBaking = (output, amount, ingredients, time) => {
        let recipe = {
            type: "culturaldelights:baking",
            ingredients: ingredients.map(itemToObject),
            result: {
                id: output,
                count: amount
            },
            cooktime: time
        }
        event.custom(recipe);
    }

    const addCuttingSimple = (output, input, amount, tool) => {
        const ingredientObject = [itemToObject(input),]
        const toolObject = [itemToObject(tool),]
        event.custom({
            type: "farmersdelight:cutting",
            ingredients: ingredientObject,
            result: [{
                item: {
                    id: output,
                    count: amount
                }
            }],
            tool: toolObject
        })
    }

    const addMilling = (output, input, amount) => {
        const ingredientObject = [itemToObject(input),]
        event.custom({
            type: "bountifulfares:milling",
            ingredient: ingredientObject,
            result: {
                id: output
            },
            result_count: amount
        })
    }

    const editMilling = (output, input, amount) => {
        event.remove({ output: output, type: "bountifulfares:milling" })
        addMilling(output, input, amount)
    }

    const replaceWithCooking = (output, ingredients, amount, container, time) => {
        event.remove({ output: output })
        addCooking(output, ingredients, amount, container, time)
    }
    
    const replaceWithMonsterCooking = (output, ingredients, amount, time) => {
        event.remove({ output: output })
        addMonsterCooking(output, ingredients, amount, time)
    }

    const replaceWithBaking = (output, amount, ingredients, time) => {
        event.remove({ output: output })
        addBaking(output, amount, ingredients, time)
    }

    const replaceWithAging = (output, amount, ingredients, time, temperature, container) => {
        event.remove({ output: output })
        addAging(output, amount, ingredients, time, temperature, container)
    }

    const replaceShapelessWithCooking = (output, ingredients, amount, container, time) => {
        event.remove({ output: output, type: "minecraft:crafting_shapeless" })
        addCooking(output, ingredients, amount, container, time)
    }

    const makeBlasting = (input, output, amount) => {
        event.blasting(Item.of(output, amount), input)
    }

    const replaceInput = (output, from, to) => {
        event.replaceInput({ output: output }, from, to)
    }

    REMOVE_ALL.forEach(item => {
        event.remove({ output: item })
    });

    REMOVE_CRAFTING_SHAPELESS.forEach(item => {
        event.remove({ output: item, type: "minecraft:crafting_shapeless" })
    });

    REMOVE_CRAFTING_SHAPED.forEach(item => {
        event.remove({ output: item, type: "minecraft:crafting_shaped" })
    });

    REMOVE_COOKING_POT.forEach(item => {
        event.remove({ output: item, type: "farmersdelight:cooking" })
    });

    // REPLACE_WHEAT_WITH_FLOUR.forEach(item => {
    //     replaceInput(item, "minecraft:wheat", "bountifulfares:flour")
    // });

    // event.replaceInput({input: "dungeonsdelight:gritty_flesh"}, "dungeonsdelight:gritty_flesh", "dungeondelight:rotten_tripe")
    // event.replaceInput({input: "dungeonsdelight:brined_flesh"}, "dungeonsdelight:brined_flesh", "dungeondelight:rotten_tripe")
    // event.replaceInput({input: "#dungeonsdelight:fleshes"}, "#dungeonsdelight:fleshes", "dungeondelight:rotten_tripe")

    /** Blast Furnace Scrapping
     *  1 Tool -> 4 Nuggets * Ingot Count
     *  ex. 1 Iron Pickaxe -> 12 Iron Nuggets
     */
    event.remove({ type: "minecraft:smelting", output: "minecraft:iron_nugget" });
    event.remove({ type: "minecraft:blasting", output: "minecraft:iron_nugget" });
    event.remove({ type: "minecraft:smelting", output: "minecraft:gold_nugget" });
    event.remove({ type: "minecraft:blasting", output: "minecraft:gold_nugget" });
    makeBlasting("minecraft:iron_pickaxe", "minecraft:iron_nugget", 12);
    makeBlasting("minecraft:iron_axe", "minecraft:iron_nugget", 12);
    makeBlasting("minecraft:iron_sword", "minecraft:iron_nugget", 8);
    makeBlasting("minecraft:iron_hoe", "minecraft:iron_nugget", 8);
    makeBlasting("minecraft:iron_shovel", "minecraft:iron_nugget", 4);
    makeBlasting("minecraft:iron_helmet", "minecraft:iron_nugget", 20);
    makeBlasting("minecraft:iron_chestplate", "minecraft:iron_nugget", 32);
    makeBlasting("minecraft:iron_leggings", "minecraft:iron_nugget", 28);
    makeBlasting("minecraft:iron_boots", "minecraft:iron_nugget", 16);
    makeBlasting("minecraft:iron_horse_armor", "minecraft:iron_nugget", 24);
    makeBlasting("farmersdelight:iron_knife", "minecraft:iron_nugget", 4);
    makeBlasting("dungeonsdelight:iron_cleaver", "minecraft:iron_nugget", 12);
    makeBlasting("minecraft:golden_pickaxe", "minecraft:gold_nugget", 12);
    makeBlasting("minecraft:golden_axe", "minecraft:gold_nugget", 12);
    makeBlasting("minecraft:golden_sword", "minecraft:gold_nugget", 8);
    makeBlasting("minecraft:golden_hoe", "minecraft:gold_nugget", 8);
    makeBlasting("minecraft:golden_shovel", "minecraft:gold_nugget", 4);
    makeBlasting("minecraft:golden_helmet", "minecraft:gold_nugget", 20);
    makeBlasting("minecraft:golden_chestplate", "minecraft:gold_nugget", 32);
    makeBlasting("minecraft:golden_leggings", "minecraft:gold_nugget", 28);
    makeBlasting("minecraft:golden_boots", "minecraft:gold_nugget", 16);
    makeBlasting("minecraft:golden_horse_armor", "minecraft:gold_nugget", 24);
    makeBlasting("farmersdelight:golden_knife", "minecraft:gold_nugget", 4);
    makeBlasting("dungeonsdelight:golden_cleaver", "minecraft:gold_nugget", 12);
    makeBlasting("simplest_copper_gear:copper_pickaxe", "spelunkery:copper_nugget", 12);
    makeBlasting("simplest_copper_gear:copper_axe", "spelunkery:copper_nugget", 12);
    makeBlasting("simplest_copper_gear:copper_sword", "spelunkery:copper_nugget", 8);
    makeBlasting("simplest_copper_gear:copper_hoe", "spelunkery:copper_nugget", 8);
    makeBlasting("simplest_copper_gear:copper_shovel", "spelunkery:copper_nugget", 4);
    makeBlasting("simplest_copper_gear:copper_helmet", "spelunkery:copper_nugget", 20);
    makeBlasting("simplest_copper_gear:copper_chestplate", "spelunkery:copper_nugget", 32);
    makeBlasting("simplest_copper_gear:copper_leggings", "spelunkery:copper_nugget", 28);
    makeBlasting("simplest_copper_gear:copper_boots", "spelunkery:copper_nugget", 16);

    /** Fences
     *  4 Planks -> 4 Fences
     */
    event.forEachRecipe({
        output: "#c:fences"
    }, recipe => {

        let output = Item.of(recipe.originalRecipeResult, 4);
        let ingredients = recipe.originalRecipeIngredients;

        event.shaped(output, [
            "#|#",
            "#|#"
        ],
            {
                "#": ingredients[0],
                "|": ingredients[1]
            }
        );
        recipe.remove()
    });

    /** Storage Blocks
     * 1 Storage Block -> 8 Ingots
     * 8 Ingots -> 1 Storage Block
     * 1 Ingot -> 8 Nuggets
     * 8 Nuggets -> 1 Ingot
     */
    
    const storageRecipeFunction = (recipe) => {

        let output = recipe.originalRecipeResult;
        let originalIngredient = recipe.originalRecipeIngredients[0]

        if (output == "minecraft:copper_block") return;

        recipe.remove();
        event.remove({
            input: SizedIngredient.of(output),
            output: originalIngredient
        });

        event.shaped(output, [
            "###",
            "# #",
            "###"
        ],
            {
                "#": originalIngredient
            });
        event.shapeless(Item.of(originalIngredient.first, 8), output);
    }

    event.forEachRecipe({
        output: "#c:storage_blocks",
        type: "minecraft:crafting_shaped"
    }, storageRecipeFunction);

    event.forEachRecipe({
        output: "#c:storage_blocks",
        type: "minecraft:crafting_shapeless"
    }, storageRecipeFunction);

    event.forEachRecipe({
        input: "#c:nuggets",
        output: "#c:ingots"
    }, recipe => {

        let output = recipe.originalRecipeResult;
        let originalIngredient = recipe.originalRecipeIngredients[0]

        recipe.remove();
        event.remove({
            input: SizedIngredient.of(output),
            output: originalIngredient
        });

        event.shaped(output, [
            "###",
            "# #",
            "###"
        ],
            {
                "#": originalIngredient
            });
        event.shapeless(Item.of(originalIngredient.first, 8), output);
    });

    editOutputShaped("minecraft:copper_ingot", 1, [
        "###",
        "# #",
        "###"
    ],
        {
            "#": "spelunkery:copper_nugget"
        }
    );

    editShapeless("spelunkery:copper_nugget", 8, ["minecraft:copper_ingot"])

    editShaped("minecraft:packed_ice", 1, ["CCC","CCC","CCC"], {"C": "minecraft:ice"})
    editShaped("minecraft:blue_ice", 1, ["CCC","CCC","CCC"], {"C": "minecraft:packed_ice"})

    /** Carpet
     * 2 Wool -> 4 Carpets
     */
    const updateCarpet = recipe => {

        let output = recipe.originalRecipeResult;
        let originalIngredient = recipe.originalRecipeIngredients[0]

        recipe.remove();
        event.remove({
            input: SizedIngredient.of(output),
            output: originalIngredient
        });

        event.shaped(Item.of(output, 4), [
            "##",
        ],
            {
                "#": originalIngredient
            }
        );
    }

    event.forEachRecipe({
        input: "#minecraft:wool",
        output: "#minecraft:wool_carpets"
    }, updateCarpet);

    editOutputShaped("minecraft:moss_carpet", 4,
        [
            "MM"
        ],
        {
            M: "minecraft:moss_block",
        }
    );
    editOutputShaped("bountifulfares:coir_carpet", 4,
        [
            "MM"
        ],
        {
            M: "bountifulfares:packed_coconut_coir",
        }
    );
    editOutputShaped("spawn:red_algae_carpet", 4,
        [
            "MM"
        ],
        {
            M: "spawn:red_algae_block",
        }
    );

    /** Glass Panes
     *  4 Glass -> 16 Panes
     *  4 Panes -> 1 Glass
     */
    event.forEachRecipe({
        input: "#c:glass_blocks",
        output: "#c:glass_panes"
    }, recipe => {

        let output = recipe.originalRecipeResult;
        let originalIngredient = recipe.originalRecipeIngredients[0];

        recipe.remove();

        event.shaped(output, [
            "##",
            "##"
        ],
            {
                "#": originalIngredient
            }
        );

    });

    /**
     * Counters
     */
    event.forEachRecipe({
        output: "#handcrafted:counters"
    }, recipe => {

        let output = recipe.originalRecipeResult;
        output.count = 1;
        let originalIngredient = recipe.originalRecipeIngredients.find(ingredient => ingredient.getFirst().id.indexOf("planks") != -1);

        let split_id = originalIngredient.getFirst().id.split(":");
        let namespace = split_id[0];
        let material = split_id[1].split("_")[0];

        const itemRegistry = Registry.of("item");
        const potentialForms = [
            `another_furniture:${material}_drawer`,
            `everycomp:af/${namespace}/${material}_drawer`
        ];
        let drawer_id = potentialForms.find(id => itemRegistry.contains(id));

        recipe.remove();
        event.shaped(output, [
            "C",
            "D"
        ],
            {
                D: drawer_id,
                C: "minecraft:calcite"
            }
        );
    })

    /** Bountiful Fares Tea
     *  -> Cooking Pot
     */

    replaceShapelessWithCooking(
        "bountifulfares:green_tea_bottle",
        ["bountifulfares:tea_leaves", "bountifulfares:tea_leaves"],
        1, "bountifulfares:jar", TEN_SECONDS
    );
    replaceShapelessWithCooking(
        "bountifulfares:black_tea_bottle",
        ["bountifulfares:dried_tea_leaves", "bountifulfares:dried_tea_leaves"],
        1, "bountifulfares:jar", TEN_SECONDS
    );
    replaceShapelessWithCooking(
        "bountifulfares:chamomile_tea_bottle",
        ["bountifulfares:chamomile_flowers", "bountifulfares:chamomile_flowers", "bountifulfares:chamomile_flowers", "bountifulfares:chamomile_flowers"],
        1, "bountifulfares:jar", TEN_SECONDS
    );
    replaceShapelessWithCooking(
        "bountifulfares:honeysuckle_tea_bottle",
        ["bountifulfares:honeysuckle", "bountifulfares:honeysuckle"],
        1, "bountifulfares:jar", TEN_SECONDS
    );
    replaceShapelessWithCooking(
        "bountifulfares:bellflower_tea_bottle",
        ["bountifulfares:violet_bellflower", "bountifulfares:violet_bellflower"],
        1, "bountifulfares:jar", TEN_SECONDS
    );
    replaceShapelessWithCooking(
        "bountifulfares:torchflower_tea_bottle",
        ["minecraft:torchflower", "minecraft:torchflower"],
        1, "bountifulfares:jar", TEN_SECONDS
    );


    /** Bountiful Fares Slice Compacting
     */

    const sliceCrafting = (output, slice_id, number) => {
        addShapeless(output, 1, new Array(number).fill(slice_id))
    }

    sliceCrafting("bountifulfares:passion_fruit_tart", "delightful_fares:passion_fruit_tart_slice", 4);
    sliceCrafting("bountifulfares:elderberry_tart", "delightful_fares:elderberry_tart_slice", 4);
    sliceCrafting("bountifulfares:glow_berry_tart", "delightful_fares:glow_berry_tart_slice", 4);
    sliceCrafting("bountifulfares:sweet_berry_tart", "delightful_fares:sweet_berry_tart_slice", 4);
    sliceCrafting("bountifulfares:lapisberry_tart", "delightful_fares:lapis_berry_tart_slice", 4);
    sliceCrafting("bountifulfares:cocoa_cake", "delightful_fares:cocoa_cake_slice", 7);
    sliceCrafting("bountifulfares:coconut_cake", "delightful_fares:coconut_cake_slice", 7);
    sliceCrafting("bountifulfares:sponge_cake", "delightful_fares:sponge_cake_slice", 7);
    sliceCrafting("bountifulfares:melon_pie", "delightful_fares:melon_pie_slice", 4);
    sliceCrafting("bountifulfares:orange_pie", "delightful_fares:orange_pie_slice", 4);
    sliceCrafting("bountifulfares:lemon_pie", "delightful_fares:lemon_pie_slice", 4);
    sliceCrafting("bountifulfares:plum_pie", "delightful_fares:plum_pie_slice", 4);
    sliceCrafting("bountifulfares:hoary_pie", "delightful_fares:hoary_pie_slice", 4);

    /**
     * Cultural Delights Integration
     */

    replaceWithCooking("culturaldelights:lemonade",[
        "bountifulfares:lemon",
        "bountifulfares:lemon",
        "minecraft:sugar"
    ], 1, "minecraft:glass_bottle", TWENTY_SECONDS);

    replaceWithAging("culturaldelights:lemon_liqueur", 1, [
        "minecraft:water_bucket",
        "minecraft:potato",
        "minecraft:sugar",
        "minecraft:brown_mushroom",
        "bountifulfares:lemon",
        "bountifulfares:lemon",
    ], TEN_SECONDS, AGING_TEMP.NORMAL, "minecraft:glass_bottle");

    replaceWithAging("culturaldelights:mojito", 1, [
        "culturaldelights:rum",
        "nomansland:wild_mint",
        "minecraft:sugar",
        "minecraft:ice",
        "bountifulfares:lemon",
        "bountifulfares:lemon",
    ], TEN_SECONDS, AGING_TEMP.COLD, "minecraft:glass_bottle");

    replaceWithAging("culturaldelights:margarita", 1, [
        "culturaldelights:tequila",
        "culturaldelights:lemon_liqueur",
        "culturaldelights:salt",
        "minecraft:ice",
        "bountifulfares:lemon",
        "bountifulfares:lemon",
    ], TEN_SECONDS, AGING_TEMP.COLD, "minecraft:glass_bottle");

    replaceWithAging("culturaldelights:cola", 1, [
        "minecraft:water_bucket",
        "minecraft:ice",
        "culturaldelights:cinnamon",
        "culturaldelights:cinnamon",
        "minecraft:sugar",
        "bountifulfares:lemon",
    ], TEN_SECONDS, AGING_TEMP.COLD, "minecraft:glass_bottle");

    replaceWithBaking("culturaldelights:lemon_muffin", 1, [
        "bountifulfares:flour",
        "bountifulfares:lemon",
        "minecraft:sugar",
        "culturaldelights:salt",
        "minecraft:poppy",
    ], TEN_SECONDS)

    editShapeless("culturaldelights:calamari_roll", 2, [
        "minecraft:dried_kelp",
        "farmersdelight:cooked_rice",
        "minersdelight:tentacles",
        "minersdelight:tentacles",
    ])
    
    editShapeless("culturaldelights:cooking_oil", 1, [
        "spawn:sunflower_seeds",
        "spawn:sunflower_seeds",
        "spawn:sunflower_seeds",
        "spawn:sunflower_seeds",
    ])

    replaceWithCooking("culturaldelights:cinnamon_mint_curry", [
        "culturaldelights:cinnamon",
        "nomansland:wild_mint",
        "farmersdelight:rice",
        "culturaldelights:corn_cob",
        "#c:foods/raw_chicken",
        "#c:drinks/milk",
    ], 1, "minecraft:bowl", TEN_SECONDS)

    addCooking("culturaldelights:cinnamon_mint_curry", [
        "culturaldelights:cinnamon",
        "nomansland:wild_mint",
        "farmersdelight:rice",
        "culturaldelights:corn_cob",
        "culturaldelights:tofu",
        "#c:drinks/milk",
    ], 1, "minecraft:bowl", TEN_SECONDS);

    editShapeless("culturaldelights:marshmallow", 4, [
        "#c:eggs",
        "minecraft:sugar",
        "minecraft:sugar",
        "#advref:gelatinous",
    ])

    replaceWithCooking("culturaldelights:popcorn_bucket", [
        "culturaldelights:corn_kernels",
        "culturaldelights:corn_kernels",
        "culturaldelights:corn_kernels",
        "culturaldelights:corn_kernels",
        "culturaldelights:butter",
        "culturaldelights:salt",
    ], 1, "minecraft:bucket", TEN_SECONDS)

    addCuttingSimple("culturaldelights:rustic_loaf_slice", "bountifulfares:artisan_bread", 7, "#c:tools/knife")

    addShapeless("bountifulfares:artisan_bread", 1, [
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
        "culturaldelights:rustic_loaf_slice",
    ])

    /**
     * Delightful Fares Tea Recipes
     * 1 Tea Ingredient -> 2 Tea Ingredients
     */
    editShapeless("delightful_fares:chamomile_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "bountifulfares:chamomile_flowers",
        "bountifulfares:chamomile_flowers",
        "bountifulfares:chamomile_flowers",
        "bountifulfares:chamomile_flowers",
    ]);
    editShapeless("delightful_fares:honeysuckle_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "bountifulfares:honeysuckle",
        "bountifulfares:honeysuckle",
    ]);
    editShapeless("delightful_fares:bellflower_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "bountifulfares:violet_bellflower",
        "bountifulfares:violet_bellflower",
    ]);
    editShapeless("delightful_fares:torchflower_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "minecraft:torchflower",
        "minecraft:torchflower",
    ]);
    editShapeless("delightful_fares:green_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "bountifulfares:tea_leaves",
        "bountifulfares:tea_leaves",
    ]);
    editShapeless("delightful_fares:black_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "bountifulfares:dried_tea_leaves",
        "bountifulfares:dried_tea_leaves",
    ]);
    editShapeless("delightful_fares:red_tea_bag", 1, [
        "delightful_fares:tea_bag",
        "delightful_fares:fermented_tea_leaves",
        "delightful_fares:fermented_tea_leaves",
    ]);

    /**
     * Spawn Shell Fragments -> No Man's Land Seashells
     */
    addShapeless("nomansland:seashells", 1, [
        "spawn:clam"
    ]);
    addShaped("spawn:casting_net", 1, [
        " S ",
        "RRR",
        "RRR"
    ], {
        S: "nomansland:seashells",
        R: "farmersdelight:rope"
    });
    addShaped("spawn:pigment_shifter", 1, [
        "SSS",
        "SHS",
        "PPP"
    ], {
        S: "nomansland:seashells",
        H: "minecraft:heart_of_the_sea",
        P: "#spawn:pigment_shifter_base"
    });
    addShapeless("minecraft:bone_meal", 1, ["nomansland:seashells"])

    const addShellCase = (color) => {
        addShaped("spawn:clam_case_" + color, 1, [
            " S ",
            "SDS",
            " S "
        ], {
            S: "nomansland:seashells",
            D: `minecraft:${color}_dye`
        });
    }

    addShellCase("white")
    addShellCase("yellow")
    addShellCase("red")
    addShellCase("purple")

    /**
     * Dungeons Delight Flesh Replacement
     * Any Flesh Item -> Rotten Tripe
     */

    replaceWithMonsterCooking("dungeonsdelight:bloody_mary", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:silverfish_abdomen",
        "#c:crops/cabbage",
    ], 1, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:gyudon", [
        "dungeonsdelight:rotten_tripe",
        "#dungeonsdelight:sculk_cheese",
        "farmersdelight:cooked_rice",
        "farmersdelight:fried_egg",
        "farmersdelight:onion",
    ], 1, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:rubaboo", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "#dungeonsdelight:rubaboo_ingredients",
        "#advref:gelatinous",
    ], 1, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:rubaboo_cup", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "#dungeonsdelight:rubaboo_ingredients",
        "#advref:gelatinous",
    ], 2, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:salt_soaked_stew", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "minecraft:kelp",
        "minecraft:salmon",
        "minecraft:beetroot",
    ], 1, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:salt_soaked_stew_cup", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "minecraft:kelp",
        "minecraft:salmon",
        "minecraft:beetroot",
    ], 2, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:soaked_skewer", [
        "dungeonsdelight:rotten_tripe",
        "minersdelight:tentacles",
        "#dungeonsdelight:sea_plants",
        "#dungeonsdelight:sea_plants",
    ], 1, TEN_SECONDS)

    replaceWithMonsterCooking("dungeonsdelight:terrine_loaf", [
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:rotten_tripe",
        "dungeonsdelight:slime_noodles",
        "dungeonsdelight:rotbulb",
        "dungeonsdelight:ancient_egg",
    ], 1, TEN_SECONDS)


    /** 
     * Cultural Delights Baking Parity
    */

    event.remove({type:"culturaldelights:baking", output:"minecraft:cake"})
    addBaking("minecraft:cake", 1, [
        "#c:drinks/milk",
        "minecraft:sweet_berries",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "minecraft:sugar",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
    ], TWENTY_SECONDS)
    
    addBaking("nomansland:fruit_cake", 1, [
        "minecraft:sweet_berries",
        "minecraft:apple",
        "nomansland:pear",
        "#c:drinks/milk",
        "#c:eggs",
        "#c:drinks/milk",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
    ], TWENTY_SECONDS)

    replaceWithBaking("minecraft:pumpkin_pie", 1, [
        "farmersdelight:pumpkin_slice",
        "farmersdelight:pumpkin_slice",
        "farmersdelight:pumpkin_slice",
        "#c:eggs",
        "minecraft:sugar",
        "farmersdelight:pumpkin_slice",
        "farmersdelight:pie_crust",
    ], TWENTY_SECONDS);
    addShapeless("minecraft:pumpkin_pie", 1, [
        "farmersdelight:pumpkin_pie_slice",
        "farmersdelight:pumpkin_pie_slice",
        "farmersdelight:pumpkin_pie_slice",
        "farmersdelight:pumpkin_pie_slice",
    ])

    editShapeless("supplementaries:pancake", 3, [
        "minecraft:sugar",
        "#c:drinks/milk",
        "#c:eggs",
        "#advref:flour"
    ])

    addBaking("nomansland:pear_cobbler", 1, [
        "nomansland:pear",
        "nomansland:pear",
        "nomansland:pear",
        "minecraft:sugar",
        "#c:eggs",
        "minecraft:sugar",
        "nomansland:walnuts",
        "farmersdelight:pie_crust",
        "nomansland:walnuts",
    ], TWENTY_SECONDS)

    editShapeless("minersdelight:vegan_wrap", 1, [
        "culturaldelights:tortilla",
        "farmersdelight:onion",
        "#minersdelight:baked_cave_carrot",
    ])

    editShapeless("nomansdelight:horse_wrap", 1, [
        "culturaldelights:tortilla",
        "#c:foods/cooked_horse",
        "#c:crops/cabbage",
        "farmersdelight:tomato",
    ])

    replaceWithBaking("minersdelight:fake_meatloaf", 1, [
        "#minersdelight:baked_cave_carrot",
        "#minersdelight:baked_cave_carrot",
        "minecraft:carrot",
        "bountifulfares:flour",
        "#c:eggs",
        "farmersdelight:onion",
        "minecraft:bowl"
    ], TWENTY_SECONDS)

    replaceWithBaking("minersdelight:stuffed_squid", 1, [
        "#c:foods/squid",
        "farmersdelight:rice",
        "farmersdelight:rice",
        "#advref:carrots",
        "#c:eggs",
        "farmersdelight:onion",
        "minecraft:bowl",
    ], TWENTY_SECONDS)

    replaceWithBaking("farmersdelight:baked_cod_stew", 1, [
        "#c:foods/raw_cod",
        "minecraft:potato",
        "#c:eggs",
        "farmersdelight:tomato",
        "minecraft:bowl"
    ], TEN_SECONDS)
    
    replaceWithBaking("bountifulfares:artisan_bread", 1, [
        "#c:eggs",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "culturaldelights:salt",
    ])
    replaceWithBaking("bountifulfares:walnut_cookie", 4, [
        "nomansland:walnuts",
        "farmersdelight:wheat_dough",
        "minecraft:sugar",
    ], TEN_SECONDS)
    replaceWithBaking("bountifulfares:artisan_cookie", 4, [
        "bountifulfares:elderberries",
        "farmersdelight:wheat_dough",
        "minecraft:sugar",
    ], TEN_SECONDS)

    replaceWithBaking("bountifulfares:passion_fruit_tart", 1, [
        "bountifulfares:passion_fruit",
        "bountifulfares:passion_fruit",
        "bountifulfares:passion_fruit",
        "minecraft:sugar",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "farmersdelight:pie_crust",
        "#c:eggs",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:elderberry_tart", 1, [
        "bountifulfares:elderberries",
        "bountifulfares:elderberries",
        "bountifulfares:elderberries",
        "minecraft:sugar",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "farmersdelight:pie_crust",
        "#c:eggs",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:glow_berry_tart", 1, [
        "minecraft:glow_berries",
        "minecraft:glow_berries",
        "minecraft:glow_berries",
        "minecraft:sugar",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "farmersdelight:pie_crust",
        "#c:eggs",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:sweet_berry_tart", 1, [
        "minecraft:sweet_berries",
        "minecraft:sweet_berries",
        "minecraft:sweet_berries",
        "minecraft:sugar",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "farmersdelight:pie_crust",
        "#c:eggs",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:lapisberry_tart", 1, [
        "bountifulfares:lapisberries",
        "bountifulfares:lapisberries",
        "bountifulfares:lapisberries",
        "minecraft:sugar",
        "#c:drinks/milk",
        "minecraft:sugar",
        "#c:eggs",
        "farmersdelight:pie_crust",
        "#c:eggs",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:cocoa_cake", 1, [
        "#c:drinks/milk",
        "#c:drinks/milk",
        "#c:drinks/milk",
        "minecraft:cocoa_beans",
        "#c:eggs",
        "minecraft:cocoa_beans",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:coconut_cake", 1, [
        "bountifulfares:coconut_half",
        "bountifulfares:coconut_half",
        "bountifulfares:coconut_half",
        "minecraft:sugar",
        "#c:eggs",
        "minecraft:sugar",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:melon_pie", 1, [
        "minecraft:melon_slice",
        "minecraft:melon_slice",
        "minecraft:melon_slice",
        "minecraft:sugar",
        "bountifulfares:citrus_essence",
        "minecraft:sugar",
        "farmersdelight:pie_crust",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:orange_pie", 1, [
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "bountifulfares:orange",
        "bountifulfares:orange",
        "bountifulfares:orange",
        "minecraft:sugar",
        "farmersdelight:pie_crust",
        "minecraft:sugar",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:lemon_pie", 1, [
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "bountifulfares:lemon",
        "bountifulfares:lemon",
        "bountifulfares:lemon",
        "minecraft:sugar",
        "farmersdelight:pie_crust",
        "minecraft:sugar",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:plum_pie", 1, [
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "bountifulfares:plum",
        "bountifulfares:plum",
        "bountifulfares:plum",
        "minecraft:sugar",
        "farmersdelight:pie_crust",
        "minecraft:sugar",
    ], TWENTY_SECONDS)
    replaceWithBaking("bountifulfares:hoary_pie", 1, [
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "#advref:wheat_grain",
        "bountifulfares:hoary_apple",
        "bountifulfares:hoary_apple",
        "bountifulfares:hoary_apple",
        "minecraft:sugar",
        "farmersdelight:pie_crust",
        "minecraft:sugar",
    ], TWENTY_SECONDS);

    editShapeless("spawn:tuna_sandwich", 1, [
        "#c:foods/bread",
        "spawn:cooked_tuna_chunk",
        "#c:crops/cabbage",
        "#c:crops/cabbage",
    ])

    replaceWithBaking("spawn:date_cookie", 4, [
        "spawn:dates",
        "farmersdelight:wheat_dough",
        "minecraft:sugar"
    ], TEN_SECONDS)
    addBaking("spawn:date_cookie", 4, [
        "spawn:dates",
        "minecraft:wheat",
        "minecraft:wheat",
        "minecraft:sugar"
    ], TEN_SECONDS)
    replaceWithBaking("minersdelight:bat_cookie", 8, [
        "minersdelight:smoked_bat_wing",
        "farmersdelight:wheat_dough",
        "minecraft:sugar"
    ], TEN_SECONDS)
    addBaking("minersdelight:bat_cookie", 8, [
        "minersdelight:smoked_bat_wing",
        "minecraft:wheat",
        "minecraft:wheat",
        "minecraft:sugar"
    ], TEN_SECONDS)

    addBaking("nomansland:horse_steak", 3, [
        "nomansland:raw_horse",
        "nomansland:raw_horse",
        "nomansland:raw_horse",
    ], TEN_SECONDS)
    addBaking("nomansdelight:cooked_horse_cuts", 3, [
        "nomansdelight:horse_cuts",
        "nomansdelight:horse_cuts",
        "nomansdelight:horse_cuts",
    ], TEN_SECONDS)
    addBaking("nomansland:cooked_venison", 3, [
        "nomansland:raw_venison",
        "nomansland:raw_venison",
        "nomansland:raw_venison",
    ], TEN_SECONDS)
    addBaking("nomansdelight:cooked_venison_chop", 3, [
        "nomansdelight:venison_chop",
        "nomansdelight:venison_chop",
        "nomansdelight:venison_chop",
    ], TEN_SECONDS)
    addBaking("nomansland:cooked_billhook_bass", 3, [
        "nomansland:billhook_bass",
        "nomansland:billhook_bass",
        "nomansland:billhook_bass",
    ], TEN_SECONDS)
    addBaking("nomansdelight:cooked_billhook_bass_slice", 3, [
        "nomansdelight:billhook_bass_slice",
        "nomansdelight:billhook_bass_slice",
        "nomansdelight:billhook_bass_slice",
    ], TEN_SECONDS)
    addBaking("nomansland:cooked_frog_leg", 3, [
        "nomansland:frog_leg",
        "nomansland:frog_leg",
        "nomansland:frog_leg",
    ], TEN_SECONDS)
    addBaking("minersdelight:baked_tentacles", 3, [
        "minersdelight:tentacles",
        "minersdelight:tentacles",
        "minersdelight:tentacles",
    ], TEN_SECONDS)
    addBaking("minersdelight:baked_squid", 3, [
        "#advref:whole_raw_squid",
        "#advref:whole_raw_squid",
        "#advref:whole_raw_squid",
    ], TEN_SECONDS)
    addBaking("minersdelight:baked_cave_carrot", 3, [
        "minersdelight:cave_carrot",
        "minersdelight:cave_carrot",
        "minersdelight:cave_carrot",
    ], TEN_SECONDS)
    addBaking("dungeonsdelight:cooked_snifferwurst", 3, [
        "dungeonsdelight:snifferwurst",
        "dungeonsdelight:snifferwurst",
        "dungeonsdelight:snifferwurst",
    ], TEN_SECONDS)
    addBaking("spawn:cooked_tuna_chunk", 3, [
        "spawn:tuna_chunk",
        "spawn:tuna_chunk",
        "spawn:tuna_chunk",
    ], TEN_SECONDS)
    addBaking("spawn:cooked_tuna_slice", 3, [
        "spawn:tuna_slice",
        "spawn:tuna_slice",
        "spawn:tuna_slice",
    ], TEN_SECONDS)
    addBaking("farmersdelight:cooked_salmon_slice", 3, [
        "farmersdelight:salmon_slice",
        "farmersdelight:salmon_slice",
        "farmersdelight:salmon_slice",
    ], TEN_SECONDS)

    event.remove({type:"culturaldelights:baking", input: "farmersdelight:salmon_slice", output: "farmersdelight:cooked_cod_slice"})

    editShapeless("nomansland:pesto_bottle", 1, [
        "nomansland:pine_nuts",
        "minecraft:fern",
        "culturaldelights:cooking_oil",
        "culturaldelights:cheese_wedge",
        "minecraft:glass_bottle"
    ])

    replaceWithBaking("nomansdelight:pesto_pizza", 1, [
        "#c:foods/cooked_venison",
        "nomansland:pesto_bottle",
        "#c:foods/cooked_venison",
        "farmersdelight:wheat_dough",
        "#c:eggs",
        "farmersdelight:wheat_dough",
    ])

    /**
     * Bountiful Fares Fermenting
     * Fermenting Vessel -> Vat
     */

    replaceWithAging("bountifulfares:apple_cider_jar", 1, [
        "#bountifulfares:fermentation_water_sources",
        "minecraft:apple",
        "culturaldelights:cinnamon",
        "minecraft:sugar"
    ], TEN_SECONDS, AGING_TEMP.HOT, "bountifulfares:jar")
    
    replaceWithAging("bountifulfares:plum_cider_jar", 1, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:plum",
        "bountifulfares:citrus_essence",
        "minecraft:sugar"
    ], TEN_SECONDS, AGING_TEMP.HOT, "bountifulfares:jar")
    
    replaceWithAging("bountifulfares:hoary_cider_jar", 1, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:hoary_apple",
        "bountifulfares:citrus_essence",
        "culturaldelights:cinnamon"
    ], TEN_SECONDS, AGING_TEMP.HOT, "bountifulfares:jar")

    replaceWithAging("bountifulfares:pickled_spongekin", 4, [
        "bountifulfares:spongekin_slice",
        "bountifulfares:spongekin_slice",
        "culturaldelights:vinegar",
        "culturaldelights:salt",
    ], TEN_SECONDS, AGING_TEMP.HOT)

    replaceWithAging("bountifulfares:pickled_beetroot", 2, [
        "minecraft:beetroot",
        "minecraft:sugar",
        "culturaldelights:vinegar",
        "culturaldelights:salt",
    ], TEN_SECONDS, AGING_TEMP.HOT)

    replaceWithAging("bountifulfares:elderberry_wine_bottle", 1, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:elderberries",
        "minecraft:brown_mushroom",
        "minecraft:sugar",
    ], TEN_SECONDS, AGING_TEMP.NORMAL, "minecraft:glass_bottle")

    replaceWithAging("bountifulfares:lapisberry_wine_bottle", 1, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:lapisberries",
        "minecraft:brown_mushroom",
        "minecraft:sugar",
    ], TEN_SECONDS, AGING_TEMP.NORMAL, "minecraft:glass_bottle")

    replaceWithAging("bountifulfares:citrus_essence", 4, [
        "#advref:citrus",
        "#advref:citrus",
        "culturaldelights:vodka",
    ], TEN_SECONDS, AGING_TEMP.NORMAL)

    replaceWithAging("bountifulfares:coconut_milk_bottle", 2, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:coconut_half",
        "bountifulfares:coconut_half",
    ], TEN_SECONDS, AGING_TEMP.NORMAL, "minecraft:glass_bottle")

    replaceWithAging("nomansland:maple_mead_bottle", 1, [
        "#bountifulfares:fermentation_water_sources",
        "nomansland:maple_syrup_bottle",
        "minecraft:brown_mushroom",
    ], TEN_SECONDS, AGING_TEMP.NORMAL, "minecraft:glass_bottle")

    replaceWithAging("delightful_fares:fermented_tea_leaves", 1, [
        "#bountifulfares:fermentation_water_sources",
        "bountifulfares:dried_tea_leaves",
        "bountifulfares:dried_tea_leaves",
        "bountifulfares:dried_tea_leaves",
        "bountifulfares:dried_tea_leaves",
    ], TEN_SECONDS, AGING_TEMP.NORMAL)

    /**
     * Misc Changes
    */
   
   addShapeless("minersdelight:cave_hamburger", 1, [
       "#c:foods/bread",
       "minersdelight:vegan_patty",
       "farmersdelight:onion",
       "#c:foods/bat_wing",
    ])
    event.remove({output:"supplementaries:candy"})

    event.remove({ type: "farmersdelight:dough" }); // dough from water bucket has a special recipe...
    event.remove({ mod: "spawn", input: "spawn:shell_fragments", output: "minecraft:bone_meal" });
    event.replaceInput({ mod: "minersdelight" }, "minersdelight:arthropod", "dungeonsdelight:spider_meat");
    event.replaceInput({ mod: "minersdelight" }, "minersdelight:baked_spider_leg", "dungeonsdelight:smoked_spider_meat");
    event.replaceInput({ mod: "spawn" }, "spawn:shell_fragments", "nomansland:seashells");
    addMilling("bountifulfares:walnut_mulch", "nomansland:walnuts", 1);
    editMilling("minecraft:raw_copper", "minecraft:copper_ore", 2);
    editMilling("minecraft:raw_copper", "minecraft:deepslate_copper_ore", 2);
    addShapeless("farmersdelight:wheat_dough", 4, [
        "minecraft:potion[potion_contents={potion:'minecraft:water'}]",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour"
    ]);
    addShapeless("farmersdelight:wheat_dough", 8, [
        "minecraft:water_bucket",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour"
    ]);
    addShapeless("farmersdelight:wheat_dough", 8, [
        "minersdelight:water_cup",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour",
        "bountifulfares:flour"
    ]);
    editShapeless("farmersdelight:pie_crust", 1,
        [
            "#c:drinks/milk",
            "#c:eggs",
            "bountifulfares:flour",
            "bountifulfares:flour",
            "bountifulfares:flour",
            "bountifulfares:flour"
        ]
    );
    addCooking("bountifulfares:crusted_beef",
        ["#c:foods/cooked_beef", "nomansland:walnuts", "minecraft:potato", "bountifulfares:elderberries"],
        1, "minecraft:bowl", TEN_SECONDS
    );
    editShapeless("bountifulfares:mushroom_stuffed_potato", 1, [
        "minecraft:baked_potato",
        "nomansland:grilled_mushrooms",
        "nomansland:grilled_mushrooms"
    ]);
    editShapeless("bountifulfares:ceramic_clay", 4, [
        "minecraft:clay_ball",
        "minecraft:clay_ball",
        "minecraft:clay_ball",
        "minecraft:clay_ball",
        "bountifulfares:feldspar"
    ]);
    editOutputShaped("supplementaries:sconce", 1,
        [
            "ITI"
        ],
        {
            T: "minecraft:torch",
            I: "minecraft:iron_nugget",
        }
    );
    editOutputShaped("supplementaries:sconce_soul", 1,
        [
            "ITI"
        ],
        {
            T: "minecraft:soul_torch",
            I: "minecraft:iron_nugget",
        }
    );
    editShapelessByInput("minecraft:bone", "minecraft:bone_meal", 2, ["minecraft:bone"])
    editShapedByInput("#minecraft:planks", "minecraft:bowl", 4,
        [
            "PPP",
            " P "
        ],
        {
            P: "#minecraft:planks"
        }
    );
    editShaped("minecraft:glass_bottle", 4,
        [
            "PPP",
            " P "
        ],
        {
            P: "minecraft:glass"
        }
    );
    editShaped("minecraft:flower_pot", 1,
        [
            "PPP",
            " P "
        ],
        {
            P: "minecraft:brick"
        }
    );
    editShaped("nomansland:bandage", 4,
        [
            "  P",
            "PPP"
        ],
        {
            P: "minecraft:string"
        }
    );
    editOutputShaped("bountifulfares:jar", 4,
        [
            "PPP",
            " P "
        ],
        {
            P: "bountifulfares:ceramic_clay"
        }
    );
    editOutputShaped("nomansland:spike_trap", 2,
        [
            "FIF",
            "III",
            "SRS"
        ],
        {
            F: "minecraft:flint",
            I: "minecraft:iron_nugget",
            S: "minecraft:smooth_stone",
            R: "minecraft:redstone"
        }
    );
    editOutputShaped("another_furniture:service_bell", 3,
        [
            " B ",
            "III"
        ],
        {
            I: "minecraft:iron_ingot",
            B: "minecraft:stone_pressure_plate"
        }
    );
    editOutputShaped("handcrafted:kitchen_hood", 1,
        [
            " B ",
            "BBB"
        ],
        {
            B: "minecraft:iron_bars"
        }
    );
    editOutputShaped("farmersdelight:skillet", 1,
        [
            " II",
            " BI",
            "B  "
        ],
        {
            B: "minecraft:brick",
            I: "minecraft:iron_ingot"
        }
    );
    editOutputShaped("bountifulfares:feldspar_lantern", 1,
        [
            " N ",
            "FTF",
            "NNN"
        ],
        {
            F: "bountifulfares:feldspar",
            T: "minecraft:torch",
            N: "minecraft:iron_nugget"
        }
    );
    editShapeless("farmersdelight:fruit_salad", 1, [
        "#c:foods/tree_fruits",
        "#c:foods/tree_fruits",
        "#c:foods/berry",
        "#c:foods/berry",
        "minecraft:melon_slice",
        "minecraft:melon_slice",
        "minecraft:bowl",
    ]);
    editOutputShaped("bountifulfares:gristmill", 1,
        [
            "PCP",
            "P P",
            "BBB"
        ],
        {
            P: "#minecraft:planks",
            C: "minecraft:copper_ingot",
            B: "minecraft:bricks"
        }
    );
    replaceWithCooking("farmersdelight:dog_food",
        [
            "farmersdelight:pumpkin_slice",
            "minecraft:bone_meal",
            "#c:foods/raw_meat",
            "farmersdelight:rice"
        ],
        1, "minecraft:bowl", TEN_SECONDS
    );
    addShapeless("farmersdelight:organic_compost", 1,
        [
            "#advref:compost_base",
            "#advref:brown_compost",
            "#advref:brown_compost",
            "#advref:brown_compost",
            "#advref:brown_compost",
            "#advref:green_compost",
            "#advref:green_compost",
            "#advref:green_compost",
            "#advref:green_compost"
        ]
    );
    addShaped("minersdelight:glazed_arachnid_limbs", 1,
        [
            "SHS",
            "SRS",
            "GBG"
        ],
        {
            S: "dungeonsdelight:smoked_spider_meat",
            H: "minecraft:honey_bottle",
            R: "farmersdelight:cooked_rice",
            G: "minecraft:glow_berries",
            B: "minecraft:bowl"
        }
    )
    event.shaped(
        Item.of("kubejs:canvas_backpack")
            .set("beansbackpacks:utilities", 1)
            .set("beansbackpacks:backpack", { size: 4, texture: "kubejs:canvas" }),
        [
            "CSC",
            "CPC",
            "CSC"
        ],
        {
            S: "minecraft:string",
            C: "farmersdelight:canvas",
            P: "nomansland:pebbles"
        }
    )
    editShaped("quark:framed_glass", 4, [
        "IGI",
        "G G",
        "IGI"
    ], {
        G: "minecraft:glass",
        I: "minecraft:iron_ingot"
    })
    editOutputShaped("beansbackpacks:backpack", 1,
        [
            "CSC",
            "CPC",
            "CSC"
        ],
        {
            S: "minecraft:string",
            C: "minecraft:leather",
            P: "minecraft:iron_ingot"
        }
    )
    event.shaped(
        Item.of("kubejs:botanists_bundle")
            .set("beansbackpacks:filter", "#advref:botanists_bundle_accepts")
            .set("beansbackpacks:bundle", { size: 8 }),
        [
            " S ",
            "CPC",
            " C "
        ],
        {
            S: "minecraft:string",
            C: "farmersdelight:canvas",
            P: "#advref:botanists_bundle_accepts"
        }
    )
    addCuttingSimple("bountifulfares:coconut_half", "bountifulfares:coconut", 2, "#minecraft:axes")
    editShapeless("nomansland:trail_mix", 3, [
        "#advref:trail_mix_seeds",
        "nomansland:pine_nuts",
        "nomansland:walnuts"
    ]);
    editShaped("nomansdelight:smore", 1, [
        "H",
        "M",
        "H"
    ], {
        H: "nomansland:hardtack",
        M: "culturaldelights:marshmallow"
    })
    replaceWithCooking("bountifulfares:bountiful_stew", [
        "minecraft:cooked_porkchop",
        "minecraft:carrot",
        "culturaldelights:corn_cob",
    ], 1, "minecraft:bowl", TEN_SECONDS)
    
    addCooking("kubejs:agar", [
        "spawn:red_algae",
        "spawn:red_algae",
        "spawn:red_algae",
        "spawn:red_algae",
    ], 1, null, TEN_SECONDS)

    addCooking("kubejs:green_tea_agar", [
        "kubejs:agar",
        "culturaldelights:beans",
        "bountifulfares:tea_leaves",
        "minecraft:sugar",
    ], 1, null, TEN_SECONDS)

    event.replaceOutput({type: "minecraft:blasting", output: "minecraft:copper_block"}, "minecraft:copper_block", "spelunkerspalette:copper_storage_block")
    event.replaceOutput({type: "minecraft:smelting", output: "minecraft:copper_block"}, "minecraft:copper_block", "spelunkerspalette:copper_storage_block")

    /**
     * Hardcore Torches hmmm
     */
    // editShaped("hardcore_torches:unlit_torch", 1, ["C","S"], {
    //     C: "farmersdelight:canvas",
    //     S: "minecraft:stick"
    // })

    // editShapeless("hardcore_torches:fire_starter", 1, ["farmersdelight:rope", "minecraft:stick", "minecraft:stick"])

    // editShaped("minecraft:lantern", 1, [
    //     "III",
    //     "ICI",
    //     "III"
    // ], {
    //     C: "#advref:permanent_fuel",
    //     I: "minecraft:iron_nugget"
    // })

    editShapelessByInput("minersdelight:gossypium", "minecraft:string", 1, ["minersdelight:gossypium"])
    addMilling("kubejs:corn_flour", "culturaldelights:corn_cob", 2);
    event.remove({ input: "minecraft:waxed_copper_block", output: "minecraft:copper_ingot" });
})
