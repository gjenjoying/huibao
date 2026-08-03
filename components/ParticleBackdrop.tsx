const PARTICLES = Array.from({ length: 12 });

/** 为数据卡片提供低干扰、随主题色变化的环境粒子。 */
export function ParticleBackdrop() {
  return (
    <span className="particle-backdrop" aria-hidden="true">
      {PARTICLES.map((_, index) => <i key={index} />)}
    </span>
  );
}
