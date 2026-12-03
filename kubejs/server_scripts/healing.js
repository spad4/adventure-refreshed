const HEALING_EVENT = "net.neoforged.neoforge.event.entity.living.LivingHealEvent";
const RESTORATION_DURATION_REDUCTION = 60;
const TENACITY_CANCEL_CHANCE = 0.75;

NativeEvents.onEvent(HEALING_EVENT, event => {
    const { entity, amount } = event;

    const potionEffects = entity.potionEffects;
    const restoration = potionEffects.getActive("bountifulfares:restoration");
    if (restoration) {
        if (restoration.duration > RESTORATION_DURATION_REDUCTION) {
            restoration.duration -= amount * RESTORATION_DURATION_REDUCTION;
        }
        else {
            entity.removeEffect("bountifulfares:restoration")
        }
    }

    const tenacity = potionEffects.getActive("dungeonsdelight:tenacity");
    if (tenacity) {
        if (Math.random() < TENACITY_CANCEL_CHANCE - entity.foodLevel / 40) {
            entity.setHealth(entity.health - amount)
        } 
    };
})
