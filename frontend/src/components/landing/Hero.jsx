import HeroBackground from "./HeroBackground";
import HeroLeft from "./HeroLeft";
import HeroRight from "./HeroRight";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#020617]">
      <HeroBackground />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-20 px-6 py-28 lg:flex-row lg:px-10">
        <div className="w-full lg:w-1/2">
          <HeroLeft />
        </div>

        <div className="flex w-full justify-center lg:w-1/2">
          <HeroRight />
        </div>
      </div>
    </section>
  );
}