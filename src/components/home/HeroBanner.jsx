import homeHeroImage from '../../assets/home-hero.jpg'
import '../../styles/components/home/HeroBanner.css'

export default function HeroBanner() {
    return (
        <section
            className="hero-banner"
            style={{
                backgroundImage: `linear-gradient(
                    rgba(17, 24, 39, 0.35),
                    rgba(17, 24, 39, 0.35)
                ), url(${homeHeroImage})`,
            }}
            aria-label="문밖플레이 소개 배너"
        >
            <div className="hero-banner__content">
                <p className="hero-banner__subtitle">문밖플레이</p>
                <h1 className="hero-banner__title">우리 동네의 모든 대회를 한눈에</h1>
                <p className="hero-banner__desc">
                    러닝, 트레일런, 사이클 대회를 쉽고 빠르게 찾아보세요.
                </p>
            </div>
        </section>
    )
}