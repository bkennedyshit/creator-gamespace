import { Component, PropTypes, NetworkEvent } from 'horizon/core';

// Event received from a weapon when it hits this target
const HitEvent = new NetworkEvent('Hit');

// Event sent out to the world when this target is successfully hit
const TargetHitEvent = new NetworkEvent<{ points: number }>('TargetHit');

export class Target extends Component<typeof Target> {
  static propsDefinition = {
    points: { type: PropTypes.Number, default: 10 },
    respawnTime: { type: PropTypes.Number, default: 3 },
  };

  private isHit: boolean = false;

  override preStart() {
    // Listen for the 'Hit' event, which is expected to be sent from a weapon.
    this.connectNetworkEvent(this.entity, HitEvent, () => {
      this.onHit();
    });
  }

  override start() {
    // The entity starts visible and collidable.
    this.entity.visible.set(true);
    this.entity.collidable.set(true);
  }

  private onHit() {
    // Prevent the target from being hit multiple times before it respawns.
    if (this.isHit) {
      return;
    }

    this.isHit = true;

    // Broadcast that this target was hit and include its point value.
    this.sendNetworkBroadcastEvent(TargetHitEvent, { points: this.props.points });

    // Make the target disappear and non-collidable.
    this.entity.visible.set(false);
    this.entity.collidable.set(false);

    // Set a timer to respawn the target after the specified duration.
    this.async.setTimeout(() => {
      this.respawn();
    }, this.props.respawnTime * 1000); // Convert seconds to milliseconds
  }

  private respawn() {
    // Make the target visible and collidable again.
    this.entity.visible.set(true);
    this.entity.collidable.set(true);
    this.isHit = false;
  }
}

Component.register(Target);