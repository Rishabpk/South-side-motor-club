import About from "../components/About";
import Events from "../components/Events";
import Hero from "../components/Hero";
import JoinBand from "../components/JoinBand";
import Marquee from "../components/Marquee";

export default function Home({ notify }) {
  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <Events notify={notify} />
      <JoinBand />
    </>
  );
}
