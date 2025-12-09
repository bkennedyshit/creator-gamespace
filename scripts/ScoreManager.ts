import { Component, PropTypes, NetworkEvent, TextGizmo } from 'horizon/core';

// Define the network event that will be received when a target is hit.
const TargetHitEvent = new NetworkEvent<{ points: number }>('TargetHit');

export class ScoreManager extends Component<typeof ScoreManager> {
  static propsDefinition = {
    // The TextGizmo entity used to display the score.
    textGizmo: { type: PropTypes.Entity },
  };

  private totalScore: number = 0;
  private textGizmo?: TextGizmo;

  override preStart() {
    // Listen for the 'TargetHit' event broadcasted from any target.
    this.connectNetworkBroadcastEvent(TargetHitEvent, data => {
      this.addScore(data.points);
    });
  }

  override start() {
    // Attempt to cast the provided entity as a TextGizmo.
    this.textGizmo = this.props.textGizmo?.as(TextGizmo);
    // Initialize the score display.
    this.updateScoreDisplay();
  }

  /**
   * Increases the total score by the given amount and updates the display.
   * @param points The number of points to add to the score.
   */
  private addScore(points: number) {
    this.totalScore += points;
    this.updateScoreDisplay();
  }

  /**
   * Updates the TextGizmo to show the current score.
   */
  private updateScoreDisplay() {
    if (this.textGizmo) {
      this.textGizmo.text.set(`Score: ${this.totalScore}`);
    }
  }
}

Component.register(ScoreManager);