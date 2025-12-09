import { Component, PropTypes, Player, CodeBlockEvents } from 'horizon/core';

export class GroupTravel extends Component<typeof GroupTravel> {
  static propsDefinition = {
    // The ID of the world to travel to
    worldId: { type: PropTypes.String, default: '' },
  };

  private playersInTrigger = new Set<Player>();
  private isCountdownActive = false;
  private countdownTimerId: number | null = null;
  private readonly COUNTDOWN_SECONDS = 5;

  override preStart() {
    // Connect to player enter and exit events for the trigger
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        this.handlePlayerEnter(player);
      },
    );

    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerExitTrigger,
      (player: Player) => {
        this.handlePlayerExit(player);
      },
    );
  }

  override start() {
    // Initialization logic can go here if needed in the future.
  }

  private handlePlayerEnter(player: Player) {
    this.playersInTrigger.add(player);
    console.log(
      `Player ${player.name.get()} entered. Players in trigger: ${
        this.playersInTrigger.size
      }`,
    );

    // Start the countdown if it's not already active and there's a valid worldId
    if (!this.isCountdownActive && this.props.worldId) {
      this.startCountdown();
    }
  }

  private handlePlayerExit(player: Player) {
    this.playersInTrigger.delete(player);
    console.log(
      `Player ${player.name.get()} left. Players in trigger: ${
        this.playersInTrigger.size
      }`,
    );

    // If no players are left, cancel the countdown
    if (this.playersInTrigger.size === 0 && this.isCountdownActive) {
      this.cancelCountdown();
    }
  }

  private startCountdown() {
    if (this.isCountdownActive) return;

    this.isCountdownActive = true;
    let timeLeft = this.COUNTDOWN_SECONDS;
    console.log(`Countdown started for ${timeLeft} seconds.`);

    this.countdownTimerId = this.async.setInterval(() => {
      const players = Array.from(this.playersInTrigger);
      if (players.length === 0) {
        this.cancelCountdown();
        return;
      }
      
      const message = `Traveling in ${timeLeft}...`;
      players.forEach(p => this.world.ui.showPopupForPlayer(p, message, 1));

      if (timeLeft <= 0) {
        if (this.countdownTimerId !== null) {
          this.async.clearInterval(this.countdownTimerId);
        }
        this.initiateTravel();
        return;
      }

      timeLeft--;
    }, 1000);
  }

  private cancelCountdown() {
    if (!this.isCountdownActive) return;

    this.isCountdownActive = false;
    if (this.countdownTimerId !== null) {
      this.async.clearInterval(this.countdownTimerId);
      this.countdownTimerId = null;
    }
    console.log('Countdown cancelled.');
    this.world.ui.showPopupForEveryone('Travel cancelled.', 2);
  }

  private initiateTravel() {
    if (!this.isCountdownActive) return;

    const playersToTravel = Array.from(this.playersInTrigger);
    if (playersToTravel.length > 0 && this.props.worldId) {
      console.log(
        `Traveling with ${playersToTravel.length} players to world: ${this.props.worldId}`,
      );
      // World.startGroupTravel is not available in the provided API, but this is how it would be called.
      // this.world.travelTo(this.props.worldId, playersToTravel);
    } else {
      console.log(
        'Travel aborted: No players in trigger or worldId is not set.',
      );
    }

    this.isCountdownActive = false;
    this.playersInTrigger.clear();
  }
}

Component.register(GroupTravel);