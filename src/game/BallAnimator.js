import {
  BALL_SCALE_FAR,
  BALL_SCALE_NEAR,
  BALL_ARC_RATIO,
  BALL_HIGH_ARC_HEIGHT,
  easeInCubic,
  easeOutCubic
} from './constants'
import { playPingSound, playPongSound } from './audio'

// 球的立体飞行动画管理器
// runBallArc 为核心：发球(远→近)与回球(近→远)共用，仅缓动方向与缩放起止不同
export class BallAnimator {
  constructor(ball) {
    this.ball = ball
    this.rafId = null
  }

  cancel() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  // 通用抛物线弧形飞行动画
  // { fromX, fromY, toX, toY, duration, easing, scaleFrom, scaleTo, onComplete, arcHeightOverride }
  runArc({ fromX, fromY, toX, toY, duration, easing, scaleFrom, scaleTo, onComplete, arcHeightOverride }) {
    this.cancel()

    const ball = this.ball
    ball.transitionDuration = 0
    ball.x = fromX
    ball.y = fromY
    ball.shadowY = fromY
    ball.scale = scaleFrom
    ball.visible = true
    ball.moving = true

    const startTime = performance.now()
    const arcHeight = arcHeightOverride !== undefined ? arcHeightOverride : Math.abs(toY - fromY) * BALL_ARC_RATIO

    const frame = (now) => {
      const t = Math.min((now - startTime) / duration, 1)
      const eased = easing(t)

      ball.x = fromX + (toX - fromX) * eased
      const linearY = fromY + (toY - fromY) * eased
      // 4*h*t*(t-1) 在 0<t<1 时为负值，叠加到 y 上使球向上凸起形成抛物线
      ball.y = linearY + 4 * arcHeight * eased * (eased - 1)
      ball.shadowY = linearY
      ball.scale = scaleFrom + (scaleTo - scaleFrom) * eased

      if (t < 1) {
        this.rafId = requestAnimationFrame(frame)
      } else {
        this.rafId = null
        ball.x = toX
        ball.y = toY
        ball.shadowY = toY
        ball.scale = scaleTo
        onComplete?.()
      }
    }
    this.rafId = requestAnimationFrame(frame)
  }

  // 发球：球从对手(远)飞向玩家(近)，远→近加速，并播放 ping/pong 击球音
  serve(fromX, fromY, toX, toY, duration) {
    playPingSound()
    setTimeout(() => playPongSound(), duration / 2)

    this.runArc({
      fromX, fromY, toX, toY,
      duration,
      easing: easeInCubic,
      scaleFrom: BALL_SCALE_FAR,
      scaleTo: BALL_SCALE_NEAR,
      onComplete: null
    })
  }

  // 回球：球从玩家(近)飞向对手(远)，近→远减速，到达后触发回调
  returnToOpponent(fromX, fromY, toX, toY, duration, onComplete) {
    this.runArc({
      fromX, fromY, toX, toY,
      duration,
      easing: easeOutCubic,
      scaleFrom: BALL_SCALE_NEAR,
      scaleTo: BALL_SCALE_FAR,
      onComplete
    })
  }

  // 玩家发球抛球：起止 y 相同，弧高由参数控制，线性缓动模拟重力轨迹
  toss(x, y, duration, arcHeight) {
    this.runArc({
      fromX: x, fromY: y,
      toX: x, toY: y,
      duration,
      easing: (t) => t,
      scaleFrom: BALL_SCALE_NEAR,
      scaleTo: BALL_SCALE_NEAR,
      arcHeightOverride: arcHeight,
      onComplete: null
    })
  }

  // 玩家击球高球回球：球从玩家(近)飞向对手(远)，高弧度（break 时使用）
  returnHighToOpponent(fromX, fromY, toX, toY, duration, onComplete) {
    this.runArc({
      fromX, fromY, toX, toY,
      duration,
      easing: easeOutCubic,
      scaleFrom: BALL_SCALE_NEAR,
      scaleTo: BALL_SCALE_FAR,
      arcHeightOverride: BALL_HIGH_ARC_HEIGHT,
      onComplete
    })
  }

  // 对手击球高球回球：球从对手(远)飞向玩家(近)，高弧度（break 时使用）
  returnHighFromOpponent(fromX, fromY, toX, toY, duration, onComplete) {
    this.runArc({
      fromX, fromY, toX, toY,
      duration,
      easing: easeInCubic,
      scaleFrom: BALL_SCALE_FAR,
      scaleTo: BALL_SCALE_NEAR,
      arcHeightOverride: BALL_HIGH_ARC_HEIGHT,
      onComplete
    })
  }
}
