import { Component, PropTypes, NetworkEvent, Player } from 'horizon/core';

// Network event to broadcast when a player's health reaches zero.
export const PlayerDied = new NetworkEvent<{ player: Player }>('PlayerDied');

class Health extends Component<typeof Health> {
  static propsDefinition = {
    // The maximum health value for the player.
    maxHealth: { type: PropTypes.Number, default: 100 },
  };

  private currentHealth: number = 100;

  override start() {
    this.resetHealth();
  }

  /**
   * Reduces the player's health by a given amount. If health drops to 0 or below,
   * it triggers the PlayerDied event.
   * @param amount The amount of damage to apply.
   */
  public takeDamage(amount: number) {
    if (this.currentHealth <= 0) return;

    this.currentHealth -= amount;
    console.log(`Health is now: ${this.currentHealth}`);

    if (this.currentHealth <= 0) {
      this.currentHealth = 0;
      const owner = this.entity.owner.get();
      if (owner) {
        // Broadcast that the player has died.
        this.sendNetworkBroadcastEvent(PlayerDied, { player: owner });
        console.log(`Player ${owner.name.get()} has died.`);
      }
    }
  }

  /**
   * Resets the player's health to the maximum value defined in the properties.
   */
  public resetHealth() {
    this.currentHealth = this.props.maxHealth;
    console.log(`Health reset to: ${this.currentHealth}`);
  }

  /**
   * Returns the current health value.
   * @returns The current health.
   */
  public getCurrentHealth(): number {
    return this.currentHealth;
  }
}

Component.register(Health);