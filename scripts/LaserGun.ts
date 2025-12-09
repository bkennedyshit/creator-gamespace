import { Component, PropTypes, Entity, Player, Vec3, RaycastGizmo, RaycastTargetType, PlayerControls, PlayerInputAction, ButtonIcon, PlayerInput, ParticleGizmo, AudioGizmo, NetworkEvent, CodeBlockEvents } from 'horizon/core';

// Define the network event that will be sent to the target
const HitEvent = new NetworkEvent('Hit');

export class LaserGun extends Component<typeof LaserGun> {
  static propsDefinition = {
    raycastGizmo: { type: PropTypes.Entity },
    laserBeam: { type: PropTypes.Entity },
    hitEffect: { type: PropTypes.Entity },
    fireSound: { type: PropTypes.Entity },
    grabAnchor: { type: PropTypes.Entity },
    maxDistance: { type: PropTypes.Number, default: 100 },
  };

  private fireInput?: PlayerInput;
  private raycast?: RaycastGizmo;

  override start() {
    // Ensure this script only runs on the client that owns the gun
    const owner = this.entity.owner.get();
    if (owner && owner.id === this.world.getServerPlayer().id) {
      return; // Do not run on server
    }

    this.raycast = this.props.raycastGizmo?.as(RaycastGizmo);
    this.props.laserBeam?.visible.set(false); // Hide beam initially

    // Connect input when the gun is grabbed
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabStart, (isRightHand: boolean, player: Player) => {
      this.setupInput(player);
    });

    // Disconnect input when the gun is dropped
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabEnd, (player: Player) => {
      this.cleanupInput();
    });
  }

  private setupInput(player: Player) {
    // Only set up input for the owner of the gun
    if (player.id !== this.world.getLocalPlayer().id) return;

    this.cleanupInput(); // Clean up any previous input connections

    // Connect to the trigger press action
    this.fireInput = PlayerControls.connectLocalInput(
      PlayerInputAction.RightTrigger,
      ButtonIcon.Fire,
      this
    );
    this.fireInput.registerCallback((action, pressed) => {
      if (pressed) {
        this.fire();
      }
    });
  }

  private cleanupInput() {
    this.fireInput?.disconnect();
    this.fireInput = undefined;
  }

  private fire() {
    if (!this.raycast) return;

    // Play fire sound effect
    this.props.fireSound?.as(AudioGizmo)?.play();

    // Use grabAnchor transform if available, otherwise use the gun's transform
    const fireOriginEntity = this.props.grabAnchor ?? this.entity;
    const origin = fireOriginEntity.position.get();
    const forward = fireOriginEntity.forward.get();

    const hit = this.raycast.raycast(origin, forward, {
      maxDistance: this.props.maxDistance,
    });

    let hitDistance = this.props.maxDistance;

    if (hit) {
      hitDistance = hit.distance;

      // Show hit particle effect at the impact point
      const hitEffectGizmo = this.props.hitEffect?.as(ParticleGizmo);
      if (hitEffectGizmo) {
        this.props.hitEffect!.position.set(hit.hitPoint);
        hitEffectGizmo.play({ oneShot: true });
      }

      // If the hit was an entity with a 'Target' tag, send it a 'Hit' event
      if (hit.targetType === RaycastTargetType.Entity && hit.target.tags.contains('Target')) {
        this.sendNetworkEvent(hit.target, HitEvent, {});
      }
    }

    this.updateLaserBeam(hitDistance);
  }

  private updateLaserBeam(distance: number) {
    const beam = this.props.laserBeam;
    if (!beam) return;

    // Make the beam visible
    beam.visible.set(true);

    // Scale the beam to the correct length
    const beamScale = beam.scale.get();
    beamScale.y = distance; // Assuming the beam model is oriented along the Y-axis
    beam.scale.set(beamScale);

    // Position the beam halfway along its length, relative to the gun
    const fireOriginEntity = this.props.grabAnchor ?? this.entity;
    beam.moveRelativeTo(fireOriginEntity, new Vec3(0, distance / 2, 0));

    // Hide the beam after a short duration
    this.async.setTimeout(() => {
      beam.visible.set(false);
    }, 100);
  }

  override dispose() {
    this.cleanupInput();
  }
}

Component.register(LaserGun);